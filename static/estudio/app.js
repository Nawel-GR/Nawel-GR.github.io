// Study page (nawel.cl/estudio): access code + CAPTCHA -> "Tus encuestas" (pre / post) -> survey -> sign out.
// The session token lives in sessionStorage only, and signing out clears everything (shared tablets).
(function () {
  "use strict";
  const C = window.ESTUDIO_CONFIG || {};
  const S = window.ESTUDIO;
  const E = window.EstudioEngine;
  const h = E.h;
  const params = new URLSearchParams(location.search);
  const demo = !C.supabaseUrl || params.get("demo") === "1";
  const app = document.getElementById("app");
  const TKEY = "estudio-token";
  let token = sessionStorage.getItem(TKEY);
  let logoutTimer = null;

  // ---------- backend
  const api = demo ? demoBackend() : realBackend();

  function realBackend() {
    async function rpc(fn, body) {
      const r = await fetch(`${C.supabaseUrl}/rest/v1/rpc/${fn}`, {
        method: "POST", headers: { apikey: C.supabaseKey, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json().catch(() => null);
      if (!r.ok) throw new Error((data && data.message) || `HTTP ${r.status}`);
      return data;
    }
    return {
      async login(code, captcha) {
        const r = await fetch(`${C.supabaseUrl}/functions/v1/estudio-login`, {
          method: "POST", headers: { apikey: C.supabaseKey, "Content-Type": "application/json" },
          body: JSON.stringify({ code, turnstile: captcha }) });
        const data = await r.json().catch(() => null);
        if (!data) throw new Error("server");
        return data;
      },
      status: () => rpc("get_status", { p_token: token }),
      submit: (survey, payload) => rpc("submit_survey", { p_token: token, p_survey: survey, p_payload: payload }),
      logout: () => rpc("logout", { p_token: token }).catch(() => null),
    };
  }

  // Demo: same rules as the database (5 failed attempts lock for 1 hour), kept in sessionStorage.
  function demoBackend() {
    const KEY = "estudio-demo-db";
    const thesis = S.theses[params.get("tesis")] ? params.get("tesis") : "ibu";
    const fresh = () => ({
      people: {
        AAAA: { secret: "AAAAAA", pre: "open", post: "closed", seat: null, seats: [], fails: 0, lockedUntil: 0 },
        BBBB: { secret: "BBBBBB", pre: "done", post: "open", seat: "B", seats: ["A", "B", "C", "D", "E"], fails: 0, lockedUntil: 0 },
      },
      ip: { fails: 0, lockedUntil: 0 }, tokens: {}, sent: [],
    });
    let db;
    try { db = JSON.parse(sessionStorage.getItem(KEY)) || fresh(); } catch (e) { db = fresh(); }
    if (params.get("reset") === "1") db = fresh();
    const save = () => sessionStorage.setItem(KEY, JSON.stringify(db));
    save();
    const HOUR = 3600 * 1000;
    const lockedReply = (until) => ({ ok: false, error: "locked", until: new Date(until).toISOString() });
    return {
      async login(code) {
        const c = code.toUpperCase().replace(/[^A-Z0-9]/g, ""), pub = c.slice(0, 4), p = db.people[pub];
        const now = Date.now();
        if (db.ip.lockedUntil > now) return lockedReply(db.ip.lockedUntil);
        if (!p) {
          db.ip.fails += 1;
          if (db.ip.fails >= 5) db.ip.lockedUntil = now + HOUR;
          save();
          return db.ip.lockedUntil > now ? lockedReply(db.ip.lockedUntil) : { ok: false, error: "bad_code" };
        }
        if (p.lockedUntil > now) return lockedReply(p.lockedUntil);
        if (c.slice(4) !== p.secret || c.length !== 10) {
          p.fails += 1;
          if (p.fails >= 5) p.lockedUntil = now + HOUR;
          save();
          return p.lockedUntil > now ? lockedReply(p.lockedUntil) : { ok: false, error: "bad_code" };
        }
        p.fails = 0;
        const t = "demo" + Math.random().toString(36).slice(2);
        db.tokens[t] = pub;
        save();
        return { ok: true, token: t };
      },
      async status() {
        const p = db.people[db.tokens[token]];
        return p ? { thesis_id: thesis, lang: "es", pre: p.pre, post: p.post, seat: p.seat, seats: p.seats } : null;
      },
      async submit(survey, payload) {
        const p = db.people[db.tokens[token]];
        if (!p) throw new Error("invalid_session");
        if (p[survey] === "done") throw new Error("already_submitted");
        p[survey] = "done";
        db.sent.push({ survey, payload });
        save();
        console.log("[estudio demo] payload", survey, payload);
        return { ok: true };
      },
      async logout() { delete db.tokens[token]; save(); },
    };
  }

  // ---------- helpers
  const topbar = (withExit) => h("div", { class: "topbar" },
    h("span", { class: "muted small" }, S.text.study + (demo ? " · DEMO: no se envía nada" : "")),
    withExit ? h("button", { class: "link small", onclick: () => logout() }, "Salir") : null);
  const timeOf = (iso) => new Date(iso).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });

  async function logout(note) {
    clearTimeout(logoutTimer);
    if (token) await api.logout();
    token = null;
    for (const k of Object.keys(sessionStorage)) if (k.startsWith("estudio-") && k !== "estudio-demo-db") sessionStorage.removeItem(k);
    loginScreen(note);
  }

  // ---------- CAPTCHA (Cloudflare Turnstile)
  let captchaToken = null, widgetId = null;
  const useCaptcha = !demo && !!C.turnstileSiteKey;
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

  // ---------- screens
  function loginScreen(note) {
    const input = h("input", { type: "text", id: "code", placeholder: "XXXX-XXXXXX", maxlength: 16, autocomplete: "off",
      autocapitalize: "characters", spellcheck: "false", "aria-describedby": "code-help" });
    const capt = h("div", { class: "captcha" });
    const btn = h("button", { type: "submit" }, "Entrar");
    const msg = h("div", {}, note ? h("div", { class: "notice" }, note) : null);
    const form = h("form", { class: "card login" },
      h("div", { class: "field" }, h("label", { for: "code" }, "Código de acceso"), input,
        h("p", { class: "small muted", id: "code-help" }, "Es el código que te enviamos por correo. Puedes escribirlo con o sin guion.")),
      capt, msg, h("div", { class: "nav" }, h("span"), btn));
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const code = input.value.trim();
      if (!code) return input.focus();
      if (useCaptcha && !captchaToken) {
        return msg.replaceChildren(h("div", { class: "notice" }, "Espera un momento a que termine la verificación de seguridad."));
      }
      btn.disabled = true;
      let res;
      try { res = await api.login(code, captchaToken); }
      catch (e) { res = { ok: false, error: "network" }; }
      btn.disabled = false;
      if (res.ok) {
        token = res.token;
        sessionStorage.setItem(TKEY, token);
        return home();
      }
      if (useCaptcha && window.turnstile && widgetId != null) { captchaToken = null; window.turnstile.reset(widgetId); }
      const text = {
        bad_code: "Código incorrecto. Revisa que lo escribiste igual que en el correo.",
        locked: "Por seguridad, el ingreso quedó bloqueado por demasiados intentos" +
          (res.until ? ` hasta las ${timeOf(res.until)}` : "") +
          ". Si necesitas entrar antes, escríbenos al correo desde el que recibiste tu código.",
        captcha: "No pudimos completar la verificación de seguridad. Inténtalo de nuevo.",
      }[res.error] || "No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.";
      msg.replaceChildren(h("div", { class: "notice err" }, text));
    });
    app.replaceChildren(topbar(false), h("h1", {}, "Encuestas del estudio"),
      h("p", {}, "Ingresa tu código personal para responder tus encuestas."), form);
    mountCaptcha(capt);
    input.focus();
  }

  async function home() {
    clearTimeout(logoutTimer);
    app.replaceChildren(topbar(true), h("p", { class: "muted" }, "Cargando…"));
    let st;
    try { st = await api.status(); }
    catch (e) {
      return app.replaceChildren(topbar(true),
        h("div", { class: "notice err" }, "No pudimos cargar tus encuestas. Revisa tu conexión y recarga la página."));
    }
    if (!st) return logout("Tu sesión expiró. Vuelve a ingresar con tu código.");
    if (!S.theses[st.thesis_id]) {
      return app.replaceChildren(topbar(true), h("div", { class: "notice err" }, "Hay un problema con tu inscripción. Escríbenos para revisarlo."));
    }
    const card = (title, state, onOpen, closedText) => h("div", { class: "card survey-card" },
      h("div", {}, h("strong", {}, title), h("p", { class: "small muted" },
        state === "done" ? "Enviada. ¡Gracias!" : state === "open" ? "Disponible" : closedText)),
      state === "open" ? h("button", { onclick: onOpen }, "Responder")
        : state === "done" ? h("span", { class: "pill ok" }, "Enviada") : h("span", { class: "pill" }, "Aún no"));
    app.replaceChildren(topbar(true), h("h1", {}, "Tus encuestas"),
      card(S.text.title, st.pre, () => run("pre", st), ""),
      card(S.post.title, st.post, () => run("post", st), "Se habilita al terminar el debate."),
      h("div", { class: "nav" }, h("span"), h("button", { class: "secondary", onclick: () => logout() }, "Salir")));
  }

  function run(kind, st) {
    const def = kind === "pre" ? window.EstudioPre(st.thesis_id) : window.EstudioPost(st.thesis_id, st.seat, st.seats || []);
    E.createSurvey({
      app, title: def.title, banner: () => topbar(true), intro: def.intro, steps: def.steps,
      answerKeys: def.answerKeys, storeKey: `estudio-${kind}`,
      onSubmit: (payload) => api.submit(kind, Object.assign({ survey_version: def.version, thesis_id: st.thesis_id,
        statements: def.statements }, def.extra || {}, payload)),
      onDone: (already) => thanks(already ? "Esta encuesta ya había sido enviada." : def.thanks),
    });
  }

  // After sending, the session closes by itself after 20 s (shared tablet).
  function thanks(text) {
    let left = 20;
    const count = h("span", {}, String(left));
    app.replaceChildren(topbar(true), h("div", { class: "notice ok" }, h("strong", {}, text)),
      h("p", { class: "small muted" }, "Por seguridad, la sesión se cerrará sola en ", count, " segundos."),
      h("div", { class: "nav" }, h("button", { class: "secondary", onclick: () => home() }, "Ver mis encuestas"),
        h("button", { onclick: () => logout() }, "Salir")));
    const tick = () => {
      left -= 1;
      count.textContent = String(left);
      if (left <= 0) logout();
      else logoutTimer = setTimeout(tick, 1000);
    };
    logoutTimer = setTimeout(tick, 1000);
  }

  if (token) home(); else loginScreen();
})();
