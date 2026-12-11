// Survey engine shared by the pre- and post-session surveys: widgets, required-answer checks, step navigation,
// per-step times, saving progress (sessionStorage, so nothing stays on a shared tablet) and sending.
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

  // opts: { app, title, banner, steps, answerKeys, storeKey, intro (first step, with its own start button),
  //         onSubmit(payload) -> Promise, onDone(), sendNote }
  // A step: { title, keys(): required answer keys, check?(answers): { missing: [], message }, body(ctx) }
  function createSurvey(opts) {
    const app = opts.app;
    const store = window.sessionStorage;
    let st = { answers: {}, step: 0, startedAt: new Date().toISOString(), stepSeconds: {} };
    try { Object.assign(st, JSON.parse(store.getItem(opts.storeKey)) || {}); } catch (e) { /* nothing saved */ }
    let enteredAt = Date.now();
    const A = () => st.answers;
    const save = () => { try { store.setItem(opts.storeKey, JSON.stringify(st)); } catch (e) { /* ignore */ } };
    const set = (k, v) => { st.answers[k] = v; save(); };
    const clear = () => { try { store.removeItem(opts.storeKey); } catch (e) { /* ignore */ } };

    // ---------- widgets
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
      for (const [v, label] of options) {
        const input = h("input", { type: "radio", name: key, value: String(v) });
        if (A()[key] === v) input.checked = true;
        input.addEventListener("change", () => { set(key, v); wrap.classList.remove("missing"); });
        wrap.append(h("label", { class: "choice" }, input, h("span", {}, label)));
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

    // ---------- steps (a final "send" step is added here)
    const steps = [opts.intro].concat(opts.steps, [{ title: "Enviar", final: true }]);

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
        "Responde todas las preguntas para continuar. Las que faltan están marcadas." + (message ? " " + message : "")));
      if (els[0]) els[0].scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function go(i) {
      const k = String(st.step);
      st.stepSeconds[k] = (st.stepSeconds[k] || 0) + Math.round((Date.now() - enteredAt) / 1000);
      enteredAt = Date.now();
      st.step = Math.max(0, Math.min(steps.length - 1, i));
      save();
      render();
      window.scrollTo(0, 0);
    }

    const ctx = { h, A, set, go, scale, scaleBlock, anchors, choices, textField, textArea, range, signed };

    function finalBody() {
      const first = firstIncomplete();
      const send = h("button", { disabled: first >= 0, onclick: () => submit(send) }, "Enviar respuestas");
      return [
        first >= 0
          ? h("div", { class: "notice err" }, "Falta responder algunas preguntas. ",
              h("button", { class: "link", onclick: () => go(first) }, "Ir a la primera pendiente"))
          : h("div", { class: "notice ok" }, "Respondiste todas las preguntas."),
        h("p", {}, "Una vez enviadas, las respuestas no se pueden cambiar."),
        h("div", { id: "send-error" }),
        h("div", { class: "nav" }, h("button", { class: "secondary", onclick: () => go(st.step - 1) }, "Atrás"), send),
      ];
    }

    function render() {
      const step = steps[st.step];
      const pct = Math.round((st.step / (steps.length - 1)) * 100);
      const isIntro = step === opts.intro;
      const body = step.final ? finalBody() : step.body(ctx);
      const nav = step.final || isIntro ? [] : [h("div", { id: "step-warning" }), h("div", { class: "nav" },
        h("button", { class: "secondary", onclick: () => go(st.step - 1) }, "Atrás"),
        h("button", { onclick: next }, "Siguiente"))];
      app.replaceChildren(
        opts.banner ? opts.banner() : null,
        h("h1", {}, opts.title),
        h("div", { class: "progress", role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 },
          h("div", { style: `width:${pct}%` })),
        h("p", { class: "muted small" }, `Paso ${st.step + 1} de ${steps.length}`),
        h("h2", {}, step.title),
        ...[body].flat(Infinity).filter(Boolean),
        ...nav,
      );
    }

    async function submit(btn) {
      const first = firstIncomplete();
      if (first >= 0) return go(first);
      btn.disabled = true;
      btn.textContent = "Enviando…";
      const k = String(st.step);
      st.stepSeconds[k] = (st.stepSeconds[k] || 0) + Math.round((Date.now() - enteredAt) / 1000);
      enteredAt = Date.now();
      const now = new Date();
      const answers = {};
      for (const key of opts.answerKeys) answers[key] = A()[key] ?? null;
      const payload = {
        answers,
        started_at: st.startedAt,
        submitted_at_client: now.toISOString(),
        duration_s: Math.round((now - new Date(st.startedAt)) / 1000),
        step_seconds: steps.map((s, i) => ({ step: s.title, seconds: st.stepSeconds[String(i)] || 0 })),
      };
      try {
        await opts.onSubmit(payload);
        clear();
        opts.onDone();
      } catch (e) {
        if (/already_submitted/.test(e.message)) { clear(); return opts.onDone("already"); }
        btn.disabled = false;
        btn.textContent = "Enviar respuestas";
        const box = document.getElementById("send-error");
        const expired = /invalid_session/.test(e.message);
        box.replaceChildren(h("div", { class: "notice err" }, expired
          ? "Tu sesión expiró. Vuelve a ingresar con tu código: tus respuestas siguen guardadas en esta pestaña."
          : "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo. Tus respuestas siguen guardadas en esta pestaña."));
      }
    }

    render();
    return { clear, go };
  }

  return { h, range, signed, createSurvey };
})();
