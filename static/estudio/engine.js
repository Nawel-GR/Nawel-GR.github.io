// Survey engine shared by the pre- and post-session surveys: widgets, required-answer checks, step navigation
// (forward only: a page cannot be seen again once left), per-step times, saving progress (sessionStorage, so nothing
// stays on a shared tablet) and sending. renderAll draws every step on one page for the panel preview.
window.EstudioEngine = (function () {
  "use strict";

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat(Infinity)) if (c != null) el.append(c);
    return el;
  }
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const signed = (v) => (v > 0 ? "+" + v : v < 0 ? "−" + Math.abs(v) : "0");

  // ---------- widgets. A(): current answers; set(key, value): stores one; go(i): shows step i.
  function widgets(A, set, go) {
    function scale(key, values, shown, midValue, ariaLabel) {
      const wrap = h("div", { class: "scale", role: "radiogroup", "aria-label": ariaLabel, "data-key": key });
      values.forEach((v, i) => {
        const input = h("input", { type: "radio", name: key, value: String(v), "aria-label": String(shown[i] || v) });
        if (A()[key] === v) input.checked = true;
        input.addEventListener("change", () => { set(key, v); wrap.classList.remove("missing"); });
        wrap.append(h("label", { class: v === midValue ? "mid" : null }, input, h("span", { class: "box" }, shown[i])));
      });
      return wrap;
    }
    function anchors(labels) {
      return h("div", { class: "anchors n" + labels.length }, labels.map((l) => h("span", {}, l)));
    }
    // Scale and its end labels in one block as wide as the boxes. na: optional { value, label } answer below it
    // ("Prefiero no decir", "No sé", ...), which counts as an answer.
    function scaleBlock(key, values, shown, midValue, ariaLabel, labels, size, na) {
      const sc = scale(key, values, shown, midValue, ariaLabel);
      const block = h("div", { class: "scale-wrap " + (size || "") }, sc, anchors(labels));
      if (!na) return block;
      const input = h("input", { type: "radio", name: key, value: String(na.value) });
      if (A()[key] === na.value) input.checked = true;
      input.addEventListener("change", () => { set(key, na.value); sc.classList.remove("missing"); });
      return [block, h("label", { class: "choice extra" }, input, h("span", {}, na.label))];
    }
    function choices(key, options, extra) {
      const wrap = h("div", { role: "radiogroup", "data-key": key });
      for (const [v, label, hint] of options) {
        const input = h("input", { type: "radio", name: key, value: String(v) });
        if (A()[key] === v) input.checked = true;
        input.addEventListener("change", () => { set(key, v); wrap.classList.remove("missing"); });
        wrap.append(h("label", { class: "choice" }, input, h("span", {}, label, hint ? h("span", { class: "hint" }, hint) : null)));
        if (extra && extra.after === v) wrap.append(extra.el);
      }
      return wrap;
    }
    function textField(key, label, type, attrs) {
      const input = h("input", Object.assign({ type: type || "text", id: key, "data-key": key, autocomplete: "off",
        inputmode: type === "number" ? "numeric" : null }, attrs || {}));
      if (A()[key] != null) input.value = A()[key];
      input.addEventListener("input", () => {
        input.classList.remove("missing");
        const v = input.value.trim();
        set(key, v === "" ? null : type === "number" ? Number(v) : v);
      });
      return h("div", { class: "field" }, h("label", { for: key }, label), input);
    }
    function textArea(key, label, note) {
      const area = h("textarea", { id: key, rows: 4, "data-key": key, maxlength: 2000 });
      if (A()[key] != null) area.value = A()[key];
      area.addEventListener("input", () => { area.classList.remove("missing"); set(key, area.value.trim() || null); });
      return h("div", { class: "field" }, h("label", { for: key }, label, note ? h("span", { class: "muted" }, " " + note) : null), area);
    }
    // Ranking of the n closest options: click to give the next place, click again to take it out (the rest move up).
    // Stored as <key>_1 .. <key>_n; na: { value, label } answers instead of ranking (stored in <key>_1).
    // options: [value, label, hint]
    function ranking(key, options, n, na) {
      const places = Array.from({ length: n }, (_, i) => `${key}_${i + 1}`);
      const chosen = () => places.map((k) => A()[k]).filter((v) => v != null && v !== na.value);
      const store = (list) => places.forEach((k, i) => set(k, list[i] == null ? null : list[i]));
      const wrap = h("div", { class: "ranking", role: "group", "data-key": key });
      const rows = options.map(([v, label, hint]) => {
        const place = h("span", { class: "place" });
        const row = h("button", { type: "button", class: "choice rank", "data-value": v, onclick: () => {
          const list = chosen();
          if (list.includes(v)) store(list.filter((x) => x !== v));
          else if (list.length < n) store(list.concat(v));
          update();
        } }, place, h("span", {}, label, hint ? h("span", { class: "hint" }, hint) : null));
        return { v, row, place };
      });
      const naInput = h("input", { type: "checkbox" });
      naInput.addEventListener("change", () => { store(naInput.checked ? [na.value] : []); update(); });
      function update() {
        const list = chosen();
        naInput.checked = A()[places[0]] === na.value;
        wrap.classList.remove("missing");
        for (const { v, row, place } of rows) {
          const i = list.indexOf(v);
          place.textContent = i >= 0 ? String(i + 1) : "";
          row.classList.toggle("on", i >= 0);
          row.setAttribute("aria-pressed", String(i >= 0));
          row.disabled = i < 0 && list.length >= n;
        }
      }
      wrap.append(...rows.map((r) => r.row), h("label", { class: "choice extra" }, naInput, h("span", {}, na.label)));
      update();
      return wrap;
    }
    return { h, A, set, go, scale, scaleBlock, anchors, choices, ranking, textField, textArea, range, signed };
  }

  // Question number or code, as in the paper version ("8", "4b").
  const qn = (n) => h("span", { class: "qn" }, String(n));
  // Headings of a page: the part ("Parte 1. …") and, if any, its section ("1b. …").
  const heads = (step) => [h("h2", {}, step.title), step.sub ? h("h3", {}, step.sub) : null];

  // Notice of the first page: take your time, no going back.
  const noBackNotice = (ui) => h("div", { class: "notice no-back" }, h("strong", {}, ui.noBack[0]), " ", ui.noBack[1],
    ui.savesNote ? [" ", ui.savesNote] : null);

  // opts: { app, title, ui (texts), lang, banner(isIntro), steps, answerKeys, storeKey, intro (first step, with its own
  //         start button), onSubmit(payload) -> Promise, onDone(), onExpired(),
  //         initial (state saved on the server, resumed if newer than this tab's), onSave(state) -> Promise (called at
  //         every step change, i.e. every "Siguiente"; a failure is shown and retried at the next step) }
  // A step: { id, title, sub?, keys(): required answer keys, check?(answers): { missing: [], message }, body(ctx) }
  function createSurvey(opts) {
    const app = opts.app, ui = opts.ui;
    const store = window.sessionStorage;
    let st = { answers: {}, step: 0, startedAt: new Date().toISOString(), stepSeconds: {} };
    try { Object.assign(st, JSON.parse(store.getItem(opts.storeKey)) || {}); } catch (e) { /* nothing saved */ }
    // The server copy wins when it is newer (the person left and came back, maybe on another device).
    if (opts.initial && opts.initial.answers && (opts.initial.savedAt || 0) >= (st.savedAt || 0)) st = Object.assign(st, opts.initial);
    st.lang = opts.lang;  // a survey already started is resumed in this language
    let enteredAt = Date.now();
    const A = () => st.answers;
    const save = () => { st.savedAt = Date.now(); try { store.setItem(opts.storeKey, JSON.stringify(st)); } catch (e) { /* ignore */ } };
    let saveError = false;
    // Server copy, at every step change. Not awaited: the next page shows at once; a failure shows a notice.
    function saveRemote() {
      if (!opts.onSave) return;
      const snapshot = JSON.parse(JSON.stringify(st));
      opts.onSave(snapshot).then(() => { if (saveError) { saveError = false; showSaveStatus(); } }, (e) => {
        if (/invalid_session/.test(e.message)) return opts.onExpired();
        if (/already_submitted/.test(e.message)) { clear(); return opts.onDone("already"); }
        saveError = true; showSaveStatus();
      });
    }
    function showSaveStatus() {
      const el = document.getElementById("save-status");
      if (el) el.replaceChildren(saveError ? h("div", { class: "notice err" }, ui.saveFailed) : null);
    }
    const set = (k, v) => { st.answers[k] = v; save(); };
    const clear = () => { try { store.removeItem(opts.storeKey); } catch (e) { /* ignore */ } };

    // ---------- steps (a final "send" step is added here)
    const steps = [opts.intro].concat(opts.steps, [{ id: "send", title: ui.sendTitle, final: true }]);

    function missingIn(step) {
      if (step.final) return { missing: [] };
      if (step === opts.intro) return { missing: opts.intro.ready && !opts.intro.ready(A()) ? ["_intro"] : [] };
      const a = A();
      const missing = (step.keys ? step.keys() : []).filter((k) => a[k] == null || a[k] === "");
      const extra = step.check ? step.check(a) : null;
      if (extra) missing.push(...extra.missing);
      return { missing: [...new Set(missing)], message: extra && extra.missing.length ? extra.message : null };
    }
    const firstIncomplete = () => steps.findIndex((s) => missingIn(s).missing.length > 0);

    function next() {
      const { missing, message } = missingIn(steps[st.step]);
      if (!missing.length) return go(st.step + 1);
      app.querySelectorAll(".missing").forEach((e) => e.classList.remove("missing"));
      const els = missing.map((k) => app.querySelector(`[data-key="${k}"]`)).filter(Boolean);
      els.forEach((e) => e.classList.add("missing"));
      document.getElementById("step-warning").replaceChildren(h("div", { class: "notice err" },
        ui.missing + (message ? " " + message : "")));
      if (els[0]) els[0].scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function go(i) {
      const k = String(st.step);
      st.stepSeconds[k] = (st.stepSeconds[k] || 0) + Math.round((Date.now() - enteredAt) / 1000);
      enteredAt = Date.now();
      st.step = Math.max(0, Math.min(steps.length - 1, i));
      save();
      saveRemote();
      render();
      window.scrollTo(0, 0);
    }

    const ctx = widgets(A, set, go);

    function finalBody() {
      const first = firstIncomplete();
      const send = h("button", { disabled: first >= 0, onclick: () => submit(send) }, ui.send);
      return [
        first >= 0
          ? h("div", { class: "notice err" }, ui.incomplete, " ",
              h("button", { class: "link", onclick: () => go(first) }, ui.goPending))
          : h("div", { class: "notice ok" }, ui.allDone),
        h("p", {}, ui.sendFinal),
        h("div", { id: "send-error" }),
        h("div", { class: "nav" }, h("span"), send),
      ];
    }

    function render() {
      const step = steps[st.step];
      const pct = Math.round((st.step / (steps.length - 1)) * 100);
      const isIntro = step === opts.intro;
      const body = step.final ? finalBody() : step.body(ctx);
      const nav = step.final || isIntro ? [] : [h("div", { id: "step-warning" }), h("div", { class: "nav" },
        h("span", { class: "small muted" }, ui.noBackShort),
        h("button", { onclick: next }, ui.next))];
      app.replaceChildren(
        opts.banner ? opts.banner(isIntro) : null,
        h("h1", {}, opts.title),
        h("div", { class: "progress", role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 },
          h("div", { style: `width:${pct}%` })),
        h("p", { class: "muted small" }, ui.step(st.step + 1, steps.length)),
        h("div", { id: "save-status" }, saveError ? h("div", { class: "notice err" }, ui.saveFailed) : null),
        ...heads(step).filter(Boolean),
        ...[body].flat(Infinity).filter(Boolean),
        ...nav,
      );
    }

    async function submit(btn) {
      const first = firstIncomplete();
      if (first >= 0) return go(first);
      btn.disabled = true;
      btn.textContent = ui.sending;
      const k = String(st.step);
      st.stepSeconds[k] = (st.stepSeconds[k] || 0) + Math.round((Date.now() - enteredAt) / 1000);
      enteredAt = Date.now();
      const now = new Date();
      const answers = {};
      for (const key of opts.answerKeys) answers[key] = A()[key] ?? null;
      const payload = {
        lang: opts.lang,
        answers,
        started_at: st.startedAt,
        submitted_at_client: now.toISOString(),
        duration_s: Math.round((now - new Date(st.startedAt)) / 1000),
        step_seconds: steps.map((s, i) => ({ id: s.id, step: s.sub || s.title, seconds: st.stepSeconds[String(i)] || 0 })),
      };
      try {
        await opts.onSubmit(payload);
        clear();
        opts.onDone();
      } catch (e) {
        if (/already_submitted/.test(e.message)) { clear(); return opts.onDone("already"); }
        if (/invalid_session/.test(e.message)) { save(); return opts.onExpired(); }  // sign in again; the answers are kept
        btn.disabled = false;
        btn.textContent = ui.send;
        document.getElementById("send-error").replaceChildren(h("div", { class: "notice err" }, ui.sendFailed));
      }
    }

    render();
    return { clear, go };
  }

  // Every step one below the other, as the participant sees them. Answers stay in memory; nothing is saved or sent.
  function renderAll(opts) {
    const ui = opts.ui, answers = {};
    const ctx = widgets(() => answers, (k, v) => { answers[k] = v; }, () => {});
    const final = { title: ui.sendTitle, body: () => [h("div", { class: "notice ok" }, ui.allDone), h("p", {}, ui.sendFinal),
      h("div", { class: "nav" }, h("span"), h("button", { disabled: true }, ui.send))] };
    const steps = [opts.intro].concat(opts.steps, [final]);
    return h("div", { class: "preview-survey", lang: opts.lang }, h("h1", {}, opts.title), steps.map((s, i) => h("section", {},
      h("p", { class: "muted small" }, ui.step(i + 1, steps.length)), heads(s),
      [s.body(ctx)].flat(Infinity).filter(Boolean),
      i > 0 && s !== final ? h("div", { class: "nav" }, h("span", { class: "small muted" }, ui.noBackShort),
        h("button", { disabled: true }, ui.next)) : null)));
  }

  return { h, range, signed, qn, noBackNotice, createSurvey, renderAll };
})();
