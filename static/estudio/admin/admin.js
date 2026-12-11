// Research team panel (/estudio/admin/): participants and access codes, sessions and seats (opening the
// post-session survey), lockouts, answers and CSV export. Only e-mails in the admins table can read anything.
(function () {
  "use strict";
  const C = window.ESTUDIO_CONFIG || {};
  const S = window.ESTUDIO;
  const h = window.EstudioEngine.h;
  const app = document.getElementById("app");
  const SKEY = "estudio-admin-session";
  const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";  // no 0/O, 1/I/L
  const SEATS = S.SEATS;
  const FAST = Object.assign({ pre: 180, post: 120 }, C.fastSeconds || {});
  const studyLink = `${location.origin}${location.pathname.replace(/admin\/?(index\.html)?$/, "")}`;

  const fmt = (t) => (t ? new Date(t).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" }) : "—");
  const mins = (s) => (s == null ? "—" : s < 60 ? `${s} s` : `${Math.round(s / 60)} min`);
  const codeOf = (p) => `${p.public_id}-${p.secret}`;
  const thesisLabel = (id) => (S.theses[id] ? `${id}` : `${id} (?)`);

  // ---------- auth (Supabase Auth REST) and data API (PostgREST)
  let session = null;
  try { session = JSON.parse(sessionStorage.getItem(SKEY)); } catch (e) { /* none */ }
  function keep(data) {
    session = { access_token: data.access_token, refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in - 60) * 1000, email: data.user && data.user.email };
    sessionStorage.setItem(SKEY, JSON.stringify(session));
  }
  async function auth(grant, body) {
    const r = await fetch(`${C.supabaseUrl}/auth/v1/token?grant_type=${grant}`, {
      method: "POST", headers: { apikey: C.supabaseKey, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error_description || data.msg || data.message || `HTTP ${r.status}`);
    keep(data);
  }
  async function api(path, opts) {
    opts = opts || {};
    if (session && Date.now() > session.expires_at) await auth("refresh_token", { refresh_token: session.refresh_token });
    const r = await fetch(`${C.supabaseUrl}/rest/v1/${path}`, {
      method: opts.method || "GET",
      headers: { apikey: C.supabaseKey, Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json", Prefer: opts.prefer || "" },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await r.json().catch(() => null);
    if (!r.ok) throw new Error((data && (data.message || data.details)) || `HTTP ${r.status}`);
    return data;
  }
  const enc = encodeURIComponent;
  const patchParticipant = (code, body) => api(`participants?participant_code=eq.${enc(code)}`, { method: "PATCH", body, prefer: "return=minimal" });
  function logout() { sessionStorage.removeItem(SKEY); session = null; loginView(); }

  // ---------- data
  let D = { participants: [], sessions: [], responses: [], ips: [] };
  let tab = "participants", note = null, respFilter = "pre";
  async function load() {
    const [participants, sessions, responses, ips] = await Promise.all([
      api("participants?select=*&order=participant_code"),
      api("sessions?select=*&order=id"),
      api("responses?select=participant_code,survey,session_id,duration_s,submitted_at,payload&order=submitted_at"),
      api("ip_attempts?select=*&order=last_failed_at.desc.nullslast"),
    ]);
    D = { participants, sessions, responses, ips };
  }
  const resp = (code, survey) => D.responses.find((r) => r.participant_code === code && r.survey === survey);
  const sessionOf = (id) => D.sessions.find((s) => s.id === id);

  async function refresh(msg) {
    try { await load(); } catch (e) { return loginView("Sesión no válida o sin permiso: " + e.message); }
    note = msg || null;
    render();
  }
  async function act(fn, okText) {
    try { await fn(); await refresh(okText ? h("div", { class: "notice ok" }, okText) : null); }
    catch (e) { note = h("div", { class: "notice err" }, "No se pudo: " + e.message); render(); }
  }

  // ---------- CAPTCHA (Cloudflare Turnstile), checked by Supabase Auth itself ("Enable CAPTCHA protection")
  let captchaToken = null, widgetId = null;
  const useCaptcha = !!C.turnstileSiteKey;
  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true; s.onload = resolve; s.onerror = reject;
      document.head.append(s);
    });
  }
  async function mountCaptcha(el) {
    captchaToken = null;
    if (!useCaptcha) return;
    try {
      await loadTurnstile();
      if (widgetId != null) { try { window.turnstile.remove(widgetId); } catch (e) { /* already gone */ } }
      widgetId = window.turnstile.render(el, {
        sitekey: C.turnstileSiteKey, language: "es",
        callback: (t) => { captchaToken = t; },
        "expired-callback": () => { captchaToken = null; },
        "error-callback": () => { captchaToken = null; },
      });
    } catch (e) {
      el.replaceChildren(h("div", { class: "notice err" }, "No se pudo cargar la verificación de seguridad. Recarga la página."));
    }
  }

  // ---------- views
  function loginView(err) {
    const email = h("input", { type: "email", id: "email", autocomplete: "username" });
    const pw = h("input", { type: "password", id: "pw", autocomplete: "current-password" });
    const btn = h("button", { type: "submit" }, "Entrar");
    const captchaBox = h("div", { class: "field" });
    const form = h("form", { class: "card", style: "max-width:420px" },
      h("div", { class: "field" }, h("label", { for: "email" }, "Correo"), email),
      h("div", { class: "field" }, h("label", { for: "pw" }, "Contraseña"), pw),
      captchaBox,
      err ? h("div", { class: "notice err" }, err) : null, h("div", { class: "nav" }, h("span"), btn));
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (useCaptcha && !captchaToken) { return loginView("Espera a que termine la verificación de seguridad e intenta de nuevo."); }
      btn.disabled = true;
      const body = { email: email.value.trim(), password: pw.value };
      if (useCaptcha) body.gotrue_meta_security = { captcha_token: captchaToken };
      try { await auth("password", body); await refresh(); }
      catch (e) { loginView("No se pudo entrar: " + e.message); }  // a CAPTCHA token works once: the new view gets a new one
    });
    app.replaceChildren(h("h1", {}, "Panel del estudio"), form);
    mountCaptcha(captchaBox);
  }

  function render() {
    const locks = lockRows().length;
    const tabs = [["participants", "Participantes"], ["sessions", "Sesiones"], ["locks", `Bloqueos${locks ? ` (${locks})` : ""}`],
      ["responses", "Respuestas"]];
    const body = { participants: participantsView, sessions: sessionsView, locks: locksView, responses: responsesView }[tab]();
    app.replaceChildren(
      h("div", { class: "nav", style: "margin-top:0;align-items:center" }, h("h1", {}, "Panel del estudio"),
        h("span", { class: "small muted" }, session.email || "", " · ", h("button", { class: "link", onclick: logout }, "Salir"))),
      h("div", { class: "tabs" }, tabs.map(([id, label]) => h("button", { class: id === tab ? "" : "secondary",
        onclick: () => { tab = id; note = null; render(); } }, label)),
        h("button", { class: "secondary", style: "margin-left:auto", onclick: () => refresh() }, "Actualizar"),
        h("button", { onclick: exportAll, title: "pre.csv, post.csv, participantes.csv, sesiones.csv y respaldo.json en un .zip" },
          "Descargar todo")),
      ...[note, body].flat(Infinity).filter(Boolean));
  }

  // Status of one survey for one participant, as a pill.
  function statusPill(p, survey) {
    const r = resp(p.participant_code, survey);
    if (r) {
      const fast = r.duration_s != null && r.duration_s < FAST[survey];
      return h("span", {}, h("span", { class: "pill ok" }, `Enviada ${fmt(r.submitted_at)} · ${mins(r.duration_s)}`),
        fast ? h("span", { class: "pill warn", title: `Menos de ${mins(FAST[survey])}` }, "rápido") : null);
    }
    if (survey === "post") {
      const s = sessionOf(p.session_id);
      if (!s) return h("span", { class: "muted small" }, "sin sesión");
      return h("span", { class: "pill" + (s.post_open ? " open" : "") }, s.post_open ? "Abierta" : "Cerrada");
    }
    return p.first_login_at ? h("span", { class: "pill open" }, "Ingresó " + fmt(p.first_login_at)) : h("span", { class: "pill" }, "Pendiente");
  }

  function message(p) {
    return `Hola:\n\nGracias por participar en el estudio de debates en grupo. Para responder la encuesta previa al ` +
      `debate, entra a ${studyLink} y escribe tu código de acceso:\n\n${codeOf(p)}\n\nEl código es personal: por favor ` +
      `no lo compartas. La encuesta toma unos 10 minutos.\n\nSaludos,`;
  }
  function copyButton(label, text) {
    const b = h("button", { class: "link" }, label);
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(text); b.textContent = "Copiado"; setTimeout(() => (b.textContent = label), 1500); }
      catch (e) { b.replaceWith(h("textarea", { rows: 6, readonly: true }, text)); }
    });
    return b;
  }
  // Two clicks to delete, without browser dialogs.
  function confirmButton(label, onConfirm) {
    const b = h("button", { class: "link danger" }, label);
    let armed = false;
    b.addEventListener("click", () => {
      if (!armed) { armed = true; b.textContent = "¿Seguro? Clic otra vez"; setTimeout(() => { armed = false; b.textContent = label; }, 4000); return; }
      onConfirm();
    });
    return b;
  }

  function newAccess(taken) {
    const pick = (n) => {
      let out = "";
      while (out.length < n) for (const b of crypto.getRandomValues(new Uint8Array(16))) {
        const i = b & 31;
        if (i < ALPHABET.length && out.length < n) out += ALPHABET[i];
      }
      return out;
    };
    let pub;
    do pub = pick(4); while (taken.has(pub));
    taken.add(pub);
    return { public_id: pub, secret: pick(6) };
  }

  function participantsView() {
    const codes = h("textarea", { id: "codes", rows: 3, placeholder: "P001\nP002" });
    const thesis = h("select", { id: "thesis" }, Object.entries(S.theses).map(([id, t]) =>
      h("option", { value: id }, `${id} · ${t.statement.slice(0, 55)}${t.statement.length > 55 ? "…" : ""}`)));
    const create = h("button", {}, "Crear códigos");
    create.addEventListener("click", () => {
      const list = [...new Set(codes.value.split(/[\s,;]+/).map((c) => c.trim()).filter(Boolean))];
      if (!list.length) return;
      const exists = list.filter((c) => D.participants.some((p) => p.participant_code === c));
      if (exists.length) { note = h("div", { class: "notice err" }, "Ya existen: " + exists.join(", ")); return render(); }
      const taken = new Set(D.participants.map((p) => p.public_id));
      const rows = list.map((c) => Object.assign({ participant_code: c, thesis_id: thesis.value, lang: "es" }, newAccess(taken)));
      act(() => api("participants", { method: "POST", body: rows, prefer: "return=minimal" }),
        `${rows.length} participante(s) creados. Copia el mensaje de cada uno desde la tabla.`);
    });
    const pre = D.participants.filter((p) => resp(p.participant_code, "pre")).length;
    return [
      h("div", { class: "card" }, h("strong", {}, "Nuevos participantes"),
        h("div", { class: "row" },
          h("div", { class: "field" }, h("label", { for: "codes" }, "Códigos de participante (uno por línea)"), codes),
          h("div", { class: "field" }, h("label", { for: "thesis" }, "Tesis"), thesis)),
        h("div", { class: "nav", style: "margin-top:0" }, h("span", { class: "small muted" },
          "Cada participante recibe un código de acceso personal para la pre y la post."), create)),
      h("p", {}, `${D.participants.length} participantes · ${pre} respondieron la pre`),
      D.participants.length ? h("div", { style: "overflow-x:auto" }, h("table", {},
        h("thead", {}, h("tr", {}, ["Participante", "Tesis", "Código de acceso", "Sesión", "Pre", "Post", ""].map((t) => h("th", {}, t)))),
        h("tbody", {}, D.participants.map((p) => {
          const s = sessionOf(p.session_id);
          return h("tr", {},
            h("td", {}, p.participant_code), h("td", {}, thesisLabel(p.thesis_id)),
            h("td", {}, h("code", {}, codeOf(p)), h("br"), copyButton("Copiar mensaje", message(p))),
            h("td", {}, s ? `${s.label} · ${p.seat || "sin asiento"}` : "—"),
            h("td", {}, statusPill(p, "pre")), h("td", {}, statusPill(p, "post")),
            h("td", {}, confirmButton("Borrar", () => act(() => api(`participants?participant_code=eq.${enc(p.participant_code)}`,
              { method: "DELETE", prefer: "return=minimal" }), `${p.participant_code} borrado (con sus respuestas).`))));
        })))) : h("p", { class: "muted" }, "Todavía no hay participantes."),
    ];
  }

  function sessionsView() {
    const next = `S${String(D.sessions.length + 1).padStart(2, "0")}`;
    const label = h("input", { type: "text", id: "slabel", value: next });
    const thesis = h("select", { id: "sthesis" }, Object.keys(S.theses).map((id) => h("option", { value: id }, id)));
    const when = h("input", { type: "datetime-local", id: "swhen" });
    const create = h("button", {}, "Crear sesión");
    create.addEventListener("click", () => act(() => api("sessions", { method: "POST", prefer: "return=minimal",
      body: { label: label.value.trim() || next, thesis_id: thesis.value, scheduled_at: when.value ? new Date(when.value).toISOString() : null } }),
      "Sesión creada."));
    return [
      h("div", { class: "card" }, h("strong", {}, "Nueva sesión"),
        h("div", { class: "row" },
          h("div", { class: "field" }, h("label", { for: "slabel" }, "Nombre"), label),
          h("div", { class: "field" }, h("label", { for: "sthesis" }, "Tesis"), thesis),
          h("div", { class: "field" }, h("label", { for: "swhen" }, "Fecha y hora"), when)),
        h("div", { class: "nav", style: "margin-top:0" }, h("span"), create)),
      D.sessions.length ? D.sessions.slice().reverse().map(sessionCard) : h("p", { class: "muted" }, "Todavía no hay sesiones."),
    ];
  }

  function sessionCard(s) {
    const members = D.participants.filter((p) => p.session_id === s.id);
    const pool = D.participants.filter((p) => p.thesis_id === s.thesis_id && (p.session_id == null || p.session_id === s.id));
    const selects = SEATS.map((seat) => {
      const current = members.find((p) => p.seat === seat);
      return h("select", { "data-seat": seat }, h("option", { value: "" }, "—"),
        pool.map((p) => {
          const o = h("option", { value: p.participant_code }, p.participant_code + (resp(p.participant_code, "pre") ? "" : " (sin pre)"));
          if (current && current.participant_code === p.participant_code) o.selected = true;
          return o;
        }));
    });
    const save = h("button", { class: "secondary" }, "Guardar asientos");
    save.addEventListener("click", () => {
      const map = selects.map((sel) => [sel.dataset.seat, sel.value]).filter(([, c]) => c);
      const codes = map.map(([, c]) => c);
      if (new Set(codes).size !== codes.length) { note = h("div", { class: "notice err" }, "Una persona aparece en dos asientos."); return render(); }
      act(async () => {
        if (members.length) {
          await api(`participants?participant_code=in.(${members.map((p) => `"${p.participant_code}"`).join(",")})`,
            { method: "PATCH", body: { session_id: null, seat: null }, prefer: "return=minimal" });
        }
        for (const [seat, code] of map) await patchParticipant(code, { session_id: s.id, seat });
      }, `Asientos de ${s.label} guardados.`);
    });
    const toggle = h("button", { class: s.post_open ? "secondary" : "" }, s.post_open ? "Cerrar encuesta post" : "Abrir encuesta post");
    toggle.addEventListener("click", () => act(() => api(`sessions?id=eq.${s.id}`, { method: "PATCH", body: { post_open: !s.post_open },
      prefer: "return=minimal" }), s.post_open ? `Encuesta post de ${s.label} cerrada.` : `Encuesta post de ${s.label} abierta.`));
    const done = members.filter((p) => resp(p.participant_code, "post")).length;
    return h("div", { class: "card" },
      h("div", { class: "nav", style: "margin-top:0;align-items:center" },
        h("div", {}, h("strong", {}, `${s.label} · ${s.thesis_id}`), h("span", { class: "small muted" }, " · " + fmt(s.scheduled_at)),
          h("p", { class: "small muted", style: "margin:2px 0 0" }, `Post: ${s.post_open ? "abierta" : "cerrada"} · ${done}/${members.length} respondieron`)),
        toggle),
      h("div", { class: "seats" }, SEATS.map((seat, i) => {
        const p = members.find((m) => m.seat === seat);
        return h("div", { class: "field" }, h("label", {}, `Asiento ${seat}`), selects[i],
          p ? h("div", { class: "small" }, statusPill(p, "post")) : null);
      })),
      h("div", { class: "nav", style: "margin-top:0" }, h("span", { class: "small muted" },
        "Solo aparecen participantes de la misma tesis sin otra sesión."),
        h("span", {}, members.length ? null : confirmButton("Borrar sesión", () => act(() => api(`sessions?id=eq.${s.id}`,
          { method: "DELETE", prefer: "return=minimal" }), `Sesión ${s.label} borrada.`)), " ", save)));
  }

  function lockRows() {
    const now = Date.now();
    const people = D.participants.filter((p) => (p.locked_until && new Date(p.locked_until) > now) || p.failed_attempts > 0)
      .map((p) => ({ kind: "participant", id: p.participant_code, who: `${p.participant_code} (${codeOf(p)})`, attempts: p.failed_attempts,
        last: p.last_failed_at, until: p.locked_until, tried: null }));
    const nets = D.ips.filter((r) => (r.locked_until && new Date(r.locked_until) > now) || r.failed_attempts > 0)
      .map((r) => ({ kind: "ip", id: r.ip_hash, who: `Red ${r.ip_hash.slice(0, 8)}…`, attempts: r.failed_attempts,
        last: r.last_failed_at, until: r.locked_until, tried: r.last_code }));
    return people.concat(nets);
  }

  function locksView() {
    const rows = lockRows();
    const now = Date.now();
    return [
      h("p", { class: "small muted" }, "Cinco intentos fallidos bloquean por 1 hora: al participante, si acertó las 4 primeras letras de " +
        "su código, o a la red, si escribió un código que no existe. Desbloquear reinicia el contador."),
      rows.length ? h("div", { style: "overflow-x:auto" }, h("table", {},
        h("thead", {}, h("tr", {}, ["Quién", "Intentos", "Último intento", "Último código probado", "Estado", ""].map((t) => h("th", {}, t)))),
        h("tbody", {}, rows.map((r) => {
          const locked = r.until && new Date(r.until) > now;
          const unlock = h("button", { class: "link" }, "Desbloquear");
          unlock.addEventListener("click", () => act(() => r.kind === "participant"
            ? patchParticipant(r.id, { failed_attempts: 0, last_failed_at: null, locked_until: null })
            : api(`ip_attempts?ip_hash=eq.${enc(r.id)}`, { method: "DELETE", prefer: "return=minimal" }), "Desbloqueado."));
          return h("tr", {}, h("td", {}, r.who), h("td", {}, String(r.attempts)), h("td", {}, fmt(r.last)),
            h("td", {}, r.tried ? h("code", {}, r.tried) : "—"),
            h("td", {}, locked ? h("span", { class: "pill warn" }, "Bloqueado hasta " + fmt(r.until)) : h("span", { class: "pill" }, "Con intentos fallidos")),
            h("td", {}, unlock));
        })))) : h("p", { class: "muted" }, "No hay bloqueos ni intentos fallidos."),
    ];
  }

  function responsesView() {
    const list = D.responses.filter((r) => r.survey === respFilter);
    const pick = h("select", {}, [["pre", "Encuesta pre"], ["post", "Encuesta post"]].map(([v, l]) => {
      const o = h("option", { value: v }, l); if (v === respFilter) o.selected = true; return o;
    }));
    pick.addEventListener("change", () => { respFilter = pick.value; render(); });
    const fast = list.filter((r) => r.duration_s != null && r.duration_s < FAST[respFilter]).length;
    return [
      h("div", { class: "nav", style: "align-items:center" }, h("div", {}, pick),
        h("button", { onclick: () => exportCsv(respFilter), disabled: !list.length }, `Descargar CSV (${respFilter})`)),
      h("p", {}, `${list.length} respuestas · ${fast} marcadas como rápidas (menos de ${mins(FAST[respFilter])})`),
      list.length ? h("div", { style: "overflow-x:auto" }, h("table", {},
        h("thead", {}, h("tr", {}, ["Participante", "Tesis", "Sesión", "Enviada", "Tiempo", ""].map((t) => h("th", {}, t)))),
        h("tbody", {}, list.map((r) => {
          const isFast = r.duration_s != null && r.duration_s < FAST[r.survey];
          const s = sessionOf(r.session_id);
          return h("tr", {}, h("td", {}, r.participant_code), h("td", {}, (r.payload || {}).thesis_id || "—"),
            h("td", {}, s ? s.label : "—"), h("td", {}, fmt(r.submitted_at)),
            h("td", {}, mins(r.duration_s), isFast ? h("span", { class: "pill warn" }, "rápido") : null),
            h("td", {}, h("button", { class: "link", onclick: () => detail(r) }, "Ver")));
        })))) : h("p", { class: "muted" }, "Todavía no hay respuestas."),
      h("div", { id: "detail" }),
    ];
  }

  function detail(r) {
    const p = r.payload || {}, a = p.answers || {};
    const seatCode = (x) => {
      const m = D.participants.find((q) => q.session_id === r.session_id && q.seat === x);
      return m ? `${x} (${m.participant_code})` : x;
    };
    const rows = Object.keys(a).filter((k) => a[k] != null).map((k) => {
      const m = k.match(/^(.*)_([A-E])$/);
      const label = m && /others|closeness/.test(m[1]) ? `${m[1]} · asiento ${seatCode(m[2])}` : k;
      return [label, String(a[k])];
    });
    const texts = (p.statements || []).map((s) => [`Texto ${s.id}`, s.text]);
    const steps = (p.step_seconds || []).map((s) => `${s.step}: ${mins(s.seconds)}`).join(" · ");
    const box = document.getElementById("detail");
    box.replaceChildren(h("div", { class: "card" }, h("h2", {}, `${r.participant_code} · ${r.survey}`),
      h("p", { class: "small muted" }, `Enviada ${fmt(r.submitted_at)} · ${mins(r.duration_s)} · ${p.survey_version || ""}`),
      steps ? h("p", { class: "small" }, "Tiempo por paso: " + steps) : null,
      h("table", {}, h("tbody", {}, rows.concat(texts).map(([k, v]) => h("tr", {}, h("th", {}, k), h("td", {}, v)))))));
    box.scrollIntoView({ behavior: "smooth" });
  }

  const esc = (v) => { const s = v == null ? "" : String(v); return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = (head, rows) => "\ufeff" + [head.join(",")].concat(rows.map((r) => r.map(esc).join(","))).join("\r\n");
  const today = () => new Date().toISOString().slice(0, 10);
  function download(name, blob) {
    const link = h("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(link); link.click(); link.remove();
  }

  function exportCsv(survey) {
    download(`encuesta_${survey}_${today()}.csv`, new Blob([surveyCsv(survey)], { type: "text/csv;charset=utf-8" }));
  }

  function surveyCsv(survey) {
    const list = D.responses.filter((r) => r.survey === survey);
    const keys = [], stmtIds = [];
    for (const r of list) {
      for (const k of Object.keys((r.payload && r.payload.answers) || {})) if (!keys.includes(k)) keys.push(k);
      for (const s of (r.payload && r.payload.statements) || []) if (!stmtIds.includes(s.id)) stmtIds.push(s.id);
    }
    const seatCols = survey === "post" ? SEATS.map((x) => `seat_${x}_participant`) : [];
    const head = ["participant_code", "thesis_id", "session", "seat", "survey_version", "submitted_at", "duration_s", "fast", "step_seconds"]
      .concat(keys, seatCols, stmtIds.map((i) => `text_${i}`));
    return csv(head, list.map((r) => {
      const p = r.payload || {}, a = p.answers || {};
      const text = Object.fromEntries((p.statements || []).map((s) => [s.id, s.text]));
      const s = sessionOf(r.session_id);
      const seatOf = (x) => { const m = D.participants.find((q) => q.session_id === r.session_id && q.seat === x); return m ? m.participant_code : ""; };
      return [r.participant_code, p.thesis_id, s ? s.label : "", p.seat || "", p.survey_version, r.submitted_at, r.duration_s,
        r.duration_s != null && r.duration_s < FAST[survey] ? 1 : 0, (p.step_seconds || []).map((x) => x.seconds).join(";")]
        .concat(keys.map((k) => a[k]), seatCols.map((c) => seatOf(c[5])), stmtIds.map((i) => text[i]));
    }));
  }

  // Everything in one .zip: both surveys, participants and sessions as CSV, and the raw tables as JSON.
  // Access codes only go into respaldo.json (full backup), not into the CSV files.
  async function exportAll() {
    try { await load(); } catch (e) { note = h("div", { class: "notice err" }, "No se pudo leer: " + e.message); return render(); }
    const participants = csv(["participant_code", "thesis_id", "session", "seat", "first_login_at", "pre_submitted_at",
      "pre_duration_s", "post_submitted_at", "post_duration_s", "created_at"], D.participants.map((p) => {
      const s = sessionOf(p.session_id), pre = resp(p.participant_code, "pre"), post = resp(p.participant_code, "post");
      return [p.participant_code, p.thesis_id, s ? s.label : "", p.seat, p.first_login_at, pre && pre.submitted_at,
        pre && pre.duration_s, post && post.submitted_at, post && post.duration_s, p.created_at];
    }));
    const sessions = csv(["session", "thesis_id", "scheduled_at", "post_open", "seats", "created_at"], D.sessions.map((s) => [
      s.label, s.thesis_id, s.scheduled_at, s.post_open,
      D.participants.filter((p) => p.session_id === s.id && p.seat).sort((a, b) => a.seat.localeCompare(b.seat))
        .map((p) => `${p.seat}:${p.participant_code}`).join(" "), s.created_at]));
    const backup = JSON.stringify({ exported_at: new Date().toISOString(), participants: D.participants, sessions: D.sessions,
      responses: D.responses, ip_attempts: D.ips }, null, 1);
    const te = new TextEncoder();
    const files = [["pre.csv", surveyCsv("pre")], ["post.csv", surveyCsv("post")], ["participantes.csv", participants],
      ["sesiones.csv", sessions], ["respaldo.json", backup]].map(([name, text]) => ({ name, data: te.encode(text) }));
    download(`estudio_${today()}.zip`, zipStore(files));
    note = h("div", { class: "notice ok" }, `Descargado estudio_${today()}.zip (${D.responses.length} respuestas).`);
    render();
  }

  // Minimal .zip writer (stored, no compression), so the panel needs no library.
  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zipStore(files) {
    const d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const put = (view, fields) => fields.forEach(([o, v, n]) => (n === 4 ? view.setUint32(o, v, true) : view.setUint16(o, v, true)));
    const te = new TextEncoder(), parts = [], central = [];
    let offset = 0;
    for (const f of files) {
      const name = te.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const local = new DataView(new ArrayBuffer(30));
      put(local, [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, time, 2], [12, date, 2], [14, crc, 4],
        [18, size, 4], [22, size, 4], [26, name.length, 2], [28, 0, 2]]);
      const cd = new DataView(new ArrayBuffer(46));
      put(cd, [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, time, 2], [14, date, 2], [16, crc, 4],
        [20, size, 4], [24, size, 4], [28, name.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, offset, 4]]);
      parts.push(local, name, f.data);
      central.push(cd, name);
      offset += 30 + name.length + size;
    }
    const cdSize = central.reduce((n, x) => n + x.byteLength, 0);
    const end = new DataView(new ArrayBuffer(22));
    put(end, [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, cdSize, 4],
      [16, offset, 4], [20, 0, 2]]);
    return new Blob(parts.concat(central, [end]), { type: "application/zip" });
  }

  if (!C.supabaseUrl) {
    app.replaceChildren(h("h1", {}, "Panel del estudio"), h("div", { class: "notice" }, "Falta configurar Supabase en estudio/config.js."));
  } else if (session) refresh();
  else loginView();
})();
