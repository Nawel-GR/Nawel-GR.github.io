// Research team panel (/estudio/admin/): participants, contacts and access codes, e-mails (templates, manual or
// automatic sending through the estudio-email function), all pre-session answers per thesis, debate group formation
// (grupos.js), sessions and seats (opening the post-session survey), lockouts, answers and export, and a preview of
// both surveys for every thesis and language. The panel is in Spanish; surveys and e-mails follow each person's language.
// Only e-mails in the admins table can read anything.
(function () {
  "use strict";
  const C = window.ESTUDIO_CONFIG || {};
  const S = window.ESTUDIO;
  const h = window.EstudioEngine.h;
  const app = document.getElementById("app");
  const SKEY = "estudio-admin-session";
  // Local preview: on localhost only, ?preview=1 opens the "Vista previa" tab without signing in (it needs no data;
  // every other tab still needs Supabase, and RLS protects the data anyway). Has no effect on nawel.cl.
  const LOCAL_PREVIEW = ["localhost", "127.0.0.1"].includes(location.hostname) &&
    new URLSearchParams(location.search).get("preview") === "1";
  const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";  // no 0/O, 1/I/L
  const SEATS = S.SEATS;
  const FAST = Object.assign({ pre: 480, post: 300 }, C.fastSeconds || {});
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
  let D = { participants: [], sessions: [], responses: [], ips: [], contacts: [], emails: [], settings: {}, needsSetup: false };
  let tab = "participants", note = null, respFilter = "pre";
  let partThesis = "", partStatus = "all", editing = null;           // Participantes
  let preThesis = null, preSort = { key: "code", dir: 1 };          // Pre
  let grThesis = null, grExcludeFast = false, draft = null;          // Grupos (draft kept until saved or reload)
  let pv = { thesis: Object.keys(S.theses)[0], survey: "pre", lang: "es" };  // Vista previa
  let mail = { checked: false, configured: false, from: "" };       // automatic sending (estudio-email)
  const openMails = new Set();
  async function load() {
    const [participants, sessions, responses, ips, contacts, emails, settings, drafts] = await Promise.all([
      api("participants?select=*&order=participant_code"),
      api("sessions?select=*&order=id"),
      api("responses?select=participant_code,survey,session_id,duration_s,submitted_at,payload&order=submitted_at"),
      api("ip_attempts?select=*&order=last_failed_at.desc.nullslast"),
      api("contacts?select=*"),
      api("email_log?select=*&order=sent_at.desc"),
      api("settings?select=*").catch(() => null),  // null until phase2.sql is run
      api("drafts?select=participant_code,survey,version,updated_at,step:state->step").catch(() => []),  // phase3.sql
    ]);
    D = { participants, sessions, responses, ips, contacts, emails, drafts: drafts || [], needsSetup: settings === null,
      settings: Object.fromEntries((settings || []).map((x) => [x.key, x.value])) };
  }
  const resp = (code, survey) => D.responses.find((r) => r.participant_code === code && r.survey === survey);
  const draftOf = (code, survey) => (D.drafts || []).find((r) => r.participant_code === code && r.survey === survey);
  // Started, not sent: step reached (1 = consent page) and last save.
  const draftPill = (d) => h("span", { class: "pill open", title: `Versión ${d.version}` },
    `En curso · paso ${Number(d.step) + 1} · ${fmt(d.updated_at)}`);
  const sessionOf = (id) => D.sessions.find((s) => s.id === id);

  async function refresh(msg) {
    try { await load(); } catch (e) { return loginView("Sesión no válida o sin permiso: " + e.message); }
    note = msg || null;
    render();
    if (!mail.checked) checkMail();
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
    if (LOCAL_PREVIEW) return app.replaceChildren(h("h1", {}, "Panel del estudio · vista previa local"),
      h("div", { class: "notice" }, "Solo en localhost y sin datos: aquí funciona únicamente la vista previa de las encuestas."),
      ...[previewView()].flat(Infinity).filter(Boolean));
    const locks = lockRows().length;
    const tabs = [["participants", "Participantes"], ["pre", "Pre por tesis"], ["groups", "Grupos"], ["sessions", "Sesiones"],
      ["emails", "Correos"], ["preview", "Vista previa"], ["locks", `Bloqueos${locks ? ` (${locks})` : ""}`], ["responses", "Respuestas"]];
    const body = { participants: participantsView, pre: preView, groups: groupsView, sessions: sessionsView, emails: emailsView, preview: previewView,
      locks: locksView, responses: responsesView }[tab]();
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
      const dp = draftOf(p.participant_code, "post");
      if (dp) return draftPill(dp);
      return h("span", { class: "pill" + (s.post_open ? " open" : "") }, s.post_open ? "Abierta" : "Cerrada");
    }
    const d = draftOf(p.participant_code, "pre");
    if (d) return draftPill(d);
    return p.first_login_at ? h("span", { class: "pill open" }, "Ingresó " + fmt(p.first_login_at)) : h("span", { class: "pill" }, "Pendiente");
  }

  function copyButton(label, text) {
    const b = h("button", { class: "link" }, label);
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(text); b.textContent = "Copiado"; setTimeout(() => (b.textContent = label), 1500); }
      catch (e) { b.replaceWith(h("textarea", { rows: 6, readonly: true }, text)); }
    });
    return b;
  }
  // Two clicks to confirm, without browser dialogs.
  function confirmButton(label, onConfirm, cls) {
    const b = h("button", { class: cls == null ? "link danger" : cls || null }, label);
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
  const nextNumber = (list, re) => list.reduce((m, x) => { const k = (x || "").match(re); return k ? Math.max(m, Number(k[1])) : m; }, 0) + 1;
  const thesisOptions = (selected, withAll) => (withAll ? [h("option", { value: "" }, "Todas las tesis")] : []).concat(
    Object.entries(S.theses).map(([id, t]) => {
      const o = h("option", { value: id }, withAll ? id : `${id} · ${t.statement.slice(0, 55)}${t.statement.length > 55 ? "…" : ""}`);
      if (id === selected) o.selected = true;
      return o;
    }));

  const langOf = (p) => (S.LANGS[p.lang] ? p.lang : "es");
  const langOptions = (selected) => Object.entries(S.LANGS).map(([id, name]) => {
    const o = h("option", { value: id }, name); if (id === selected) o.selected = true; return o;
  });
  // Language of one participant: the surveys open in it, and the e-mails are written in it.
  function langCell(p) {
    const sel = h("select", { class: "mini", "aria-label": `Idioma de ${p.participant_code}` }, langOptions(langOf(p)));
    sel.addEventListener("change", () => act(() => patchParticipant(p.participant_code, { lang: sel.value }),
      `${p.participant_code}: idioma ${S.LANGS[sel.value]}.`));
    return sel;
  }

  // Lines like "ana@correo.cl", "ana@correo.cl, Ana Pérez" or "Ana Pérez <ana@correo.cl>".
  function parseContacts(text) {
    const rows = [], bad = [];
    for (const line of text.split(/\n+/).map((l) => l.trim()).filter(Boolean)) {
      const m = line.match(/[^\s<>,;]+@[^\s<>,;]+\.[^\s<>,;]+/);
      if (!m) { bad.push(line); continue; }
      rows.push({ email: m[0].toLowerCase(), name: line.replace(m[0], " ").replace(/[<>,;\t"]/g, " ").replace(/\s+/g, " ").trim() });
    }
    return { rows, bad };
  }

  const STATUS_FILTERS = [["all", "Todos"], ["unsent", "Correo pre sin enviar"], ["waiting", "Correo enviado, sin responder"],
    ["late", "Enviado hace más de 3 días, sin responder"], ["done", "Respondieron la pre"]];
  function matchesStatus(p, f) {
    if (f === "all") return true;
    const done = !!resp(p.participant_code, "pre"), sent = lastEmail(p.participant_code, "pre");
    if (f === "done") return done;
    if (done) return false;
    if (f === "unsent") return !sent;
    if (f === "waiting") return !!sent;
    return !!sent && Date.now() - new Date(sent.sent_at) > 3 * 864e5;
  }

  function participantsView() {
    // Add people by e-mail: codes P001… are assigned automatically.
    const mails = h("textarea", { id: "mails", rows: 4, placeholder: "ana@correo.cl, Ana Pérez\njuan@correo.cl" });
    const mThesis = h("select", { id: "mthesis" }, thesisOptions(partThesis));
    const mLang = h("select", { id: "mlang" }, langOptions("es"));
    const add = h("button", {}, "Agregar");
    add.addEventListener("click", () => {
      const { rows, bad } = parseContacts(mails.value);
      if (!rows.length && !bad.length) return;
      const known = new Set(D.contacts.map((c) => (c.email || "").toLowerCase()));
      const seen = new Set(), dup = [];
      for (const r of rows) { if (known.has(r.email) || seen.has(r.email)) dup.push(r.email); seen.add(r.email); }
      if (bad.length || dup.length) {
        note = h("div", { class: "notice err" }, bad.length ? `Sin un correo válido: ${bad.join(" | ")}. ` : "",
          dup.length ? `Ya registrados o repetidos: ${dup.join(", ")}.` : "");
        return render();
      }
      let n = nextNumber(D.participants.map((p) => p.participant_code), /^P(\d+)$/);
      const taken = new Set(D.participants.map((p) => p.public_id));
      const people = rows.map(() => Object.assign({ participant_code: `P${String(n++).padStart(3, "0")}`, thesis_id: mThesis.value, lang: mLang.value },
        newAccess(taken)));
      act(async () => {
        await api("participants", { method: "POST", body: people, prefer: "return=minimal" });
        await api("contacts", { method: "POST", prefer: "return=minimal",
          body: rows.map((r, i) => ({ participant_code: people[i].participant_code, email: r.email, name: r.name || null })) });
      }, `${people.length} participante(s) agregados (${people[0].participant_code}${people.length > 1 ? "–" + people[people.length - 1].participant_code : ""}). ` +
        "Envíales el código desde la tabla.");
    });

    // Add by code only (no e-mail), as before.
    const codes = h("textarea", { id: "codes", rows: 2, placeholder: "P001\nP002" });
    const cThesis = h("select", { id: "thesis" }, thesisOptions(partThesis));
    const cLang = h("select", { id: "clang" }, langOptions("es"));
    const create = h("button", { class: "secondary" }, "Crear códigos");
    create.addEventListener("click", () => {
      const list = [...new Set(codes.value.split(/[\s,;]+/).map((c) => c.trim()).filter(Boolean))];
      if (!list.length) return;
      const exists = list.filter((c) => D.participants.some((p) => p.participant_code === c));
      if (exists.length) { note = h("div", { class: "notice err" }, "Ya existen: " + exists.join(", ")); return render(); }
      const taken = new Set(D.participants.map((p) => p.public_id));
      const rows = list.map((c) => Object.assign({ participant_code: c, thesis_id: cThesis.value, lang: cLang.value }, newAccess(taken)));
      act(() => api("participants", { method: "POST", body: rows, prefer: "return=minimal" }),
        `${rows.length} participante(s) creados. Copia el mensaje de cada uno desde la tabla.`);
    });

    // Filters and bulk sending.
    const fThesis = h("select", { "aria-label": "Tesis" }, thesisOptions(partThesis, true));
    fThesis.addEventListener("change", () => { partThesis = fThesis.value; render(); });
    const fStatus = h("select", { "aria-label": "Estado" }, STATUS_FILTERS.map(([v, l]) => {
      const o = h("option", { value: v }, l); if (v === partStatus) o.selected = true; return o;
    }));
    fStatus.addEventListener("change", () => { partStatus = fStatus.value; render(); });
    const list = D.participants.filter((p) => (!partThesis || p.thesis_id === partThesis) && matchesStatus(p, partStatus));
    // Bulk sending: first e-mails only, except under the "sin responder" filters, where it sends a reminder.
    const reminder = partStatus === "waiting" || partStatus === "late";
    const sendable = list.filter((p) => !resp(p.participant_code, "pre") && (contactOf(p.participant_code) || {}).email &&
      (reminder || !lastEmail(p.participant_code, "pre")));
    const bulk = mail.configured && sendable.length
      ? confirmButton(reminder ? `Reenviar correo pre a ${sendable.length}` : `Enviar correo pre a ${sendable.length} sin enviar`,
        () => sendEmails(sendable, "pre"), "") : null;
    const pre = D.participants.filter((p) => resp(p.participant_code, "pre")).length;

    return [
      h("div", { class: "card" }, h("strong", {}, "Agregar participantes"),
        h("div", { class: "row" },
          h("div", { class: "field", style: "flex:2 1 300px" }, h("label", { for: "mails" }, "Correos (uno por línea, el nombre es opcional)"), mails),
          h("div", { class: "field" }, h("label", { for: "mthesis" }, "Tesis"), mThesis),
          h("div", { class: "field" }, h("label", { for: "mlang" }, "Idioma"), mLang)),
        h("div", { class: "nav", style: "margin-top:0" }, h("span", { class: "small muted" },
          "Cada persona recibe un código de participante (P001, P002…) y un código de acceso para la pre y la post."), add),
        h("details", {}, h("summary", {}, "Agregar solo con código, sin correo"),
          h("div", { class: "row" },
            h("div", { class: "field" }, h("label", { for: "codes" }, "Códigos de participante (uno por línea)"), codes),
            h("div", { class: "field" }, h("label", { for: "thesis" }, "Tesis"), cThesis),
            h("div", { class: "field" }, h("label", { for: "clang" }, "Idioma"), cLang)),
          h("div", { class: "nav", style: "margin-top:0" }, h("span"), create))),
      h("div", { class: "row", style: "align-items:center" }, fThesis, fStatus, h("span", { class: "small muted" },
        `${list.length} de ${D.participants.length} · ${pre} respondieron la pre`), bulk ? h("span", { style: "flex:0 0 auto" }, bulk) : h("span")),
      !mail.configured && mail.checked ? h("p", { class: "small muted" }, "Envío automático sin configurar: usa «Abrir en mi correo» o «Copiar texto» y después «Marcar enviado».") : null,
      list.length ? h("div", { style: "overflow-x:auto" }, h("table", {},
        h("thead", {}, h("tr", {}, ["Participante", "Tesis", "Idioma", "Código de acceso", "Sesión", "Correo pre", "Pre", "Post", ""].map((t) => h("th", {}, t)))),
        h("tbody", {}, list.map((p) => {
          const s = sessionOf(p.session_id);
          return h("tr", {},
            h("td", {}, h("strong", {}, p.participant_code), contactCell(p)),
            h("td", {}, thesisLabel(p.thesis_id)),
            h("td", {}, langCell(p)),
            h("td", {}, h("code", {}, codeOf(p))),
            h("td", {}, s ? `${s.label} · ${p.seat || "sin asiento"}` : "—"),
            h("td", {}, emailActions(p, "pre")),
            h("td", {}, statusPill(p, "pre")), h("td", {}, statusPill(p, "post")),
            h("td", {}, confirmButton("Borrar", () => act(() => api(`participants?participant_code=eq.${enc(p.participant_code)}`,
              { method: "DELETE", prefer: "return=minimal" }), `${p.participant_code} borrado (con sus respuestas y su correo).`))));
        })))) : h("p", { class: "muted" }, D.participants.length ? "Nadie coincide con el filtro." : "Todavía no hay participantes."),
    ];
  }

  // Name and e-mail under the participant code, editable in place.
  function contactCell(p) {
    const c = contactOf(p.participant_code) || {};
    if (editing !== p.participant_code) {
      return h("div", { class: "small" }, c.name ? h("div", {}, c.name) : null, c.email ? h("div", { class: "muted" }, c.email) : null,
        h("button", { class: "link", onclick: () => { editing = p.participant_code; render(); } }, c.email ? "editar" : "agregar correo"));
    }
    const email = h("input", { type: "email", value: c.email || "", placeholder: "correo", "aria-label": "Correo" });
    const name = h("input", { type: "text", value: c.name || "", placeholder: "nombre (opcional)", "aria-label": "Nombre" });
    const save = h("button", { class: "link" }, "Guardar");
    save.addEventListener("click", () => {
      const e = email.value.trim().toLowerCase(), n = name.value.trim();
      if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { note = h("div", { class: "notice err" }, "Correo no válido: " + e); return render(); }
      if (e && D.contacts.some((x) => x.participant_code !== p.participant_code && (x.email || "").toLowerCase() === e)) {
        note = h("div", { class: "notice err" }, "Ese correo ya es de otro participante."); return render();
      }
      editing = null;
      act(() => (!e && !n
        ? api(`contacts?participant_code=eq.${enc(p.participant_code)}`, { method: "DELETE", prefer: "return=minimal" })
        : api("contacts?on_conflict=participant_code", { method: "POST", prefer: "resolution=merge-duplicates,return=minimal",
          body: { participant_code: p.participant_code, email: e || null, name: n || null } })), `${p.participant_code}: datos de contacto guardados.`);
    });
    return h("div", { class: "small" }, email, name, save, " · ", h("button", { class: "link", onclick: () => { editing = null; render(); } }, "Cancelar"));
  }

  function sessionsView() {
    const next = `S${String(nextNumber(D.sessions.map((s) => s.label), /^S(\d+)$/)).padStart(2, "0")}`;
    const label = h("input", { type: "text", id: "slabel", value: next });
    const thesis = h("select", { id: "sthesis" }, Object.keys(S.theses).map((id) => h("option", { value: id }, id)));
    const when = h("input", { type: "datetime-local", id: "swhen" });
    const create = h("button", {}, "Crear sesión");
    create.addEventListener("click", () => act(() => api("sessions", { method: "POST", prefer: "return=minimal",
      body: { label: label.value.trim() || next, thesis_id: thesis.value, scheduled_at: when.value ? new Date(when.value).toISOString() : null } }),
      "Sesión creada."));
    return [
      h("div", { class: "card" }, h("strong", {}, "Nueva sesión"),
        h("p", { class: "small muted", style: "margin:4px 0 0" }, "También puedes crearlas desde la pestaña Grupos, con los grupos sugeridos."),
        h("div", { class: "row" },
          h("div", { class: "field" }, h("label", { for: "slabel" }, "Nombre"), label),
          h("div", { class: "field" }, h("label", { for: "sthesis" }, "Tesis"), thesis),
          h("div", { class: "field" }, h("label", { for: "swhen" }, "Fecha y hora"), when)),
        h("div", { class: "nav", style: "margin-top:0" }, h("span"), create)),
      D.sessions.length ? D.sessions.slice().reverse().map(sessionCard) : h("p", { class: "muted" }, "Todavía no hay sesiones."),
    ];
  }

  const localInput = (t) => {
    if (!t) return "";
    const d = new Date(t);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };

  function sessionCard(s) {
    const members = D.participants.filter((p) => p.session_id === s.id).sort((a, b) => (a.seat || "Z").localeCompare(b.seat || "Z"));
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
    const openPost = () => api(`sessions?id=eq.${s.id}`, { method: "PATCH", body: { post_open: true }, prefer: "return=minimal" });
    const toggle = h("button", { class: s.post_open ? "secondary" : "" }, s.post_open ? "Cerrar encuesta post" : "Abrir encuesta post");
    toggle.addEventListener("click", () => act(() => api(`sessions?id=eq.${s.id}`, { method: "PATCH", body: { post_open: !s.post_open },
      prefer: "return=minimal" }), s.post_open ? `Encuesta post de ${s.label} cerrada.` : `Encuesta post de ${s.label} abierta.`));
    const when = h("input", { type: "datetime-local", value: localInput(s.scheduled_at), "aria-label": "Fecha y hora" });
    const saveWhen = h("button", { class: "link" }, "Guardar fecha");
    saveWhen.addEventListener("click", () => act(() => api(`sessions?id=eq.${s.id}`, { method: "PATCH", prefer: "return=minimal",
      body: { scheduled_at: when.value ? new Date(when.value).toISOString() : null } }), `Fecha de ${s.label} guardada.`));
    const done = members.filter((p) => resp(p.participant_code, "post")).length;

    // Post-session e-mails to the group.
    const withEmail = members.filter((p) => (contactOf(p.participant_code) || {}).email);
    const sent = members.filter((p) => lastEmail(p.participant_code, "post")).length;
    const missing = withEmail.filter((p) => !lastEmail(p.participant_code, "post") && !resp(p.participant_code, "post"));
    const groupSend = mail.configured && missing.length ? confirmButton(
      s.post_open ? `Enviar correo post a ${missing.length}` : `Abrir post y enviar correo a ${missing.length}`,
      () => sendEmails(missing, "post", s.post_open ? null : openPost), "") : null;
    const mails = members.length ? h("details", { open: openMails.has(s.id) ? "" : null,
      ontoggle: (ev) => { ev.target.open ? openMails.add(s.id) : openMails.delete(s.id); } },
      h("summary", {}, `Correos de la post · ${sent}/${members.length} enviados`),
      !s.post_open ? h("p", { class: "small notice" }, "La encuesta post está cerrada: ábrela antes de que lleguen los correos.") : null,
      !s.scheduled_at ? h("p", { class: "small muted" }, "La sesión no tiene fecha: en el correo, {fecha} dirá «día de tu sesión».") : null,
      groupSend ? h("div", { class: "nav", style: "margin-top:0" }, h("span"), groupSend) : null,
      h("table", {}, h("tbody", {}, members.map((p) => h("tr", {},
        h("td", {}, h("strong", {}, `${p.seat || "—"} · ${p.participant_code}`), contactLine(p)),
        h("td", {}, emailActions(p, "post")), h("td", {}, statusPill(p, "post"))))))) : null;

    return h("div", { class: "card" },
      h("div", { class: "nav", style: "margin-top:0;align-items:center" },
        h("div", {}, h("strong", {}, `${s.label} · ${s.thesis_id}`), h("span", { class: "small muted" }, " · " + fmt(s.scheduled_at)),
          h("p", { class: "small muted", style: "margin:2px 0 0" }, `Post: ${s.post_open ? "abierta" : "cerrada"} · ${done}/${members.length} respondieron`)),
        toggle),
      h("div", { class: "row", style: "align-items:center;margin:4px 0" }, h("span", { style: "flex:0 1 240px" }, when),
        h("span", { style: "flex:0 0 auto" }, saveWhen)),
      h("div", { class: "seats" }, SEATS.map((seat, i) => {
        const p = members.find((m) => m.seat === seat);
        return h("div", { class: "field" }, h("label", {}, `Asiento ${seat}`), selects[i],
          p ? h("div", { class: "small" }, statusPill(p, "post")) : null);
      })),
      h("div", { class: "nav", style: "margin-top:0" }, h("span", { class: "small muted" },
        "Solo aparecen participantes de la misma tesis sin otra sesión."),
        h("span", {}, members.length ? null : confirmButton("Borrar sesión", () => act(() => api(`sessions?id=eq.${s.id}`,
          { method: "DELETE", prefer: "return=minimal" }), `Sesión ${s.label} borrada.`)), " ", save)),
      mails);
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

  // ---------- e-mail: templates, manual sending (copy / open in my e-mail / mark as sent), Resend via estudio-email
  const DEFAULT_TEMPLATES = {
    es: {
      pre: { subject: "Estudio de debates en grupo: tu código para la encuesta",
        body: "Hola {nombre}:\n\nGracias por aceptar participar en el estudio de debates en grupo. Antes del debate te pedimos " +
          "responder una encuesta (toma entre 20 y 30 minutos; puedes pausarla y continuar después).\n\n1. Entra a {enlace}\n2. Escribe tu código de acceso: {codigo}\n\n" +
          "El código es personal: por favor no lo compartas. Si tienes dudas, responde este correo.\n\nSaludos,\nEquipo del estudio" },
      post: { subject: "Estudio de debates en grupo: encuesta final",
        body: "Hola {nombre}:\n\nGracias por participar en el debate del {fecha}. Para terminar, te pedimos responder una " +
          "última encuesta (toma entre 15 y 20 minutos).\n\n1. Entra a {enlace}\n2. Escribe el mismo código de la primera encuesta: {codigo}\n\n" +
          "Si tienes dudas, responde este correo.\n\nSaludos,\nEquipo del estudio" },
    },
    en: {
      pre: { subject: "Group debate study: your code for the survey",
        body: "Hello {nombre}:\n\nThank you for agreeing to take part in the group debate study. Before the debate, we ask you to " +
          "answer a survey (it takes between 20 and 30 minutes; you can pause it and continue later).\n\n1. Go to {enlace}\n2. Type your access code: {codigo}\n\n" +
          "The code is personal: please do not share it. If you have any questions, reply to this e-mail.\n\nBest regards,\nThe study team" },
      post: { subject: "Group debate study: final survey",
        body: "Hello {nombre}:\n\nThank you for taking part in the debate on {fecha}. To finish, we ask you to answer one " +
          "last survey (it takes between 15 and 20 minutes).\n\n1. Go to {enlace}\n2. Type the same code as in the first survey: {codigo}\n\n" +
          "If you have any questions, reply to this e-mail.\n\nBest regards,\nThe study team" },
    },
    fr: {  // draft translation, to be checked by a French speaker
      pre: { subject: "Étude sur les débats en groupe : votre code pour le questionnaire",
        body: "Bonjour {nombre},\n\nMerci d’avoir accepté de participer à l’étude sur les débats en groupe. Avant le débat, nous vous " +
          "demandons de répondre à un questionnaire (entre 20 et 30 minutes ; vous pouvez le mettre en pause et reprendre plus tard).\n\n1. Allez sur {enlace}\n2. Saisissez votre code d’accès : {codigo}\n\n" +
          "Ce code est personnel : merci de ne pas le partager. Pour toute question, répondez à cet e-mail.\n\nCordialement,\nL’équipe de l’étude" },
      post: { subject: "Étude sur les débats en groupe : questionnaire final",
        body: "Bonjour {nombre},\n\nMerci d’avoir participé au débat du {fecha}. Pour terminer, nous vous demandons de répondre à un " +
          "dernier questionnaire (entre 15 et 20 minutes).\n\n1. Allez sur {enlace}\n2. Saisissez le même code que pour le premier questionnaire : {codigo}\n\n" +
          "Pour toute question, répondez à cet e-mail.\n\nCordialement,\nL’équipe de l’étude" },
    },
  };
  const PLACEHOLDERS = [["{nombre}", "nombre de la persona (si no hay, se omite)"], ["{codigo}", "su código de acceso"],
    ["{enlace}", `${studyLink} (con su idioma)`], ["{fecha}", "fecha de su sesión (correo post)"], ["{sesion}", "nombre de su sesión"]];
  const EMAIL_ERRORS = { no_email: "sin correo", not_configured: "falta configurar Resend", not_admin: "sin permiso",
    bad_request: "mensaje no válido" };
  const contactOf = (code) => D.contacts.find((c) => c.participant_code === code);
  const contactLine = (p) => { const c = contactOf(p.participant_code) || {}; return c.name || c.email ? h("div", { class: "small muted" }, c.name || c.email) : null; };
  const lastEmail = (code, survey) => D.emails.find((e) => e.participant_code === code && e.survey === survey);  // newest first
  const longDate = (t, lang) => {  // "viernes 18 de diciembre", "Friday 18 December", "vendredi 18 décembre"
    const d = new Date(t), f = (o) => d.toLocaleDateString(S.in(lang).ui.locale, o);
    return `${f({ weekday: "long" })} ${d.getDate()} ${lang === "es" ? "de " : ""}${f({ month: "long" })}`;
  };
  const NO_DATE = { es: "día de tu sesión", en: "the day of your session", fr: "jour de votre session" };
  const linkFor = (lang) => studyLink + (lang === "es" ? "" : `?lang=${lang}`);

  // { es: { pre, post }, en: …, fr: … }. Templates saved before there were languages ({ pre, post }) are the Spanish ones.
  function templates() {
    const raw = D.settings.email_templates || {};
    const saved = raw.pre || raw.post ? { es: raw } : raw;
    return Object.fromEntries(Object.keys(S.LANGS).map((l) => [l, Object.fromEntries(["pre", "post"].map((x) =>
      [x, Object.assign({}, DEFAULT_TEMPLATES[l][x], (saved[l] || {})[x])]))]));
  }
  // The e-mail of one person, in their language unless another is given (template previews).
  function fill(p, survey, tpl, lang) {
    lang = lang || langOf(p);
    tpl = tpl || templates()[lang][survey];
    const c = contactOf(p.participant_code) || {}, s = sessionOf(p.session_id);
    const vals = { nombre: (c.name || "").trim(), codigo: codeOf(p), enlace: linkFor(lang),
      fecha: s && s.scheduled_at ? longDate(s.scheduled_at, lang) : NO_DATE[lang], sesion: s ? s.label : "" };
    // An empty value also drops the space before it ("Hola {nombre}:" → "Hola:").
    const sub = (t) => t.replace(/( ?)\{(\w+)\}/g, (m, sp, k) => (!(k in vals) ? m : vals[k] ? sp + vals[k] : ""));
    return { subject: sub(tpl.subject), text: sub(tpl.body) };
  }
  const mailto = (email, m) => `mailto:${email}?subject=${enc(m.subject)}&body=${enc(m.text)}`;

  async function callFunction(name, body) {
    if (session && Date.now() > session.expires_at) await auth("refresh_token", { refresh_token: session.refresh_token });
    const r = await fetch(`${C.supabaseUrl}/functions/v1/${name}`, { method: "POST",
      headers: { apikey: C.supabaseKey, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body) });
    const data = await r.json().catch(() => null);
    if (!r.ok || !data || data.ok === false) throw new Error((data && (data.error || data.message)) || `HTTP ${r.status}`);
    return data;
  }
  async function checkMail() {
    try { const r = await callFunction("estudio-email", { ping: true }); mail = { checked: true, configured: !!r.configured, from: r.from || "" }; }
    catch (e) { mail = { checked: true, configured: false, from: "", error: e.message }; }
    if (session) render();
  }

  async function sendEmails(people, survey, before) {
    const msgs = people.map((p) => Object.assign({ code: p.participant_code, survey }, fill(p, survey)));
    note = h("div", { class: "notice" }, `Enviando ${msgs.length} correo(s)…`);
    render();
    const failed = [];
    let ok = 0;
    try {
      if (before) await before();
      for (let i = 0; i < msgs.length; i += 25) {
        const r = await callFunction("estudio-email", { messages: msgs.slice(i, i + 25) });
        for (const x of r.results) if (x.ok) ok++; else failed.push(`${x.code} (${EMAIL_ERRORS[x.error] || x.error})`);
      }
    } catch (e) { failed.push(EMAIL_ERRORS[e.message] || e.message); }
    await refresh(h("div", { class: "notice " + (failed.length ? "err" : "ok") }, `${ok} correo(s) enviados.` +
      (failed.length ? " No se enviaron: " + failed.join(", ") : "")));
  }
  const markSent = (p, survey) => act(() => api("email_log", { method: "POST", prefer: "return=minimal",
    body: { participant_code: p.participant_code, survey, method: "manual" } }), `${p.participant_code}: correo ${survey} marcado como enviado.`);

  function emailPill(p, survey) {
    const all = D.emails.filter((e) => e.participant_code === p.participant_code && e.survey === survey);
    if (!all.length) return h("span", { class: "pill" }, "Sin enviar");
    const last = all[0];
    return h("span", { class: "pill sent", title: all.map((e) => `${fmt(e.sent_at)} (${e.method === "manual" ? "a mano" : "automático"})`).join("\n") },
      `Enviado ${fmt(last.sent_at)}${last.method === "manual" ? " · a mano" : ""}${all.length > 1 ? ` · ${all.length} veces` : ""}`);
  }
  function emailActions(p, survey) {
    const c = contactOf(p.participant_code) || {};
    const m = fill(p, survey);
    const sent = lastEmail(p.participant_code, survey);
    const parts = [];
    if (c.email && mail.configured) parts.push(h("button", { class: "link", onclick: () => sendEmails([p], survey) }, sent ? "Reenviar" : "Enviar"));
    if (c.email) parts.push(h("a", { href: mailto(c.email, m) }, "Abrir en mi correo"));
    parts.push(copyButton("Copiar texto", m.text));
    if (!sent) parts.push(h("button", { class: "link", onclick: () => markSent(p, survey) }, "Marcar enviado"));
    return h("div", { class: "small actions" }, emailPill(p, survey), h("div", {}, parts.flatMap((x, i) => (i ? [" · ", x] : [x]))));
  }

  function emailsView() {
    const t = templates();
    const sample = (survey) => D.participants.find((p) => (survey === "post" ? p.session_id : true) && contactOf(p.participant_code))
      || D.participants.find((p) => (survey === "post" ? p.session_id : true)) || D.participants[0];
    const editors = {};
    const editor = (lang, survey, title) => {
      const subj = h("input", { type: "text", value: t[lang][survey].subject, "aria-label": "Asunto" });
      const body = h("textarea", { rows: 12, "aria-label": "Texto" }, t[lang][survey].body);
      const preview = h("pre", { class: "preview" });
      const who = sample(survey);
      const update = () => {
        if (!who) { preview.textContent = "(agrega un participante para ver la vista previa)"; return; }
        const m = fill(who, survey, { subject: subj.value, body: body.value }, lang);
        preview.textContent = `Para: ${(contactOf(who.participant_code) || {}).email || "(sin correo)"}\nAsunto: ${m.subject}\n\n${m.text}`;
      };
      subj.addEventListener("input", update); body.addEventListener("input", update); update();
      (editors[lang] = editors[lang] || {})[survey] = { subj, body };
      return h("div", { class: "card" }, h("strong", {}, title),
        h("div", { class: "field" }, h("label", {}, "Asunto"), subj), h("div", { class: "field" }, h("label", {}, "Texto"), body),
        h("div", { class: "sub" }, `Vista previa${who ? ` (${who.participant_code})` : ""}`), preview);
    };
    // One block per language; "Guardar plantillas" saves all of them.
    const cards = Object.entries(S.LANGS).map(([l, name]) => h("details", { open: l === "es" }, h("summary", {}, name),
      h("div", { class: "groups" }, editor(l, "pre", "Correo con el código (pre)"), editor(l, "post", "Correo de la encuesta final (post)"))));
    const save = h("button", {}, "Guardar plantillas");
    save.addEventListener("click", () => act(() => api("settings?on_conflict=key", { method: "POST",
      prefer: "resolution=merge-duplicates,return=minimal", body: { key: "email_templates", updated_at: new Date().toISOString(),
        value: Object.fromEntries(Object.keys(editors).map((l) => [l, Object.fromEntries(["pre", "post"].map((x) =>
          [x, { subject: editors[l][x].subj.value, body: editors[l][x].body.value }]))])) } }),
      "Plantillas guardadas."));
    const reset = D.settings.email_templates ? confirmButton("Volver a las plantillas originales", () => act(() =>
      api("settings?key=eq.email_templates", { method: "DELETE", prefer: "return=minimal" }), "Plantillas originales restauradas.")) : null;
    const log = D.emails.slice(0, 200);
    return [
      D.needsSetup ? h("div", { class: "notice err" }, "Falta ejecutar phase2.sql en Supabase: las plantillas no se pueden guardar todavía.") : null,
      mail.configured ? h("div", { class: "notice ok" }, `Envío automático activo, desde ${mail.from}. Las respuestas llegan a argumentation.study@nawel.cl.`)
        : h("div", { class: "notice" }, "Envío automático sin configurar todavía. Mientras tanto, en Participantes y Sesiones usa «Abrir en mi correo» " +
          "o «Copiar texto», y después «Marcar enviado»."),
      h("p", { class: "small muted" }, "Campos que se reemplazan solos: ", PLACEHOLDERS.flatMap(([k, d], i) => [i ? " · " : "", h("code", {}, k), ` ${d}`])),
      h("p", { class: "small muted" }, "Cada persona recibe el correo en su idioma (se cambia en Participantes)."),
      cards,
      h("div", { class: "nav" }, h("span", {}, reset), save),
      h("h2", { style: "margin-top:24px" }, "Correos enviados"),
      log.length ? h("div", { style: "overflow-x:auto" }, h("table", {},
        h("thead", {}, h("tr", {}, ["Fecha", "Participante", "Encuesta", "Cómo", ""].map((x) => h("th", {}, x)))),
        h("tbody", {}, log.map((e) => h("tr", {}, h("td", {}, fmt(e.sent_at)), h("td", {}, e.participant_code), h("td", {}, e.survey),
          h("td", {}, e.method === "manual" ? "a mano" : "automático"),
          h("td", {}, confirmButton("Quitar", () => act(() => api(`email_log?id=eq.${e.id}`, { method: "DELETE", prefer: "return=minimal" }),
            "Registro quitado."))))))))
        : h("p", { class: "muted" }, "Todavía no hay correos registrados."),
    ];
  }

  // ---------- preview of both surveys, for any thesis and language: every step on one page, nothing is saved or sent
  function previewView() {
    const pick = (key, label, options) => {
      const sel = h("select", { id: `pv-${key}` }, options.map(([v, l]) => {
        const o = h("option", { value: v }, l); if (v === pv[key]) o.selected = true; return o;
      }));
      sel.addEventListener("change", () => { pv[key] = sel.value; render(); });
      return h("div", { class: "field" }, h("label", { for: `pv-${key}` }, label), sel);
    };
    const def = pv.survey === "pre" ? window.EstudioPre(pv.thesis, pv.lang) : window.EstudioPost(pv.thesis, "B", SEATS, pv.lang);
    return [
      h("div", { class: "card" }, h("div", { class: "row" },
        pick("thesis", "Tesis", Object.entries(S.theses).map(([id, t]) => [id, `${id} · ${t.statement}`])),
        pick("survey", "Encuesta", [["pre", "Pre (antes del debate)"], ["post", "Post (después del debate)"]]),
        pick("lang", "Idioma", Object.entries(S.LANGS))),
        h("p", { class: "small muted", style: "margin:0" }, `Versión ${def.version}. Se ven todos los pasos seguidos; la persona los ve de a uno. ` +
          "Puedes marcar respuestas para probar: no se guarda ni se envía nada." + (pv.survey === "post" ? " Ejemplo con el asiento B." : ""))),
      window.EstudioEngine.renderAll(def),
    ];
  }

  // ---------- all pre-session answers, per thesis
  const ans = (code, key) => { const r = resp(code, "pre"); const v = r && r.payload && r.payload.answers ? r.payload.answers[key] : null; return v; };
  const numOr = (v) => (v === null || v === undefined || v === "" || v === "na" ? null : Number(v));
  const signedTxt = (v) => (v == null ? "—" : v > 0 ? "+" + v : v < 0 ? "−" + Math.abs(v) : "0");
  const stanceCell = (v) => h("span", { class: "st " + (v == null ? "" : v > 0 ? "pos" : v < 0 ? "neg" : "zero") }, signedTxt(v));
  const genderTxt = (code) => {
    const g = ans(code, "gender");
    if (g === "describe") return ans(code, "gender_text") || "describe";
    const o = S.options.gender.find(([v]) => v === g);
    return o ? o[1] : g || "—";
  };
  // Closest of the ranked political positions.
  const positionTxt = (code) => {
    const v = ans(code, "pol_rank_1");
    if (v === "na") return "Prefiere no decir";
    const o = S.options.positions.find(([x]) => x === v);
    return o ? o[1] : v || "—";
  };
  function hist(values, domain, mid) {
    const counts = domain.map((v) => values.filter((x) => x === v).length), max = Math.max(1, ...counts);
    return h("div", { class: "hist", title: domain.map((v, i) => `${v}: ${counts[i]}`).join(" · ") },
      counts.map((c, i) => h("span", { class: domain[i] < mid ? "neg" : domain[i] > mid ? "pos" : "zero", style: `height:${c ? Math.max(8, Math.round(100 * c / max)) : 2}%` })));
  }
  const thesesWithPeople = () => Object.keys(S.theses).filter((id) => D.participants.some((p) => p.thesis_id === id));
  function thesisPicker(current, onPick) {
    const ids = thesesWithPeople();
    const sel = h("select", { "aria-label": "Tesis" }, ids.map((id) => {
      const n = D.participants.filter((p) => p.thesis_id === id && resp(p.participant_code, "pre")).length;
      const o = h("option", { value: id }, `${id} · ${n} con pre`); if (id === current) o.selected = true; return o;
    }));
    sel.addEventListener("change", () => onPick(sel.value));
    return sel;
  }
  const defaultThesis = (current) => {
    const ids = thesesWithPeople();
    if (current && ids.includes(current)) return current;
    return ids.find((id) => D.participants.some((p) => p.thesis_id === id && resp(p.participant_code, "pre"))) || ids[0] || null;
  };

  function preView() {
    preThesis = defaultThesis(preThesis);
    if (!preThesis) return h("p", { class: "muted" }, "Todavía no hay participantes.");
    const stm = S.statements(preThesis);
    const people = D.participants.filter((p) => p.thesis_id === preThesis);
    const done = people.filter((p) => resp(p.participant_code, "pre"));
    const fast = done.filter((p) => { const r = resp(p.participant_code, "pre"); return r.duration_s != null && r.duration_s < FAST.pre; });
    const stance = (code, id) => numOr(ans(code, `stance_${id}`));

    const summary = h("table", {}, h("thead", {}, h("tr", {}, ["", "Afirmación", "En contra", "Neutral", "A favor", `−${S.STANCE_MAX} … +${S.STANCE_MAX}`].map((x) => h("th", {}, x)))),
      h("tbody", {}, stm.map((s) => {
        const v = done.map((p) => stance(p.participant_code, s.id)).filter((x) => x != null);
        return h("tr", {}, h("td", {}, h("strong", {}, s.id)), h("td", { class: "small" }, s.text),
          h("td", {}, String(v.filter((x) => x < 0).length)), h("td", {}, String(v.filter((x) => x === 0).length)),
          h("td", {}, String(v.filter((x) => x > 0).length)), h("td", {}, hist(v, EstudioEngine.range(-S.STANCE_MAX, S.STANCE_MAX), 0)));
      })));
    const genders = {};
    for (const p of done) { const g = genderTxt(p.participant_code); genders[g] = (genders[g] || 0) + 1; }
    const ages = done.map((p) => numOr(ans(p.participant_code, "age"))).filter((x) => x != null);
    const firsts = {};  // closest political position
    for (const p of done) { const x = positionTxt(p.participant_code); firsts[x] = (firsts[x] || 0) + 1; }

    const cols = [["code", "Participante"]].concat(stm.map((s) => [`stance_${s.id}`, s.id === "T" ? "T" : `C${s.id}`]),
      [["sure_T", "Seg. T"], ["important_T", "Imp. T"], ["familiarity", "Cercanía"], ["gender", "Género"], ["age", "Edad"],
        ["position", "Posición política"], ["duration", "Tiempo"], ["session", "Sesión"]]);
    const value = (p, k) => {
      if (k === "code") return p.participant_code;
      if (k === "position") return positionTxt(p.participant_code);
      if (k === "gender") return genderTxt(p.participant_code);
      if (k === "duration") return resp(p.participant_code, "pre").duration_s;
      if (k === "session") { const s = sessionOf(p.session_id); return s ? s.label : ""; }
      return numOr(ans(p.participant_code, k));
    };
    const rows = done.slice().sort((a, b) => {
      const x = value(a, preSort.key), y = value(b, preSort.key);
      if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
      return (x < y ? -1 : x > y ? 1 : 0) * preSort.dir;
    });
    const head = cols.map(([k, l]) => h("th", { class: "sort", onclick: () => { preSort = { key: k, dir: preSort.key === k ? -preSort.dir : 1 }; render(); } },
      l + (preSort.key === k ? (preSort.dir > 0 ? " ▲" : " ▼") : "")));
    return [
      h("div", { class: "row", style: "align-items:center" }, h("span", { style: "flex:0 1 320px" }, thesisPicker(preThesis, (v) => { preThesis = v; render(); })),
        h("span", { class: "small muted" }, `${done.length} de ${people.length} respondieron · ${fast.length} rápidas`)),
      h("p", { class: "small" }, h("strong", {}, "Tesis: "), S.theses[preThesis].statement),
      done.length ? [
        h("div", { class: "card", style: "overflow-x:auto" }, h("strong", {}, "Posturas"), summary),
        h("div", { class: "card" }, h("strong", {}, "Quiénes respondieron"),
          h("p", { class: "small" }, "Género: ", Object.entries(genders).map(([g, n]) => `${g} ${n}`).join(" · ")),
          h("p", { class: "small" }, ages.length ? `Edad: ${Math.min(...ages)}–${Math.max(...ages)} años · media ${Math.round(ages.reduce((s, a) => s + a, 0) / ages.length)}` : "Edad: —"),
          h("p", { class: "small" }, "Posición política más cercana: ", Object.entries(firsts).sort((a, b) => b[1] - a[1]).map(([x, n]) => `${x} ${n}`).join(" · "))),
        h("div", { style: "overflow-x:auto" }, h("table", { class: "compact" }, h("thead", {}, h("tr", {}, head, h("th", {}, ""))),
          h("tbody", {}, rows.map((p) => h("tr", {}, cols.map(([k]) => {
            const v = value(p, k);
            if (k.startsWith("stance_")) return h("td", {}, stanceCell(v));
            if (k === "duration") {
              const isFast = v != null && v < FAST.pre;
              return h("td", {}, mins(v), isFast ? h("span", { class: "pill warn" }, "rápido") : null);
            }
            if (k === "code") return h("td", {}, h("strong", {}, v), contactLine(p));
            return h("td", {}, v == null || v === "" ? "—" : String(v));
          }), h("td", {}, h("button", { class: "link", onclick: () => detail(resp(p.participant_code, "pre")) }, "Ver"))))))),
        h("div", { id: "detail" }),
      ] : h("p", { class: "muted" }, "Nadie de esta tesis ha respondido la pre todavía."),
    ];
  }

  // ---------- debate group formation (algorithm in grupos.js)
  const G = window.EstudioGroups;
  const GENDER_SHORT = { mujer: "Mujer", hombre: "Hombre", no_binario: "No binario", describe: "Otro", na: "Sin dato" };
  function personOf(p, claimIds) {
    const r = resp(p.participant_code, "pre");
    return { code: p.participant_code, stance: Object.fromEntries(["T"].concat(claimIds).map((id) => [id, numOr(ans(p.participant_code, `stance_${id}`))])),
      gender: ans(p.participant_code, "gender"), age: numOr(ans(p.participant_code, "age")), position: positionTxt(p.participant_code),
      fast: r.duration_s != null && r.duration_s < FAST.pre };
  }
  function groupsView() {
    grThesis = defaultThesis(grThesis);
    if (!grThesis) return h("p", { class: "muted" }, "Todavía no hay participantes.");
    const claimIds = S.statements(grThesis).map((s) => s.id).filter((id) => id !== "T");
    const candidates = D.participants.filter((p) => p.thesis_id === grThesis && p.session_id == null && resp(p.participant_code, "pre"));
    const pool = candidates.filter((p) => !(grExcludeFast && personOf(p, claimIds).fast));
    const byCode = Object.fromEntries(pool.map((p) => [p.participant_code, personOf(p, claimIds)]));
    const k = Math.floor(pool.length / 5);

    const exclude = h("input", { type: "checkbox", id: "grfast", checked: grExcludeFast });
    exclude.addEventListener("change", () => { grExcludeFast = exclude.checked; render(); });
    // Fewer than 5 available (2–4): one smaller group with all of them, so a session can still be formed.
    const small = k === 0 && pool.length >= 2;
    const suggestBtn = h("button", { disabled: pool.length < 2 },
      draft && draft.thesis === grThesis ? "Volver a sugerir" : small ? `Armar un grupo con las ${pool.length}` : "Sugerir grupos");
    suggestBtn.addEventListener("click", () => {
      if (small) {
        draft = { thesis: grThesis, groups: [Object.keys(byCode).sort()], reserve: [] };
        return render();
      }
      const res = G.suggest(Object.values(byCode), { claimIds });
      draft = { thesis: grThesis, groups: res.groups.map((g) => g.map((x) => x.code)), reserve: res.reserve.map((x) => x.code) };
      render();
    });

    const top = [
      h("div", { class: "row", style: "align-items:center" }, h("span", { style: "flex:0 1 320px" }, thesisPicker(grThesis, (v) => { grThesis = v; render(); })),
        h("label", { class: "small", for: "grfast", style: "flex:0 1 auto" }, exclude, " Dejar fuera las pres rápidas"), h("span", { style: "flex:0 0 auto" }, suggestBtn)),
      h("p", { class: "small muted" }, (small ? `${pool.length} personas con pre y sin sesión → menos de 5: se puede armar un grupo más pequeño con todas. `
        : `${pool.length} personas con pre y sin sesión → ${k} grupo(s) de 5 y ${pool.length - 5 * k} en reserva. `) +
        "Criterios: postura sobre la tesis (a favor y en contra, ojalá 3–2), ningún claim sin desacuerdo, géneros mezclados y edades parecidas al total. " +
        "La posición política se muestra pero no se usa."),
    ];
    if (!draft || draft.thesis !== grThesis) return top.concat(pool.length < 2 ? h("p", { class: "muted" }, "Hacen falta al menos 2 personas disponibles.") : []);

    // Keep the draft in step with the data: drop people no longer available, add new ones to the reserve.
    const inDraft = new Set(draft.groups.flat().concat(draft.reserve));
    draft.groups = draft.groups.map((g) => g.filter((c) => byCode[c]));
    draft.reserve = draft.reserve.filter((c) => byCode[c]).concat(Object.keys(byCode).filter((c) => !inDraft.has(c)));
    const all = G.stats(Object.values(byCode));
    const move = (code, to) => {
      draft.groups = draft.groups.map((g) => g.filter((c) => c !== code));
      draft.reserve = draft.reserve.filter((c) => c !== code);
      if (to === "R") draft.reserve.push(code);
      else if (to === "N") draft.groups.push([code]);
      else draft.groups[Number(to)].push(code);
      draft.groups = draft.groups.filter((g) => g.length);
      render();
    };
    const memberRow = (code, where) => {
      const x = byCode[code], p = D.participants.find((q) => q.participant_code === code);
      const sel = h("select", { "aria-label": "Mover a", class: "mini" },
        draft.groups.map((_, i) => { const o = h("option", { value: String(i) }, `Grupo ${i + 1}`); if (where === i) o.selected = true; return o; }),
        (() => { const o = h("option", { value: "R" }, "Reserva"); if (where === "R") o.selected = true; return o; })(),
        h("option", { value: "N" }, "Nuevo grupo"));
      sel.addEventListener("change", () => move(code, sel.value));
      return h("tr", {}, h("td", {}, h("strong", {}, code), x.fast ? h("span", { class: "pill warn" }, "rápido") : null, contactLine(p)),
        h("td", {}, stanceCell(x.stance.T)),
        h("td", { class: "claims" }, claimIds.map((id) => stanceCell(x.stance[id]))),
        h("td", { class: "small" }, x.gender === "describe" ? genderTxt(code) : GENDER_SHORT[x.gender] || "—"),
        h("td", { class: "small" }, x.age == null ? "—" : String(x.age)),
        h("td", { class: "small" }, x.position), h("td", {}, sel));
    };
    const memberTable = (codes, where) => h("table", { class: "compact" },
      h("thead", {}, h("tr", {}, ["", "T", "Claims " + claimIds.join(" "), "Género", "Edad", "Posición", ""].map((t) => h("th", {}, t)))),
      h("tbody", {}, codes.map((c) => memberRow(c, where))));
    const cards = draft.groups.map((codes, i) => {
      const people = codes.map((c) => byCode[c]);
      const d = G.describe(people, claimIds);
      const ind = (bad, text) => h("p", { class: "ind" + (bad ? " bad" : "") }, text);
      return h("div", { class: "card" }, h("strong", {}, `Grupo ${i + 1}`), h("span", { class: "small muted" }, ` · ${codes.length} personas · penalización ${G.penalty(people, claimIds, all).toFixed(1)}`),
        codes.length !== 5 ? ind(codes.length > 5, codes.length > 5 ? "Más de 5: no caben en los asientos A–E." : `Tiene ${codes.length}, no 5.`) : null,
        ind(d.forT === 0 || d.againstT === 0, `Tesis: ${d.forT} a favor · ${d.againstT} en contra · ${d.neutralT} neutral`),
        ind(d.unanimous.length > 0, d.unanimous.length ? `Claims sin desacuerdo: ${d.unanimous.join(", ")}` : "Todos los claims con desacuerdo"),
        ind(false, "Género: " + Object.entries(d.genders).map(([g, n]) => `${GENDER_SHORT[g] || g} ${n}`).join(" · ")),
        ind(false, d.ageMin != null ? `Edad: ${d.ageMin}–${d.ageMax} · media ${Math.round(d.ageMean)} (total: ${Math.round(all.ageMean || 0)})` : "Edad: —"),
        h("div", { style: "overflow-x:auto" }, memberTable(codes, i)));
    });
    const valid = draft.groups.filter((g) => g.length >= 2 && g.length <= 5);
    const tooBig = draft.groups.some((g) => g.length > 5);
    const saveBtn = tooBig ? h("button", { disabled: true }, "Hay grupos de más de 5")
      : confirmButton(`Crear ${valid.length} sesión(es) con estos grupos`, () => createSessions(valid), "");
    return top.concat(
      h("div", { class: "groups" }, cards),
      h("div", { class: "card" }, h("strong", {}, `Reserva · ${draft.reserve.length}`),
        draft.reserve.length ? h("div", { style: "overflow-x:auto" }, memberTable(draft.reserve, "R")) : h("p", { class: "small muted" }, "Nadie en reserva.")),
      h("div", { class: "nav" }, h("span", { class: "small muted" }, "Al crear las sesiones, los asientos A–E se asignan al azar. Después ponles fecha en Sesiones."), saveBtn));
  }

  function createSessions(groups) {
    const thesis = draft.thesis;
    act(async () => {
      let n = nextNumber(D.sessions.map((s) => s.label), /^S(\d+)$/);
      for (const g of groups) {
        const [s] = await api("sessions", { method: "POST", prefer: "return=representation",
          body: { label: `S${String(n++).padStart(2, "0")}`, thesis_id: thesis } });
        const order = g.slice();
        for (let i = order.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
        for (let i = 0; i < order.length; i++) await patchParticipant(order[i], { session_id: s.id, seat: SEATS[i] });
      }
      draft = null;
      tab = "sessions";
    }, `${groups.length} sesión(es) creadas. Ponles fecha aquí y abre la post después de cada debate.`);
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
    const head = ["participant_code", "thesis_id", "session", "seat", "survey_version", "lang", "submitted_at", "duration_s", "fast", "step_seconds"]
      .concat(keys, seatCols, stmtIds.map((i) => `text_${i}`));
    return csv(head, list.map((r) => {
      const p = r.payload || {}, a = p.answers || {};
      const text = Object.fromEntries((p.statements || []).map((s) => [s.id, s.text]));
      const s = sessionOf(r.session_id);
      const seatOf = (x) => { const m = D.participants.find((q) => q.session_id === r.session_id && q.seat === x); return m ? m.participant_code : ""; };
      return [r.participant_code, p.thesis_id, s ? s.label : "", p.seat || "", p.survey_version, p.lang || "es", r.submitted_at, r.duration_s,
        r.duration_s != null && r.duration_s < FAST[survey] ? 1 : 0, (p.step_seconds || []).map((x) => x.seconds).join(";")]
        .concat(keys.map((k) => a[k]), seatCols.map((c) => seatOf(c[5])), stmtIds.map((i) => text[i]));
    }));
  }

  // Everything in one .zip: both surveys, participants and sessions as CSV, and the raw tables as JSON.
  // Access codes, e-mail addresses and names only go into respaldo.json (full backup), not into the CSV files.
  async function exportAll() {
    try { await load(); } catch (e) { note = h("div", { class: "notice err" }, "No se pudo leer: " + e.message); return render(); }
    // No e-mail addresses or names in the CSV files: only whether and when each e-mail was sent.
    const participants = csv(["participant_code", "thesis_id", "lang", "session", "seat", "has_email", "pre_email_sent_at", "first_login_at",
      "pre_submitted_at", "pre_duration_s", "post_email_sent_at", "post_submitted_at", "post_duration_s", "created_at"], D.participants.map((p) => {
      const s = sessionOf(p.session_id), pre = resp(p.participant_code, "pre"), post = resp(p.participant_code, "post");
      const ePre = lastEmail(p.participant_code, "pre"), ePost = lastEmail(p.participant_code, "post");
      return [p.participant_code, p.thesis_id, langOf(p), s ? s.label : "", p.seat, (contactOf(p.participant_code) || {}).email ? 1 : 0,
        ePre && ePre.sent_at, p.first_login_at, pre && pre.submitted_at, pre && pre.duration_s, ePost && ePost.sent_at,
        post && post.submitted_at, post && post.duration_s, p.created_at];
    }));
    const sessions = csv(["session", "thesis_id", "scheduled_at", "post_open", "seats", "created_at"], D.sessions.map((s) => [
      s.label, s.thesis_id, s.scheduled_at, s.post_open,
      D.participants.filter((p) => p.session_id === s.id && p.seat).sort((a, b) => a.seat.localeCompare(b.seat))
        .map((p) => `${p.seat}:${p.participant_code}`).join(" "), s.created_at]));
    const backup = JSON.stringify({ exported_at: new Date().toISOString(), participants: D.participants, sessions: D.sessions,
      responses: D.responses, drafts: D.drafts, ip_attempts: D.ips, contacts: D.contacts, email_log: D.emails, settings: D.settings }, null, 1);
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

  if (LOCAL_PREVIEW) render();
  else if (!C.supabaseUrl) {
    app.replaceChildren(h("h1", {}, "Panel del estudio"), h("div", { class: "notice" }, "Falta configurar Supabase en estudio/config.js."));
  } else if (session) refresh();
  else loginView();
})();
