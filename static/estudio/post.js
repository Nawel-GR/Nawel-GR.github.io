// Post-session survey: steps, in one language. Content and answer keys in contenido.js (and .en.js, .fr.js).
// seat: the participant's own seat; seats: all occupied seats of the session (own seat is left out of Parts 2–3).
window.EstudioPost = function (thesisId, seat, seats, lang) {
  "use strict";
  const S = window.ESTUDIO.in(lang), P = S.post, T = S.text, ui = S.ui, M = S.STANCE_MAX;
  const statements = S.statements(thesisId);
  const Q = window.EstudioEngine.qn;
  const CHANGE = [1, 5];  // perceived change: 1 (none) .. 5 (complete)
  const others = seats.filter((x) => x !== seat);
  const stmtHead = (h, s) => [h("p", { class: "statement" }, h("span", { class: "tag" }, s.id), " ", s.text),
    s.info ? h("details", { class: "context" }, h("summary", {}, s.info.label), h("p", {}, s.info.text)) : null];
  const seatHead = (h, x) => h("p", { class: "statement" }, P.seat(x));

  // Seating plan as in the PDF: A at the top, then B..E clockwise. Own seat filled.
  function seatMap() {
    const NS = "http://www.w3.org/2000/svg";
    const el = (tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      if (text) e.textContent = text;
      return e;
    };
    const svg = el("svg", { viewBox: "0 0 180 170", width: "180", height: "170", role: "img", "aria-label": P.seatMap });
    svg.append(el("circle", { cx: 90, cy: 85, r: 62, fill: "none", stroke: "#c9d1db", "stroke-width": 1.5 }));
    const angle = { A: 90, B: 18, C: -54, D: -126, E: 162 };
    for (const x of S.SEATS) {
      const a = (angle[x] * Math.PI) / 180, cx = 90 + 62 * Math.cos(a), cy = 85 - 62 * Math.sin(a);
      const own = x === seat, present = seats.includes(x);
      svg.append(el("circle", { cx, cy, r: 17, fill: own ? "#1e4e79" : "#fff",
        stroke: present ? "#1e4e79" : "#c9d1db", "stroke-width": 2 }));
      svg.append(el("text", { x: cx, y: cy + 5, "text-anchor": "middle", "font-size": 15, "font-weight": 700,
        fill: own ? "#fff" : present ? "#1e4e79" : "#c9d1db" }, x));
    }
    return svg;
  }

  const intro = {
    id: "intro", title: P.introTitle,
    body: (c) => [
      c.h("p", {}, P.welcome(P.minutes)),
      window.EstudioEngine.noBackNotice(ui),
      c.h("ul", { class: "plain" }, P.intro.map((t) => c.h("li", {}, t))),
      c.h("div", { class: "card seatcard" }, seatMap(), c.h("p", {}, P.seatInfo(seat))),
      c.h("div", { class: "nav" }, c.h("span"), c.h("button", { onclick: () => c.go(1) }, ui.start)),
    ],
  };

  const steps = [
    { id: "stance", title: P.parts[0], sub: P.steps.stance, keys: () => statements.map((s) => `stance_${s.id}`).concat(["sure_T"]), body: (c) => [
        c.h("p", {}, P.stanceIntro),
        // Same 5-label stance scale as the pre (2026-12-21); certainty on T right below its stance, as in the pre (Δsure_T)
        statements.map((s) => c.h("div", { class: "card" }, stmtHead(c.h, s),
          s.id === "T" ? c.h("p", { class: "sub strong" }, T.thesisQ) : null,  // as in 2a of the pre
          c.scaleBlock(`stance_${s.id}`, c.range(-M, M), c.range(-M, M).map(c.signed), 0, s.text, T.stanceAnchors5, "stance bfi"),
          s.id === "T" ? c.h("div", { class: "scale-sep" }, c.h("p", { class: "sub strong" }, T.sureQ),
            c.scaleBlock("sure_T", c.range(1, 5), c.range(1, 5), null, T.sureQ, T.sureAnchors, "stance bfi")) : null)),
      ] },
    { id: "change", title: P.parts[0], sub: P.steps.change, keys: () => statements.map((s) => `change_${s.id}`), body: (c) => [
        c.h("p", {}, P.changeIntro),
        statements.map((s) => c.h("div", { class: "card" }, stmtHead(c.h, s),
          c.scaleBlock(`change_${s.id}`, c.range(...CHANGE), c.range(...CHANGE), null, s.text, P.changeAnchors, "stance"))),
        c.h("div", { class: "card" }, c.textArea("change_reason", [Q("1c"), P.changeReason], P.optional)),
      ] },
    { id: "others_stance", title: P.parts[1], sub: P.steps.others_stance, keys: () => others.map((x) => `others_stance_${x}`), body: (c) => [
        c.h("p", {}, P.othersStanceIntro),
        c.h("div", { class: "notice" }, c.h("strong", {}, "T. "), statements[0].text),
        others.map((x) => c.h("div", { class: "card" }, seatHead(c.h, x),
          c.scaleBlock(`others_stance_${x}`, c.range(-M, M), c.range(-M, M).map(c.signed), 0, P.seat(x),
            T.stanceAnchors5, "stance bfi", { value: "na", label: P.cantTell }))),
      ] },
    { id: "others_ideology", title: P.parts[1], sub: P.steps.others_ideology, keys: () => others.map((x) => `others_ideology_${x}`), body: (c) => [
        c.h("p", {}, P.othersIdeologyIntro),
        others.map((x) => c.h("div", { class: "card" }, seatHead(c.h, x),
          c.scaleBlock(`others_ideology_${x}`, c.range(1, 5), c.range(1, 5), null, P.seat(x), P.othersIdeologyAnchors,
            "stance", { value: "na", label: P.cantTell }))),
      ] },
    { id: "closeness", title: P.parts[2], sub: P.steps.closeness, keys: () => others.map((x) => `closeness_${x}`), body: (c) => [
        c.h("p", {}, P.closenessIntro),
        others.map((x) => c.h("div", { class: "card" }, seatHead(c.h, x),
          c.scaleBlock(`closeness_${x}`, c.range(1, 5), c.range(1, 5), null, P.seat(x), P.closenessAnchors,
            "stance", { value: "unknown", label: P.didNotKnow }))),
      ] },
    { id: "end", title: P.parts[3], keys: () => ["naturalness"], body: (c) => [
        c.h("div", { class: "card" }, c.h("p", { class: "statement" }, Q("4a"), P.naturalness),
          c.scaleBlock("naturalness", c.range(1, 5), c.range(1, 5), null, P.naturalness, P.naturalnessAnchors, "stance")),
        c.h("div", { class: "card" }, c.textArea("unsaid_argument", [Q("4b"), P.unsaid], P.optional)),
        c.h("div", { class: "card" }, c.textArea("comments", [Q("4c"), P.comments], P.optional)),
      ] },
  ];

  return { survey: "post", lang: S.lang, ui, title: P.title, intro, steps, answerKeys: S.postAnswerKeys(thesisId), statements,
    thanks: P.thanks, version: S.version.post, extra: { seat, seats } };
};
