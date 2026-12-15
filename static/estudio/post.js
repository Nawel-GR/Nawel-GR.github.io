// Post-session survey: steps, in one language. Content and answer keys in contenido.js (and .en.js, .fr.js).
// seat: the participant's own seat; seats: all occupied seats of the session (own seat is left out of Parts 2–3).
window.EstudioPost = function (thesisId, seat, seats, lang) {
  "use strict";
  const S = window.ESTUDIO.in(lang), P = S.post, T = S.text, ui = S.ui, M = S.STANCE_MAX;
  const statements = S.statements(thesisId);
  const Q = (n) => window.EstudioEngine.qn(ui, n);
  const CHANGE_MAX = 4;  // perceived change: 0 (none) .. 4 (complete). Was 10 until 2026-12-15.
  const others = seats.filter((x) => x !== seat);
  const stmtHead = (h, s) => h("p", { class: "statement" }, h("span", { class: "tag" }, s.id), " ", s.text);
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
    id: "intro", title: P.steps.intro,
    body: (c) => [
      c.h("p", {}, P.welcome(P.minutes)),
      window.EstudioEngine.noBackNotice(ui),
      c.h("ul", { class: "plain" }, P.intro.map((t) => c.h("li", {}, t))),
      c.h("div", { class: "card seatcard" }, seatMap(), c.h("p", {}, P.seatInfo(seat))),
      c.h("div", { class: "nav" }, c.h("span"), c.h("button", { onclick: () => c.go(1) }, ui.start)),
    ],
  };

  const steps = [
    { id: "stance", title: P.steps.stance, keys: () => statements.map((s) => `stance_${s.id}`), body: (c) => [
        c.h("p", {}, Q(1), P.stanceIntro),
        statements.map((s) => c.h("div", { class: "card" }, stmtHead(c.h, s),
          c.scaleBlock(`stance_${s.id}`, c.range(-M, M), c.range(-M, M).map(c.signed), 0, s.text, T.stanceAnchors, "stance"))),
      ] },
    { id: "change", title: P.steps.change, keys: () => statements.map((s) => `change_${s.id}`), body: (c) => [
        c.h("p", {}, Q(2), P.changeIntro),
        statements.map((s) => c.h("div", { class: "card" }, stmtHead(c.h, s),
          c.scaleBlock(`change_${s.id}`, c.range(0, CHANGE_MAX), c.range(0, CHANGE_MAX), null, s.text, P.changeAnchors, "stance"))),
        c.h("div", { class: "card" }, c.textArea("change_reason", [Q(3), P.changeReason], P.optional)),
      ] },
    { id: "others_stance", title: P.steps.others_stance, keys: () => others.map((x) => `others_stance_${x}`), body: (c) => [
        c.h("p", {}, Q(4), P.othersStanceIntro),
        c.h("div", { class: "notice" }, c.h("strong", {}, "T. "), statements[0].text),
        others.map((x) => c.h("div", { class: "card" }, seatHead(c.h, x),
          c.scaleBlock(`others_stance_${x}`, c.range(-M, M), c.range(-M, M).map(c.signed), 0, P.seat(x),
            T.stanceAnchors, "stance", { value: "na", label: P.cantTell }))),
      ] },
    { id: "others_lr", title: P.steps.others_lr, keys: () => others.map((x) => `others_lr_${x}`), body: (c) => [
        c.h("p", {}, Q(5), P.othersLrIntro),
        others.map((x) => c.h("div", { class: "card" }, seatHead(c.h, x),
          c.scaleBlock(`others_lr_${x}`, c.range(0, 10), c.range(0, 10).map(() => ""), 5, P.seat(x),
            T.leftRightAnchors, null, { value: "na", label: P.cantTell }))),
      ] },
    { id: "closeness", title: P.steps.closeness, keys: () => others.map((x) => `closeness_${x}`), body: (c) => [
        c.h("p", {}, Q(6), P.closenessIntro),
        others.map((x) => c.h("div", { class: "card" }, seatHead(c.h, x),
          c.scaleBlock(`closeness_${x}`, c.range(1, 7), c.range(1, 7), null, P.seat(x), P.closenessAnchors,
            null, { value: "unknown", label: P.didNotKnow }))),
      ] },
    { id: "end", title: P.steps.end, keys: () => ["naturalness"], body: (c) => [
        c.h("div", { class: "card" }, c.h("p", { class: "statement" }, Q(7), P.naturalness),
          c.choices("naturalness", S.options.naturalness)),
        c.h("div", { class: "card" }, c.textArea("comments", [Q(8), P.comments], P.optional)),
      ] },
  ];

  return { survey: "post", lang: S.lang, ui, title: P.title, intro, steps, answerKeys: S.postAnswerKeys(thesisId), statements,
    thanks: P.thanks, version: S.version.post, extra: { seat, seats } };
};
