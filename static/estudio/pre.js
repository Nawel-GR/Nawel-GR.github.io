// Pre-session survey: steps, in one language. Content and answer keys in contenido.js (and .en.js, .fr.js).
window.EstudioPre = function (thesisId, lang) {
  "use strict";
  const S = window.ESTUDIO.in(lang), T = S.text, ui = S.ui, M = S.STANCE_MAX;
  const thesis = S.theses[thesisId];
  const statements = S.statements(thesisId);
  const AGE = [18, 100];  // accepted age range (adult participants)
  const stmtHead = (h, s) => h("p", { class: "statement" }, h("span", { class: "tag" }, s.id), " ", s.text);

  const intro = {
    id: "intro", title: T.steps.intro,
    ready: (a) => a.consent === true,
    body: (c) => {
      const h = c.h;
      const box = h("input", { type: "checkbox", id: "consent" });
      box.checked = c.A().consent === true;
      const start = h("button", { disabled: !box.checked, onclick: () => c.go(1) }, ui.start);
      box.addEventListener("change", () => { c.set("consent", box.checked); start.disabled = !box.checked; });
      return [
        h("p", {}, T.welcome(T.minutes, thesis.theme)),
        window.EstudioEngine.noBackNotice(ui),
        h("ul", { class: "plain" }, T.intro.map((t) => h("li", {}, t))),
        h("div", { class: "card" }, h("p", {}, T.consentInfo),
          h("label", { class: "choice", for: "consent" }, box, h("span", {}, T.consentBox))),
        h("div", { class: "nav" }, h("span"), start),
      ];
    },
  };

  const steps = [
    { id: "stance", title: T.steps.stance, keys: () => statements.map((s) => `stance_${s.id}`), body: (c) => [
        c.h("p", {}, T.stanceIntro),
        statements.map((s) => c.h("div", { class: "card" }, stmtHead(c.h, s),
          c.scaleBlock(`stance_${s.id}`, c.range(-M, M), c.range(-M, M).map(c.signed), 0, s.text, T.stanceAnchors, "stance"))),
      ] },
    { id: "hold", title: T.steps.hold,
      keys: () => statements.flatMap((s) => [`sure_${s.id}`, `important_${s.id}`]), body: (c) => [
        c.h("p", {}, T.holdIntro),
        statements.map((s) => c.h("div", { class: "card" }, stmtHead(c.h, s),
          c.h("div", { class: "pair" },
            c.h("div", {}, c.h("p", { class: "sub" }, T.sure),
              c.scaleBlock(`sure_${s.id}`, c.range(1, 5), c.range(1, 5), null, T.sure, T.holdAnchors, "short")),
            c.h("div", {}, c.h("p", { class: "sub" }, T.important),
              c.scaleBlock(`important_${s.id}`, c.range(1, 5), c.range(1, 5), null, T.important, T.holdAnchors, "short"))))),
      ] },
    { id: "familiarity", title: T.steps.familiarity, keys: () => ["familiarity"], body: (c) => [
        c.h("div", { class: "card" }, c.h("p", { class: "statement" }, T.familiarity(thesis.theme)),
          c.choices("familiarity", S.options.familiarity)),
      ] },
    { id: "about", title: T.steps.about,
      keys: () => ["age", "gender", "birth_country", "residence_country", "native_languages", "education", "occupation"],
      check: (a) => {
        const missing = [];
        if (a.gender === "describe" && !a.gender_text) missing.push("gender_text");
        const badAge = a.age != null && !(Number.isInteger(a.age) && a.age >= AGE[0] && a.age <= AGE[1]);
        if (badAge) missing.push("age");
        return { missing, message: badAge ? T.ageRange(AGE[0], AGE[1]) : null };
      },
      body: (c) => {
        const h = c.h;
        const describe = h("input", { type: "text", "aria-label": T.genderDescribe, "data-key": "gender_text" });
        if (c.A().gender_text) describe.value = c.A().gender_text;
        describe.addEventListener("input", () => {
          describe.classList.remove("missing");
          c.set("gender_text", describe.value.trim() || null);
          if (describe.value.trim()) {
            c.set("gender", "describe");
            document.querySelector("input[name=gender][value=describe]").checked = true;
          }
        });
        return h("div", { class: "card" },
          c.textField("age", T.age, "number", { min: AGE[0], max: AGE[1] }),
          h("div", { class: "field" }, h("span", { class: "q" }, T.gender),
            c.choices("gender", S.options.gender, { after: "describe", el: h("div", { class: "extra" }, describe) })),
          c.textField("birth_country", T.birthCountry),
          c.textField("residence_country", T.residenceCountry),
          c.textField("native_languages", T.nativeLanguages),
          h("div", { class: "field" }, h("span", { class: "q" }, T.education), c.choices("education", S.options.education)),
          c.textField("occupation", T.occupation));
      } },
    { id: "politics", title: T.steps.politics, keys: () => ["left_right", "pol_interest"], body: (c) => [
        // 11 boxes, no numbers shown; stored 0 (far left) .. 10 (far right), or "na".
        c.h("div", { class: "card" }, c.h("p", { class: "statement" }, T.leftRight),
          c.scaleBlock("left_right", c.range(0, 10), c.range(0, 10).map(() => ""), 5, T.leftRight, T.leftRightAnchors,
            null, { value: "na", label: T.preferNot })),
        c.h("div", { class: "card" }, c.h("p", { class: "statement" }, T.interest), c.choices("pol_interest", S.options.interest)),
      ] },
  ];

  return { survey: "pre", lang: S.lang, ui, title: T.title, intro, steps, answerKeys: S.answerKeys(thesisId), statements,
    thanks: T.thanks, version: S.version.pre };
};
