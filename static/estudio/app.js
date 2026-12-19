// Study page (nawel.cl/estudio): access code + CAPTCHA -> "Tus encuestas" (pre / post) -> survey -> sign out.
// The session token lives in sessionStorage only, and signing out clears this tab (shared tablets). Unsent answers are
// also saved on the server at every "Siguiente" (drafts, phase3.sql), so a person who leaves continues later with the code.
// Language: what the person picks, else ?lang= in the link, else the one set in the panel, else Spanish. It can be
// changed until a survey is started; a started survey is always resumed in its own language.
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

  // ---------- language
  const LKEY = "estudio-lang";
  const known = (l) => (S.LANGS[l] ? l : null);
  const linkLang = () => known(sessionStorage.getItem(LKEY)) || known(params.get("lang"));
  let lang, L, ui;
  function useLang(l) {
    lang = known(l) || "es";
    L = S.in(lang);
    ui = L.ui;
    document.documentElement.lang = lang;
    document.title = ui.pageTitle;
  }
  useLang(linkLang());
  function langPicker(onPick) {
    return h("span", { class: "langs", role: "group", "aria-label": ui.language }, Object.entries(S.LANGS).map(([id, name]) =>
      h("button", { type: "button", lang: id, class: id === lang ? "on" : null, "aria-pressed": String(id === lang), onclick: () => {
        if (id === lang) return;
        sessionStorage.setItem(LKEY, id);
        useLang(id);
        onPick();
      } }, name)));
  }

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
      saveDraft: (survey, version, state) => rpc("save_draft", { p_token: token, p_survey: survey, p_version: version, p_state: state }),
      getDraft: (survey) => rpc("get_draft", { p_token: token, p_survey: survey }),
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
        if (p.drafts) delete p.drafts[survey];
        db.sent.push({ survey, payload });
        save();
        console.log("[estudio demo] payload", survey, payload);
        return { ok: true };
      },
      async saveDraft(survey, version, state) {
        const p = db.people[db.tokens[token]];
        if (!p) throw new Error("invalid_session");
        if (p[survey] === "done") throw new Error("already_submitted");
        if (params.get("failsave") === "1") throw new Error("network");  // to test the "not saved" notice
        p.drafts = p.drafts || {};
        p.drafts[survey] = { version, state, updated_at: new Date().toISOString() };
        save();
        return { ok: true };
      },
      async getDraft(survey) {
        const p = db.people[db.tokens[token]];
        if (!p) throw new Error("invalid_session");
        return (p.drafts && p.drafts[survey]) || null;
      },
      async logout() { delete db.tokens[token]; save(); },
    };
  }

  // ---------- helpers
  // onLang: shows the language buttons and is called after a change.
  const topbar = (withExit, onLang) => h("div", { class: "topbar" },
    h("span", { class: "muted small" }, L.text.study + (demo ? " · " + ui.demo : "")),
    h("span", { class: "topbar-right" }, onLang ? langPicker(onLang) : null,
      withExit ? h("button", { class: "link small", onclick: () => logout() }, ui.exit) : null));
  const timeOf = (iso) => new Date(iso).toLocaleTimeString(ui.locale, { hour: "2-digit", minute: "2-digit" });

  // Drafts: answers not sent yet. They belong to the first 4 characters of the code that started them.
  const OKEY = "estudio-owner";
  const isDraft = (k) => /^estudio-(pre|post)-/.test(k);
  const hasDraft = () => Object.keys(sessionStorage).some(isDraft);
  // Signing out clears everything. An expired session keeps the drafts for the same person to sign in again;
  // signing in with another code deletes them.
  async function logout(note, keepDrafts) {
    clearTimeout(logoutTimer);
    if (token) await api.logout();
    token = null;
    for (const k of Object.keys(sessionStorage)) {
      if (!k.startsWith("estudio-") || k === "estudio-demo-db" || (keepDrafts && (isDraft(k) || k === OKEY))) continue;
      sessionStorage.removeItem(k);
    }
    useLang(linkLang());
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
        sitekey: C.turnstileSiteKey, language: lang,
        callback: (t) => { captchaToken = t; },
        "expired-callback": () => { captchaToken = null; },
        "error-callback": () => { captchaToken = null; },
      });
    } catch (e) {
      el.replaceChildren(h("div", { class: "notice err" }, ui.captchaLoad));
    }
  }

  // ---------- screens
  function loginScreen(note, typed) {
    const input = h("input", { type: "text", id: "code", placeholder: "XXXX-XXXXXX", maxlength: 16, autocomplete: "off",
      autocapitalize: "characters", spellcheck: "false", "aria-describedby": "code-help", value: typed || null });
    const capt = h("div", { class: "captcha" });
    const btn = h("button", { type: "submit" }, ui.enter);
    const msg = h("div", {}, note ? h("div", { class: "notice" }, note) : null);
    const form = h("form", { class: "card login" },
      h("div", { class: "field" }, h("label", { for: "code" }, ui.code), input,
        h("p", { class: "small muted", id: "code-help" }, ui.codeHelp)),
      capt, msg, h("div", { class: "nav" }, h("span"), btn));
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const code = input.value.trim();
      if (!code) return input.focus();
      if (useCaptcha && !captchaToken) {
        return msg.replaceChildren(h("div", { class: "notice" }, ui.captchaWait));
      }
      btn.disabled = true;
      let res;
      try { res = await api.login(code, captchaToken); }
      catch (e) { res = { ok: false, error: "network" }; }
      btn.disabled = false;
      if (res.ok) {
        token = res.token;
        const owner = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
        if (sessionStorage.getItem(OKEY) !== owner) Object.keys(sessionStorage).filter(isDraft).forEach((k) => sessionStorage.removeItem(k));
        sessionStorage.setItem(OKEY, owner);
        sessionStorage.setItem(TKEY, token);
        return home();
      }
      if (useCaptcha && window.turnstile && widgetId != null) { captchaToken = null; window.turnstile.reset(widgetId); }
      const text = {
        bad_code: ui.badCode,
        locked: ui.locked(res.until ? timeOf(res.until) : null),
        captcha: ui.captchaFailed,
      }[res.error] || ui.noConnection;
      msg.replaceChildren(h("div", { class: "notice err" }, text));
    });
    app.replaceChildren(topbar(false, () => loginScreen(null, input.value)), h("h1", {}, ui.pageTitle),
      h("p", {}, ui.loginIntro), form);
    mountCaptcha(capt);
    input.focus();
  }

  const expired = () => logout(hasDraft() ? ui.expiredKept : ui.expired, true);

  async function home() {
    clearTimeout(logoutTimer);
    app.replaceChildren(topbar(true), h("p", { class: "muted" }, ui.loading));
    let st;
    try { st = await api.status(); }
    catch (e) {
      return app.replaceChildren(topbar(true),
        h("div", { class: "notice err" }, ui.homeFailed));
    }
    if (!st) return expired();
    useLang(linkLang() || st.lang);
    if (!S.theses[st.thesis_id]) {
      return app.replaceChildren(topbar(true), h("div", { class: "notice err" }, ui.badThesis));
    }
    // A survey started and not sent (draft on the server) can be continued where it was left.
    const drafts = {};
    await Promise.all(["pre", "post"].filter((k) => st[k] === "open").map((k) =>
      api.getDraft(k).then((d) => { if (usable(d)) drafts[k] = d; }, () => null)));
    const card = (title, state, onOpen, closedText, started) => h("div", { class: "card survey-card" },
      h("div", {}, h("strong", {}, title), h("p", { class: "small muted" },
        state === "done" ? ui.doneText : state === "open" ? (started ? ui.inProgress : ui.available) : closedText)),
      state === "open" ? h("button", { onclick: onOpen }, started ? ui.continueSurvey : ui.answer)
        : state === "done" ? h("span", { class: "pill ok" }, ui.done) : h("span", { class: "pill" }, ui.notYet));
    app.replaceChildren(topbar(true, () => home()), h("h1", {}, ui.homeTitle),
      card(L.text.title, st.pre, () => run("pre", st, drafts.pre), "", !!drafts.pre),
      card(L.post.title, st.post, () => run("post", st, drafts.post), ui.postClosed, !!drafts.post),
      h("div", { class: "nav" }, h("span"), h("button", { class: "secondary", onclick: () => logout() }, ui.exit)));
  }

  // A server draft is resumed only if it was saved with the current version of the texts (same VERSION_DATE).
  const usable = (d) => !!(d && d.state && d.state.answers && String(d.version || "").endsWith(S.VERSION_DATE));

  function run(kind, st, remote) {
    const storeKey = `estudio-${kind}-${S.VERSION_DATE}`;  // a draft of an older version (other scale) is never resumed
    let draft = null;
    try { draft = JSON.parse(sessionStorage.getItem(storeKey)); } catch (e) { /* none */ }
    const initial = usable(remote) ? remote.state : null;
    if (initial && (!draft || (initial.savedAt || 0) >= (draft.savedAt || 0))) draft = initial;
    if (draft && draft.step > 0 && known(draft.lang)) useLang(draft.lang);
    const def = kind === "pre" ? window.EstudioPre(st.thesis_id, lang) : window.EstudioPost(st.thesis_id, st.seat, st.seats || [], lang);
    E.createSurvey({
      app, title: def.title, ui, lang, banner: (isIntro) => topbar(true, isIntro ? () => run(kind, st) : null), intro: def.intro, steps: def.steps,
      answerKeys: def.answerKeys, storeKey, initial,
      onSave: (state) => api.saveDraft(kind, def.version, state),
      onSubmit: (payload) => api.submit(kind, Object.assign({ survey_version: def.version, thesis_id: st.thesis_id,
        statements: def.statements }, def.extra || {}, payload)),
      onExpired: expired,
      onDone: (already) => thanks(already ? ui.already : def.thanks),
    });
  }

  // After sending, the session closes by itself after 20 s (shared tablet).
  function thanks(text) {
    let left = 20;
    const count = h("span", {}, String(left));
    app.replaceChildren(topbar(true), h("div", { class: "notice ok" }, h("strong", {}, text)),
      h("p", { class: "small muted" }, ui.autoExit[0], count, ui.autoExit[1]),
      h("div", { class: "nav" }, h("button", { class: "secondary", onclick: () => home() }, ui.seeSurveys),
        h("button", { onclick: () => logout() }, ui.exit)));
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
