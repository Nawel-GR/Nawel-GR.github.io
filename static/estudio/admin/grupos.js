// Debate group formation (protocol §7): splits the people of one thesis who answered the pre survey into groups
// of 5, plus a reserve when the total is not a multiple of 5. Criteria, in order of weight:
//   1. stance on the thesis (T): each group mixes for and against, as even as possible (3–2); neutrals (0) fill in;
//   2. stance on the claims: in no claim do all members agree (someone for and someone against);
//   3. gender and age: genders mixed in each group, and each group's age close to the overall age.
// The political position is shown in the panel but not used. The search is deterministic: the same people give
// the same groups. Pure functions, no DOM: also runs under node for tests.
(function (root) {
  "use strict";
  const W = { tOneSided: 12, tImbalance: 3, claimUnanimous: 2, genderSingle: 3, genderImbalance: 0.5, ageMean: 1.5, ageSpread: 0.5 };

  const num = (v) => (v === null || v === undefined || v === "" || v === "na" ? null : Number(v));
  const sign = (v) => (v == null ? null : v > 0 ? 1 : v < 0 ? -1 : 0);

  // person: { code, stance: {T: -2..2, "1": …}, gender, age }
  function stats(people) {
    const ages = people.map((p) => num(p.age)).filter((a) => a != null);
    const mean = ages.length ? ages.reduce((s, a) => s + a, 0) / ages.length : null;
    const sd = ages.length > 1 ? Math.sqrt(ages.reduce((s, a) => s + (a - mean) ** 2, 0) / (ages.length - 1)) : null;
    return { ageMean: mean, ageSd: sd || 1 };
  }

  // Indicators of one group, used for the penalty and shown in the panel.
  function describe(group, claimIds) {
    const t = group.map((p) => sign(num(p.stance.T)));
    const forT = t.filter((s) => s === 1).length, againstT = t.filter((s) => s === -1).length;
    const neutralT = t.filter((s) => s === 0).length;
    const unanimous = claimIds.filter((id) => {
      const s = group.map((p) => sign(num(p.stance[id]))).filter((x) => x != null);
      return s.length > 1 && !(s.includes(1) && s.includes(-1));
    });
    const genders = {};
    for (const p of group) genders[p.gender || "na"] = (genders[p.gender || "na"] || 0) + 1;
    const ages = group.map((p) => num(p.age)).filter((a) => a != null);
    const ageMean = ages.length ? ages.reduce((s, a) => s + a, 0) / ages.length : null;
    const ageSd = ages.length > 1 ? Math.sqrt(ages.reduce((s, a) => s + (a - ageMean) ** 2, 0) / (ages.length - 1)) : null;
    return { forT, againstT, neutralT, unanimous, genders, ageMin: ages.length ? Math.min(...ages) : null,
      ageMax: ages.length ? Math.max(...ages) : null, ageMean, ageSd };
  }

  function penalty(group, claimIds, all) {
    if (group.length < 2) return 0;
    const d = describe(group, claimIds);
    let p = 0;
    if (d.forT === 0 || d.againstT === 0) p += W.tOneSided;
    p += W.tImbalance * Math.max(0, Math.abs(d.forT - d.againstT) - 1);
    p += W.claimUnanimous * d.unanimous.length;
    const m = d.genders.mujer || 0, h = d.genders.hombre || 0;
    const known = m + h + (d.genders.no_binario || 0) + (d.genders.describe || 0);
    if (known >= 3 && Object.keys(d.genders).filter((g) => g !== "na").length === 1) p += W.genderSingle;
    p += W.genderImbalance * Math.max(0, Math.abs(m - h) - 1);
    if (d.ageMean != null && all.ageMean != null) {
      p += W.ageMean * Math.abs(d.ageMean - all.ageMean) / all.ageSd;
      if (d.ageSd != null) p += W.ageSpread * Math.abs(d.ageSd - all.ageSd) / all.ageSd;
    }
    return p;
  }

  // Small seeded random generator, so that results do not change between runs.
  function rng(seedText) {
    let a = 2166136261;
    for (const ch of seedText) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Returns { groups: [[person…]…], reserve: [person…], score }.
  function suggest(people, opts) {
    opts = opts || {};
    const size = opts.size || 5;
    const claimIds = opts.claimIds || [];
    const sorted = people.slice().sort((a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
    const k = Math.floor(sorted.length / size);
    if (k === 0) return { groups: [], reserve: sorted, score: 0 };
    const all = stats(sorted);
    const total = (slots) => slots.slice(0, k).reduce((s, g) => s + penalty(g, claimIds, all), 0);
    const rand = rng(sorted.map((p) => p.code).join("|"));
    let best = null;
    const restarts = opts.restarts || (sorted.length > 30 ? 12 : 40);  // keeps the panel responsive with many people
    for (let r = 0; r < restarts; r++) {
      // Start: snake order by stance on T (restart 0), or a seeded shuffle.
      const order = sorted.slice();
      if (r === 0) order.sort((a, b) => (num(a.stance.T) ?? 0) - (num(b.stance.T) ?? 0));
      else for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const slots = Array.from({ length: k + 1 }, () => []);  // slot k is the reserve
      order.forEach((p, i) => {
        if (i >= k * size) return slots[k].push(p);
        const round = Math.floor(i / k), pos = i % k;
        slots[round % 2 ? k - 1 - pos : pos].push(p);
      });
      // Local search: swap two people of different slots while the total penalty goes down.
      let cur = total(slots), improved = true;
      while (improved) {
        improved = false;
        for (let a = 0; a < slots.length; a++) for (let b = a + 1; b < slots.length; b++) {
          for (let i = 0; i < slots[a].length; i++) for (let j = 0; j < slots[b].length; j++) {
            [slots[a][i], slots[b][j]] = [slots[b][j], slots[a][i]];
            const next = total(slots);
            if (next < cur - 1e-9) { cur = next; improved = true; }
            else [slots[a][i], slots[b][j]] = [slots[b][j], slots[a][i]];
          }
        }
      }
      if (!best || cur < best.score - 1e-9) best = { groups: slots.slice(0, k).map((g) => g.slice()), reserve: slots[k].slice(), score: cur };
    }
    const byCode = (a, b) => (a.code < b.code ? -1 : 1);
    best.groups.forEach((g) => g.sort(byCode));
    best.reserve.sort(byCode);
    return best;
  }

  root.EstudioGroups = { suggest, describe, penalty, stats, weights: W };
  if (typeof module !== "undefined") module.exports = root.EstudioGroups;
})(typeof window !== "undefined" ? window : globalThis);
