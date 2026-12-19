// Pre-session survey: steps, in one language. Content and answer keys in contenido.js (and .en.js, .fr.js).
window.EstudioPre = function (thesisId, lang) {
  "use strict";
  const S = window.ESTUDIO.in(lang), T = S.text, ui = S.ui, M = S.STANCE_MAX;
  const thesis = S.theses[thesisId];
  const statements = S.statements(thesisId);
  const Q = window.EstudioEngine.qn;
  const RANKED = 3;  // political positions to put in order
  const AGE = [18, 100];  // accepted age range (adult participants)
  const stmtHead = (h, s) => [h("p", { class: "statement" }, h("span", { class: "tag" }, s.id), " ", s.text),
    s.info ? h("details", { class: "context" }, h("summary", {}, s.info.label), h("p", {}, s.info.text)) : null];

  const intro = {
    id: "intro", title: T.parts[0],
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

  // Part 1: Big Five Inventory (44 items, 1–5), first after the consent so that the topic questions cannot bias it.
  // Shown in the order of the validated form of the language, in two pages of 22; stored as bfi_NN (English number).
  const B = S.bfi, BFI_PAGE = 22;
  const bfiStep = (page) => {
    const items = B.items.slice(page * BFI_PAGE, (page + 1) * BFI_PAGE);
    return { id: `bfi${page + 1}`, title: T.parts[1], sub: T.steps[`bfi${page + 1}`],
      keys: () => items.map(([n]) => S.bfiKey(n)), body: (c) => [
        page === 0 ? c.h("p", {}, B.instructions) : null,
        c.h("p", { class: "statement" }, B.stem),
        items.map(([n, text], i) => c.h("div", { class: "card" },
          c.h("p", { class: "statement" }, c.h("span", { class: "tag" }, String(page * BFI_PAGE + i + 1)), " ", text),
          c.scaleBlock(S.bfiKey(n), c.range(1, 5), c.range(1, 5), 3, `${B.stem} ${text}`, B.labels, "stance bfi"))),
      ] };
  };

  const steps = [
    bfiStep(0),
    bfiStep(1),
    { id: "stance", title: T.parts[2], sub: T.steps.stance, keys: () => statements.map((s) => `stance_${s.id}`), body: (c) => [
        c.h("p", {}, T.stanceIntro),
        statements.map((s) => c.h("div", { class: "card" }, stmtHead(c.h, s),
          c.scaleBlock(`stance_${s.id}`, c.range(-M, M), c.range(-M, M).map(c.signed), 0, s.text, T.stanceAnchors, "stance"))),
      ] },
    { id: "hold", title: T.parts[2], sub: T.steps.hold,
      keys: () => statements.flatMap((s) => [`sure_${s.id}`, `important_${s.id}`]), body: (c) => [
        c.h("p", {}, T.holdIntro),
        statements.map((s) => c.h("div", { class: "card" }, stmtHead(c.h, s),
          c.h("div", { class: "pair" },
            c.h("div", {}, c.h("p", { class: "sub" }, T.sure),
              c.scaleBlock(`sure_${s.id}`, c.range(1, 5), c.range(1, 5), null, T.sure, T.holdAnchors, "short")),
            c.h("div", {}, c.h("p", { class: "sub" }, T.important),
              c.scaleBlock(`important_${s.id}`, c.range(1, 5), c.range(1, 5), null, T.important, T.holdAnchors, "short"))))),
      ] },
    { id: "familiarity", title: T.parts[2], sub: T.steps.familiarity, keys: () => ["familiarity"], body: (c) => [
        c.h("div", { class: "card" }, c.h("p", { class: "statement" }, T.familiarity(thesis.theme)),
          c.choices("familiarity", S.options.familiarity)),
        c.h("div", { class: "card" }, c.textArea("familiarity_text", T.familiarityText, T.optional)),
      ] },
    { id: "about", title: T.parts[3], sub: T.steps.about,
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
          c.textField("age", [Q(1), T.age], "number", { min: AGE[0], max: AGE[1] }),
          h("div", { class: "field" }, h("span", { class: "q" }, Q(2), T.gender),
            c.choices("gender", S.options.gender, { after: "describe", el: h("div", { class: "extra" }, describe) })),
          c.textField("birth_country", [Q(3), T.birthCountry]),
          c.textField("residence_country", [Q(4), T.residenceCountry]),
          c.textField("native_languages", [Q(5), T.nativeLanguages]),
          h("div", { class: "field" }, h("span", { class: "q" }, Q(6), T.education), c.choices("education", S.options.education)),
          c.textField("occupation", [Q(7), T.occupation]));
      } },
    { id: "politics", title: T.parts[3], sub: T.steps.politics, keys: () => ["pol_interest"],
      check: (a) => {
        const done = a.pol_rank_1 === "na" || Array.from({ length: RANKED }, (_, i) => a[`pol_rank_${i + 1}`]).every((v) => v != null);
        return { missing: done ? [] : ["pol_rank"], message: done ? null : T.positionsMissing };
      },
      body: (c) => [
        c.h("div", { class: "card" }, c.h("p", { class: "statement" }, Q(8), T.positions),
          c.h("p", { class: "small" }, T.positionsHelp),
          c.ranking("pol_rank", S.options.positions, RANKED, { value: "na", label: T.preferNot })),
        c.h("div", { class: "card" }, c.textArea("pol_other", T.positionOther, T.optional)),
        // 1 = not at all .. 5 = very much
        c.h("div", { class: "card" }, c.h("p", { class: "statement" }, Q(9), T.interest),
          c.scaleBlock("pol_interest", c.range(1, 5), c.range(1, 5), null, T.interest, T.interestAnchors, "stance")),
      ] },
  ];

  return { survey: "pre", lang: S.lang, ui, title: T.title, intro, steps, answerKeys: S.answerKeys(thesisId), statements,
    thanks: T.thanks, version: S.version.pre };
};
