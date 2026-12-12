/* Checks that the CHALLENGE levels tell the truth: every stated answer is
   re-derived here independently, and the final step must accept it.
   A well-formed step that teaches the wrong number is the worst bug we can ship,
   so this runs separately from the structural sweep in test-levels.js.
   Run: node test/test-truth.js */
const path = '../src/';
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7', 'unaided', 'harder', 'harder2',
  'bidmas', 'solving', 'problems']) {
  Object.assign(W, require(path + f + '.js'));
}
const REPS = Number(process.env.REPS || 200);
let checks = 0, fails = 0, shown = 0;
const bad = (m) => { fails++; if (shown++ < 25) console.log('  ✗ ' + m); };
const ok = () => { checks++; };
const num = (s) => Number(String(s).replace(/[−–—]/g, '-').replace(/[^0-9.\-]/g, ''));

// the last step must accept the answer the problem claims
function finalAccepts(p, value) {
  const last = p.steps[p.steps.length - 1];
  if (last.mode !== 'pick') return null;  // build/choose finals are covered by test-levels
  // Binary floats give us 13.999999999999998 for 2.8 ÷ 0.2; the app is right to print 14,
  // so compare against the tidied value as well as the raw one.
  const tidy = String(Math.round(value * 1e9) / 1e9);
  return last.check(String(value)).correct || last.check(tidy).correct;
}
function claim(label, p, expected) {
  const got = num(p.answer);
  if (Math.abs(got - expected) > 1e-9) { bad(`${label}: "${p.given}" claims ${p.answer}, truth is ${expected}`); return; }
  ok();
  const acc = finalAccepts(p, expected);
  if (acc === false) { bad(`${label}: "${p.given}" final step rejects the true answer ${expected}`); return; }
  if (acc !== null) ok();
}

const gcd = W.gcd;
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

console.log(`Re-deriving every challenge answer, ${REPS} samples each…\n`);

const CASES = {
  // ---- number ----
  'hcf3': () => { const p = W.hcf3(...[[12, 18, 24], [16, 24, 40], [24, 36, 60], [21, 35, 56]][rnd(0, 3)]);
    const ns = p.sig.split(':')[1].split(',').map(Number);
    claim('hcf3', p, ns.reduce((a, b) => gcd(a, b))); },
  'lcm3': () => { const p = W.lcm3(...[[3, 4, 6], [4, 6, 8], [2, 3, 5], [6, 9, 12]][rnd(0, 3)]);
    const ns = p.sig.split(':')[1].split(',').map(Number);
    claim('lcm3', p, ns.reduce((a, b) => W.lcm(a, b))); },
  'decMul': () => { const x = (rnd(1, 99) / 10).toFixed(1), y = (rnd(1, 99) / 10).toFixed(1);
    const p = W.decMul(x, y); claim('decMul', p, Math.round(Number(x) * Number(y) * 1e6) / 1e6); },
  'decDiv': () => { const dv = ['0.2', '0.4', '0.5', '0.8', '2.5', '0.25'][rnd(0, 5)], q = rnd(2, 30);
    const x = String(Math.round(q * Number(dv) * 100) / 100);
    const p = W.decDiv(x, dv); claim('decDiv', p, Number(x) / Number(dv)); },
  'percentAny': () => { const pc = rnd(11, 89), A = 100 * rnd(2, 15);
    const p = W.percentAny(pc, A, ''); claim('percentAny', p, (A * pc) / 100); },
  'percentChange': () => { const pc = [5, 10, 15, 20, 25, 40][rnd(0, 5)], A = 20 * rnd(3, 30), up = Math.random() < 0.5;
    const p = W.percentChange(pc, A, up, '£', 'x'); claim('percentChange', p, up ? A + (A * pc) / 100 : A - (A * pc) / 100); },
  'percentChangeFind': () => {
    // must stay non-calculator: the change over the original has to simplify to a
    // fraction they know as a percentage
    const F = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80],
      [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90], [1, 20, 5], [3, 20, 15]][rnd(0, 12)];
    const k = rnd(2, 20), oldV = F[1] * k, change = F[0] * k, up = Math.random() < 0.5;
    const newV = up ? oldV + change : oldV - change;
    if (newV <= 0) return;
    const p = W.percentChangeFind(oldV, newV, '£', 'x');
    claim('percentChangeFind', p, F[2]);
    // and the arithmetic must stay small enough to do in your head
    const simp = p.steps.find((s) => s.key === 'frac');
    if (!simp) { bad('percentChangeFind: no simplify step'); return; }
    if (gcd(change, oldV) === 1) bad(`percentChangeFind: ${change}/${oldV} does not simplify at all`); else ok(); },
  'percentReverse': () => { const pc = [10, 20, 25, 40, 50][rnd(0, 4)], orig = 20 * rnd(2, 25), up = Math.random() < 0.5;
    const now = (orig * (up ? 100 + pc : 100 - pc)) / 100;
    if (!Number.isInteger(now)) return;
    const p = W.percentReverse(pc, orig, up, '£', 'x');
    claim('percentReverse', p, orig);
    // and the story must be self-consistent: p% of the original really gives `now`
    const back = up ? orig + (orig * pc) / 100 : orig - (orig * pc) / 100;
    if (back !== now) bad(`percentReverse: ${pc}% of ${orig} does not lead back to ${now}`); else ok();
    // every number the child has to produce must be a whole number, or the
    // no-calculator route has broken down somewhere
    p.steps.forEach((s) => {
      const want = s.pool.filter((v) => s.check(v).correct)[0];
      if (!/^-?\d+$/.test(String(want))) bad(`percentReverse: step ${s.key} wants a non-whole answer "${want}"`);
      else ok();
    }); },
  'fracMul': () => { const b = rnd(2, 9), d = rnd(2, 9), a = rnd(1, b - 1), c = rnd(1, d - 1);
    const p = W.fracMul(a, b, c, d), [sn, sd] = String(p.answer).split('/').map(Number);
    if (Math.abs(sn / sd - (a * c) / (b * d)) > 1e-9) bad(`fracMul: ${a}/${b} × ${c}/${d} → ${p.answer}`); else ok();
    if (gcd(sn, sd) !== 1) bad(`fracMul: ${p.answer} is not in simplest form`); else ok(); },
  'fracDiv': () => { const b = rnd(2, 9), d = rnd(2, 9), a = rnd(1, b - 1), c = rnd(1, d - 1);
    const p = W.fracDiv(a, b, c, d), [sn, sd] = String(p.answer).split('/').map(Number);
    if (Math.abs(sn / sd - (a / b) / (c / d)) > 1e-9) bad(`fracDiv: ${a}/${b} ÷ ${c}/${d} → ${p.answer}`); else ok();
    if (gcd(sn, sd) !== 1) bad(`fracDiv: ${p.answer} is not in simplest form`); else ok(); },
  'fracOfBig': () => { const den = [4, 5, 6, 8, 10, 12][rnd(0, 5)], nu = rnd(1, den - 1), amt = den * rnd(6, 25);
    const p = W.fracOfBig(nu, den, amt); claim('fracOfBig', p, (nu / den) * amt); },
  'negTwoStep': () => { const p = W.negTwoStep();
    const js = p.given.replace('Work out', '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/²/g, '**2').trim();
    if (!/^[0-9+\-*/(). ]+$/.test(js)) { bad(`negTwoStep: cannot re-read "${p.given}"`); return; }
    claim('negTwoStep', p, eval(js)); },
  'roundSF': () => { const sf = Math.random() < 0.5 ? 1 : 2;
    const n = Math.random() < 0.5 ? rnd(120, 98000) : Math.round(rnd(1, 4000)) / 100;
    const p = W.roundSF(n, sf);
    const mag = Math.floor(Math.log10(Math.abs(n))), sc = Math.pow(10, mag - sf + 1);
    claim('roundSF', p, Math.round(Math.round(n / sc) * sc * 1e6) / 1e6); },
  'estimate': () => { const op = ['×', '+', '−'][rnd(0, 2)]; let a = rnd(18, 890), b = rnd(18, 890);
    if (op === '−' && b > a) { const t = a; a = b; b = t; }
    const p = W.estimate(a, b, op);
    const r = (x) => { const m = Math.floor(Math.log10(x)), s = Math.pow(10, m); return Math.round(x / s) * s; };
    claim('estimate', p, op === '×' ? r(a) * r(b) : op === '+' ? r(a) + r(b) : r(a) - r(b)); },
  'meanMissing': () => { const n = rnd(4, 6), mean = rnd(4, 14), vals = []; let s = 0;
    for (let i = 0; i < n - 1; i++) { const v = rnd(1, 2 * mean); vals.push(v); s += v; }
    const missing = mean * n - s; if (missing < 1) return;
    const p = W.meanMissing(vals, missing);
    const all = [...vals, missing];
    if (all.reduce((a, b) => a + b, 0) / n !== mean) { bad(`meanMissing: set does not have mean ${mean}`); return; }
    claim('meanMissing', p, missing); },
  'medianEven': () => { const out = [], u = new Set();
    while (out.length < 6) { const v = rnd(1, 30); if (!u.has(v)) { u.add(v); out.push(v); } }
    const p = W.medianEven(out), s = out.slice().sort((a, b) => a - b);
    claim('medianEven', p, (s[2] + s[3]) / 2); },
  'rangeNegative': () => { const out = [], u = new Set();
    while (out.length < 5) { const v = rnd(-9, 12); if (!u.has(v)) { u.add(v); out.push(v); } }
    if (Math.min(...out) >= 0) return;
    const p = W.rangeNegative(out); claim('rangeNegative', p, Math.max(...out) - Math.min(...out)); },
  // ---- shape & data ----
  'angleQuadrilateral': () => { const p = W.angleQuadrilateral();
    const [a, b, c] = p.sig.split(':')[1].split(',').map(Number); claim('angleQuad', p, 360 - a - b - c); },
  'angleIsosceles': () => { const p = W.angleIsosceles();
    const [kind, v] = [p.sig.split(':')[0] + ':' + p.sig.split(':')[1].split(':')[0], Number(p.sig.split(':')[1])];
    const isApex = p.sig.startsWith('iso-a');
    claim('angleIso', p, isApex ? (180 - v) / 2 : 180 - 2 * v); },
  'angleParallel': () => { const p = W.angleParallel();
    const [, kind, a] = p.sig.split(':'); claim('angleParallel', p, kind === 'co' ? 180 - Number(a) : Number(a)); },
  'anglePolygon': () => { const p = W.anglePolygon();
    const [, n, what] = p.sig.split(':'); const sum = (Number(n) - 2) * 180;
    claim('anglePolygon', p, what === 'each' ? sum / Number(n) : sum); },
  'compoundArea': () => { const p = W.compoundArea();
    const [A, B, c, d] = p.sig.split(':')[1].split(',').map(Number);
    claim('compoundArea', p, A * B - c * d); },
  'parallelogramArea': () => { const b = rnd(4, 14), h = rnd(3, 11);
    claim('parallelogram', W.parallelogramArea(b, h), b * h); },
  'trapeziumArea': () => { let a = rnd(3, 10), b = rnd(4, 14); if (a === b) b += 1; let h = rnd(3, 10);
    if (((a + b) * h) % 2 !== 0) h += 1;
    claim('trapezium', W.trapeziumArea(a, b, h), ((a + b) * h) / 2); },
  'missingSide': () => { const L = rnd(4, 12), Wd = rnd(3, 11);
    claim('missingSide', W.missingSide(L, Wd), 2 * (L + Wd)); },
  'surfaceArea': () => { const l = rnd(3, 9), w = rnd(2, 7), h = rnd(2, 8);
    claim('surfaceArea', W.surfaceArea(l, w, h), 2 * (l * w + l * h + w * h)); },
  'missingDimension': () => { const l = rnd(2, 8), w = rnd(2, 7), h = rnd(2, 9);
    const p = W.missingDimension(l, w, h);
    if (!p.given.includes(`${l * w * h} cm³`)) bad(`missingDimension: volume not stated as ${l * w * h}`); else ok();
    claim('missingDimension', p, h); },
  'prismVolume': () => { let b = rnd(3, 10), h = rnd(2, 9); if ((b * h) % 2 !== 0) h += 1;
    const len = rnd(3, 12); claim('prism', W.prismVolume(b, h, len), ((b * h) / 2) * len); },
  'midpoint': () => { const x1 = rnd(0, 8), y1 = rnd(0, 8), x2 = x1 + 2 * rnd(1, 1), y2 = y1 + 2 * rnd(1, 1);
    const p = W.midpoint(x1, y1, x2, y2);
    const want = `(${(x1 + x2) / 2}, ${(y1 + y2) / 2})`;
    if (p.answer !== want) bad(`midpoint: A(${x1},${y1}) B(${x2},${y2}) → ${p.answer}, truth ${want}`); else ok(); },
  'twoWayTable': () => { const p = W.twoWayTable();
    const [a, b, c, d] = p.sig.split(':')[1].split(',').map(Number);
    claim('twoWayTable', p, b);
    if (!p.diagram.includes(`<td>${a}</td>`)) bad(`twoWayTable: table does not show ${a}`); else ok(); },
  'barMean': () => { const cats = ['A', 'B', 'C', 'D']; let vals;
    do { vals = cats.map(() => 5 * rnd(1, 8)); } while (vals.reduce((x, y) => x + y, 0) % 4 !== 0);
    claim('barMean', W.barMean(cats, vals, 5), vals.reduce((x, y) => x + y, 0) / 4); },
  'pictogram': () => { const p = W.pictogram();
    const [, , syms, per] = p.sig.split(':');
    ok(); if (num(p.answer) % (Number(per) / 2) !== 0) bad(`pictogram: ${p.answer} is not a whole number of half-symbols`); else ok(); },
  // ---- algebra with brackets ----
  'brackets': () => { const a = rnd(2, 8), b = rnd(-9, 9) || 1, x = rnd(-8, 12) || 1;
    const c = a * (x + b);
    // by id, not by position — the subject tiles are listed in school topic order
    const p = W.levelOf('algebra', 'sf').generate();
    // the round mixes bracket and two-sided problems; only re-derive the bracket ones
    const m = String(p.given).match(/^(\d+)\((.+)\)\s*=\s*(.+)$/);
    if (!m) { ok(); return; }
    const A = Number(m[1]);
    const inner = m[2].replace(/[−–—]/g, '-').replace(/\s+/g, '');
    const B = Number(inner.replace('x', '') || 0);
    const C = Number(String(m[3]).replace(/[−–—]/g, '-'));
    const truth = C / A - B;
    const got = Number(String(p.answer));
    if (Math.abs(got - truth) > 1e-9) bad(`brackets: ${p.given} claims x = ${p.answer}, truth ${truth}`); else ok(); },
  // ---- Year 7 (KS3) fractions and mixed numbers ----
  // Every answer is re-derived from the QUESTION TEXT as a plain value, and must also
  // be fully finished: lowest terms, and never left as an improper fraction.
  'year7Fractions': () => {
    const val = (x) => {
      const t = String(x).trim();
      let m = t.match(/^(\d+) (\d+)\/(\d+)$/);        // "2 3/4"
      if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
      m = t.match(/^(\d+)\/(\d+)$/);                    // "7/4"
      if (m) return Number(m[1]) / Number(m[2]);
      return Number(t);
    };
    for (const lvl of ['y7-lowest', 'y7-mixed-same', 'y7-carry', 'bor-whole', 'y7-borrow', 'bor-decide', 'y7-diffden', 'y7-muldiv', 'y7-mixed']) {
      const p = W.buildMatchFor('y7frac', lvl, 1)[0];
      const g = p.given;
      let truth = null, m;
      // "Write 4 2/6 as an improper fraction" is the one shape whose answer is SUPPOSED
      // to be top-heavy and unsimplified, so it skips the finished-form checks below.
      let improperIsTheAnswer = false;
      if ((m = g.match(/Write\s+(\d+)\s+(\d+)\/(\d+)\s+as an improper/))) {
        truth = (Number(m[1]) * Number(m[3]) + Number(m[2])) / Number(m[3]);
        improperIsTheAnswer = true;
      } else if ((m = g.match(/Write\s+(\d+)\/(\d+)\s+as a mixed/))) truth = Number(m[1]) / Number(m[2]);
      else if ((m = g.match(/^Work out\s+(.+?)\s+([+\u2212\u00d7\u00f7])\s+(.+?)\s*$/))) {
        const a = val(m[1]), b = val(m[3]);
        truth = m[2] === '+' ? a + b : m[2] === '\u2212' ? a - b : m[2] === '\u00d7' ? a * b : a / b;
      } else if (!/odd one out|NOT equal/.test(g)) { bad(`year7: no independent check matched "${g}"`); continue; }
      if (truth !== null) {
        if (Math.abs(val(p.answer) - truth) > 1e-9) { bad(`year7 ${lvl}: "${g}" claims ${p.answer}, truth ${truth}`); continue; }
        ok();
        const f = improperIsTheAnswer ? null : String(p.answer).match(/(\d+)\/(\d+)/);
        if (f && gcd(Number(f[1]), Number(f[2])) !== 1) bad(`year7 ${lvl}: ${p.answer} is not in its lowest terms`); else ok();
        if (f && Number(f[1]) >= Number(f[2])) bad(`year7 ${lvl}: ${p.answer} is still an improper fraction`); else ok();
      }
      // and every pick step must offer exactly one right answer
      for (const st of p.steps) {
        if (!st.pool) continue;
        const c = st.pool.filter((v) => st.check(v).correct).length;
        if (c === 1) ok(); else bad(`year7 ${lvl}/${st.key}: ${c} correct options in [${st.pool.join(' ')}]`);
      }
    } },
  // ---- the unguided Year 7 level ----
  // Same questions, scaffolding removed. Three things must hold: it really is ONE step,
  // the answer is still right and still finished, and a nearly-right build is refused —
  // with no options to pick from, a lenient check would let a wrong answer through.
  'year7Unaided': () => {
    const val = (x) => {
      const t = String(x).trim();
      let m = t.match(/^(\d+) (\d+)\/(\d+)$/);
      if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
      m = t.match(/^(\d+)\/(\d+)$/);
      if (m) return Number(m[1]) / Number(m[2]);
      return Number(t);
    };
    // The quick paper draws on every guided level of the tile. The 22-question exams have their own suite, test-exam.js.
    const PAPERS = ['y7-solo'];
    const lvl = PAPERS[Math.floor(Math.random() * PAPERS.length)];
    const p = W.buildSolveLesson ? W.buildMatchFor('y7frac', lvl, 1)[0] : null;
    if (!p) { bad(`${lvl} did not build`); return; }
    if (p.steps.length === 1) ok(); else bad(`${lvl}: ${p.steps.length} steps — the whole point is that there is one`);
    const st = p.steps[0];
    // cards are tapped one at a time ("3 1 / 4"); an option is tapped whole
    const own = st.pool ? String(p.answer) : String(p.answer).replace('/', ' / ');
    if (st.check(own).correct) ok();
    else bad(`${lvl}: rejects its own answer ${p.answer} for "${p.given}"`);
    // finished: lowest terms, and never left top-heavy — unless top-heavy is what the
    // question asks for, or the fractions in the answer are the question's own (ordering,
    // odd one out), which are written back exactly as they were printed
    const asksImproper = /improper fraction$/.test(String(p.given).trim());
    const quoted = !!st.pool && /Put in order|NOT equal/.test(p.given);
    const f = String(p.answer).match(/(\d+)\/(\d+)/);
    if (!quoted && f && gcd(Number(f[1]), Number(f[2])) !== 1) bad(`${lvl}: ${p.answer} is not in its lowest terms`); else ok();
    if (!quoted && !asksImproper && f && Number(f[1]) >= Number(f[2])) bad(`${lvl}: ${p.answer} is still improper`); else ok();
    // a near miss must NOT be accepted
    const a = String(p.answer).match(/^(\d+) (\d+)\/(\d+)$/);
    if (a && !st.pool) {
      if (!st.check(`${Number(a[1]) + 1} ${a[2]} / ${a[3]}`).correct) ok();
      else bad(`${lvl}: accepts a wrong whole number for ${p.answer}`);
      if (a[2] === a[3] || !st.check(`${a[1]} ${a[3]} / ${a[2]}`).correct) ok();
      else bad(`${lvl}: accepts the fraction upside down for ${p.answer}`);
      // the right value in an unfinished form is still not the answer
      const top = Number(a[1]) * Number(a[3]) + Number(a[2]);
      if (!st.check(`${top} / ${a[3]}`).correct) ok();
      else bad(`${lvl}: accepts ${top}/${a[3]} where ${p.answer} was asked for`);
    }
    const fr = String(p.answer).match(/^(\d+)\/(\d+)$/);
    if (fr && !st.pool) {
      if (!st.check(`${Number(fr[1]) * 2} / ${Number(fr[2]) * 2}`).correct) ok();
      else bad(`${lvl}: accepts an unsimplified ${p.answer}`);
    }
    // the maths, re-derived from the question text
    const gv = String(p.given).replace(/^Work out\s+/, '').replace(/\s+\(simplest form\)$/, '').trim();
    const parts = gv.split(/\s([+\u2212×÷])\s/);
    if (parts.length === 3 && [parts[0], parts[2]].every((x) => /^\d+( \d+\/\d+)?$|^\d+\/\d+$/.test(x.trim()))) {
      const x = val(parts[0]), y = val(parts[2]);
      const truth = parts[1] === '+' ? x + y : parts[1] === '×' ? x * y : parts[1] === '÷' ? x / y : x - y;
      if (Math.abs(val(p.answer) - truth) > 1e-9) bad(`${lvl}: "${gv}" claims ${p.answer}, truth ${truth}`); else ok();
    }
    // help on request: the full working must still be behind Hint / why
    if (/[=→]/.test(st.longWay || '')) ok(); else bad(`${lvl}: no worked chain behind the hint for "${p.given}"`);
    if ((st.hint || '').includes(String(p.answer))) ok(); else bad(`${lvl}: the hint does not give the answer`);
  },
  // ---- the Problem Solving ladder actually climbs ----
  // A lesson that gets easier half way through tells the child they have gone
  // backwards. Two separate properties, both easy to break by accident:
  //   1. every plan is non-decreasing in tier;
  //   2. step count never falls as the tier rises — except at 10 → 11, where the
  //      ladder deliberately changes kind (whole-number arithmetic gives way to
  //      decimals, percentages and interpretation, which are harder in fewer steps).
  'solveRamp': () => {
    for (const lvl of ['solve-easy', 'solve-lesson', 'solve-hard', 'solve-exam']) {
      const tiers = W.buildSolveLesson(lvl, 10).map((p) => p.tier);
      if (tiers.length !== 10) { bad(`${lvl}: ${tiers.length} problems, expected 10`); continue; }
      let fell = false;
      for (let i = 1; i < tiers.length; i++) if (tiers[i] < tiers[i - 1]) fell = true;
      if (fell) bad(`${lvl} goes backwards: ${tiers.join(', ')}`); else ok();
      if (tiers[9] > tiers[0]) ok(); else bad(`${lvl} does not climb: starts at ${tiers[0]}, ends at ${tiers[9]}`);
    }
    // Measured, not assumed. Compare the step-count RANGE per tier, not the sampled
    // mean: tiers 7 and 8 both span 2-3 steps, so their means cross each other purely
    // by chance and a mean-based check would fail at random.
    const acc = {};
    for (const lvl of ['solve-easy', 'solve-lesson', 'solve-hard', 'solve-exam']) {
      for (let i = 0; i < 40; i++) W.buildSolveLesson(lvl, 10).forEach((p) => { (acc[p.tier] = acc[p.tier] || []).push(p.steps.length); });
    }
    const lo = (t) => Math.min(...acc[t]), hi = (t) => Math.max(...acc[t]);
    const seen = Object.keys(acc).map(Number).sort((a, b) => a - b);
    for (let i = 1; i < seen.length; i++) {
      const t = seen[i], prev = seen[i - 1];
      if (t === 11 && prev === 10) { ok(); continue; }        // the deliberate change of kind
      if (lo(t) >= lo(prev) && hi(t) >= hi(prev)) ok();
      else bad(`tier ${t} is ${lo(t)}-${hi(t)} steps, below tier ${prev}'s ${lo(prev)}-${hi(prev)} — the ladder dips`);
    } },
  // ---- Problem Solving, tiers 11-17 ----
  // These carry decimals, percentages and unit conversions, so a wrong answer here is
  // far easier to ship than in the whole-number tiers. Each one is re-derived from the
  // QUESTION TEXT, independently of the code that built it.
  'solveHardTiers': () => {
    const F = (s) => Math.round(parseFloat(s) * 100);
    const probs = W.buildSolveLesson('solve-exam', 10);
    for (const q of probs) {
      const g = q.given, A = String(q.answer); let m;
      const claim = (got, want, tier) => {
        if (Math.abs(got - want) > 1e-9) bad(`solve T${tier}: ${g} claims ${A}, truth ${want}`); else ok();
      };
      if ((m = g.match(/costs ([\d.]+) dh and .* costs ([\d.]+) dh\. Mum buys (\d+) of the first and (\d+)/))) {
        claim(F(A), F(m[1]) * +m[3] + F(m[2]) * +m[4], 11);
      } else if ((m = g.match(/It costs ([\d.]+) dh to buy (\d+) .*would (\d+)/))) {
        claim(F(A), F(m[1]) / +m[2] * +m[3], 12);
      } else if ((m = g.match(/(?:are|has) (\d+) (?:chocolates|members|spaces).*?(\d+) of them/))) {
        claim(parseInt(A, 10), Math.round((+m[1] - +m[2]) / +m[1] * 100), 13);
      } else if ((m = g.match(/([\d.]+) (kg|litres|m) .*?(\d+) (g|ml|cm)/))) {
        claim(parseInt(A, 10), Math.round(parseFloat(m[1]) * (m[2] === 'm' ? 100 : 1000)) - +m[3], 14);
      } else if ((m = g.match(/hold (\d+) .* NEEDED for (\d+)/))) {
        claim(parseInt(A, 10), Math.ceil(+m[2] / +m[1]), 15);
      } else if ((m = g.match(/(?:bill is|costs) (\d+) dh, and .*?(\d+)%/))) {
        claim(F(A), Math.round(+m[1] * 100 * (100 + +m[2]) / 100), 16);
      } else if ((m = g.match(/(0\.\d+) are \w+, (\d+)% are/))) {
        claim(parseInt(A, 10), 100 - Math.round(parseFloat(m[1]) * 100) - +m[2], 17);
      } else {
        bad(`solve: no independent check matched "${g}" — a new tier needs one here`);
      }
      // and the final step must accept the answer the problem states
      const last = q.steps[q.steps.length - 1];
      const bare = A.replace(/[^0-9.]/g, '');
      if (last.check(bare).correct || last.check(A).correct) ok();
      else bad(`solve: final step rejects the stated answer ${A} for "${g}"`);
    } },
  // ---- T4 ordering fractions ----
  'orderFractions': () => {
    const val = (s) => { const [a, b] = s.split('/').map(Number); return a / b; };
    const p = W.orderFractions();
    const desc = /biggest first/.test(p.given);
    const given = p.given.split(': ')[1].split(', ');
    const ans = p.answer.split(', ');
    // same set, just rearranged
    if (given.slice().sort().join('|') !== ans.slice().sort().join('|')) {
      bad(`orderFractions: answer is not the same set as the question — ${p.given} => ${p.answer}`); return;
    }
    ok();
    for (let i = 1; i < ans.length; i++) {
      const back = desc ? val(ans[i]) > val(ans[i - 1]) : val(ans[i]) < val(ans[i - 1]);
      if (back) { bad(`orderFractions: ${p.given} => ${p.answer} is out of order`); return; }
    }
    ok();
    // any equivalence the conversion step states must actually be equal
    const conv = p.steps.find((s) => s.key === 'conv');
    if (!conv) { ok(); return; }
    for (const pair of conv.resultText.split(', ')) {
      const [l, r] = pair.split(' = ');
      if (Math.abs(val(l) - val(r)) > 1e-9) { bad(`orderFractions: claims ${pair}, which is false`); return; }
    }
    ok(); },
  // ---- T13 choosing the right average ----
  'whichAverage': () => {
    const p = W.whichAverage();
    const nums = p.given.match(/: ([\d, ]+)\. Which/)[1].split(', ').map(Number);
    if (nums.length !== 5) { bad(`whichAverage: expected 5 values, got ${nums.length}`); return; }
    ok();
    const total = nums.reduce((a, b) => a + b, 0), mean = total / 5;
    const sorted = nums.slice().sort((a, b) => a - b), median = sorted[2];
    const step = (k) => p.steps.find((s) => s.key === k);
    if (!Number.isInteger(mean)) bad(`whichAverage: mean ${mean} is not whole — this level is non-calculator`); else ok();
    if (!step('mean').check(mean).correct) bad(`whichAverage: mean step rejects the true mean ${mean} of ${nums}`); else ok();
    if (!step('median').check(median).correct) bad(`whichAverage: median step rejects the true median ${median} of ${nums}`); else ok();
    if (!step('out').check(sorted[4]).correct) bad(`whichAverage: outlier step rejects ${sorted[4]} in ${nums}`); else ok();
    // the whole point of the question: the outlier must really drag the mean off
    if (!(mean > median)) bad(`whichAverage: mean ${mean} is not above median ${median}, so the median is not the better answer`); else ok();
    if (sorted[4] - sorted[3] < 10) bad(`whichAverage: ${sorted[4]} is not clearly an outlier next to ${sorted[3]}`); else ok(); },

  // ---------- Year 7 COMPUTING: every number a child is asked for, re-derived from the
  // text and the spreadsheet grid actually on screen — never from the generator's own
  // working. Units use 1,000 between steps, as the school's poster does.
  'computing': () => {
    const UNITS = ['bytes', 'KB', 'MB', 'GB', 'TB'];
    const n = (s) => Number(String(s).replace(/,/g, ''));
    const evalExpr = (e) => {
      const t = e.replace(/,/g, '').replace(/×/g, '*').replace(/÷/g, '/');
      if (!/^[\d\s+*/]+$/.test(t)) return NaN;
      return Function(`return (${t});`)();
    };
    const gridCol = (html, col) => {                     // numbers in one column, row 2 down
      const rows = [...String(html).matchAll(/<tr><th>(\d+)<\/th>(.*?)<\/tr>/g)];
      return rows.filter((r) => Number(r[1]) >= (col === 0 ? 1 : 2)).map((r) => [...r[2].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((c) => c[1])[col])
        .filter((v) => v !== undefined && /^-?\d+$/.test(v)).map(Number);
    };
    const gridRows = (html) => [...String(html).matchAll(/<tr><th>(\d+)<\/th>(.*?)<\/tr>/g)]
      .map((r) => ({ row: Number(r[1]), cells: [...r[2].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((c) => c[1]) }));
    const gridCell = (html, col, row) => { const r = gridRows(html).find((x) => x.row === row); return r ? r.cells['ABCDEFG'.indexOf(col)] : undefined; };
    const gridFind = (html, val) => { const hits = []; gridRows(html).forEach((r) => r.cells.forEach((c, j) => { if (c === val) hits.push('ABCDEFG'[j] + r.row); }));
      if (hits.length !== 1) bad(`computing: "${val}" appears ${hits.length} times in the grid — the question is ambiguous`); return hits[0]; };
    const S = W.SUBJECTS.find((s) => s.id === 'y7comp');
    for (const l of S.levels) {
      const p = l.generate();
      for (const st of p.steps) {
        if (st.mode !== 'pick') continue;
        const right = st.pool.filter((v) => st.check(v).correct);
        const at = `computing ${l.id}/${st.key} "${st.prompt}"`;
        let truth = null, m;
        if ((m = st.prompt.match(/((?:\d[\d,]*)(?:\s*[+×÷]\s*\d[\d,]*)+)\s*=\s*\?/))) truth = evalExpr(m[1]);
        else if ((m = st.prompt.match(/(\d[\d,]*) × (\d[\d,]*) MB = \?/))) truth = n(m[1]) * n(m[2]);
        else if ((m = st.prompt.match(/^What is in cell ([A-G])(\d+)\?$/))) {
          const cell = gridCell(p.diagram, m[1], Number(m[2]));
          if (right.length === 1 && right[0] === cell) ok(); else bad(`${at}: accepts [${right}], the grid shows "${cell}"`);
          continue;
        } else if ((m = st.prompt.match(/^Which cell holds "(.+)"\?$/))) {
          const ref = gridFind(p.diagram, m[1]);
          if (right.length === 1 && right[0] === ref) ok(); else bad(`${at}: accepts [${right}], the grid has it in ${ref}`);
          continue;
        } else if ((m = st.prompt.match(/^Which ROW holds (\w+)'s results\?$/))) {
          const ref = gridFind(p.diagram, m[1]);
          if (right.length === 1 && right[0] === ref.slice(1)) ok(); else bad(`${at}: accepts [${right}], the grid has ${m[1]} in ${ref}`);
          continue;
        }
        else if ((m = st.prompt.match(/(\d[\d,]*) (TB|GB|MB|KB) = how many (bytes|KB|MB|GB|TB)\?/))) truth = n(m[1]) * 1000 ** (UNITS.indexOf(m[2]) - UNITS.indexOf(m[3]));
        else if ((m = st.prompt.match(/=SUM\(A1:A4\) = \? \(([\d +]+)\)/))) truth = evalExpr(m[1]);
        else if ((m = st.prompt.match(/^And =(MAX|MIN)\(A1:A4\) = \?/))) { const v = gridCol(p.diagram, 0); truth = m[1] === 'MAX' ? Math.max(...v) : Math.min(...v); }
        else if ((m = st.prompt.match(/^What will =(MAX|MIN)\(B2:B(\d+)\) show\?/))) {
          const v = gridCol(p.diagram, 1);
          if (v.length !== Number(m[2]) - 1) bad(`${at}: grid column B has ${v.length} numbers, range says ${Number(m[2]) - 1}`);
          truth = m[1] === 'MAX' ? Math.max(...v) : Math.min(...v);
        }
        if (truth !== null) {
          if (!Number.isInteger(truth) || truth < 0) bad(`${at}: the true answer ${truth} is not a whole number — not calculator-free`);
          else if (right.length === 1 && n(right[0]) === truth) ok();
          else bad(`${at}: accepts [${right}], truth is ${truth}`);
          continue;
        }
        // decisions that rest on a number
        if ((m = st.prompt.match(/^([\d,]+) MB to save, ([\d,]+) MB free\. Do they all fit\?/))) {
          const want = n(m[1]) < n(m[2]) ? 'Yes, they fit' : 'No, they do not fit';
          if (right[0] === want) ok(); else bad(`${at}: says ${right[0]}`);
        } else if ((m = st.prompt.match(/MORE storage: (\d+) (TB|GB|MB|KB) or ([\d,]+) (bytes|KB|MB|GB|TB)\?/))) {
          const a = n(m[1]) * 1000 ** UNITS.indexOf(m[2]), b = n(m[3]) * 1000 ** UNITS.indexOf(m[4]);
          const want = a > b ? `${m[1]} ${m[2]}` : `${m[3]} ${m[4]}`;
          if (right[0] === want) ok(); else bad(`${at}: says ${right[0]}, truth ${want}`);
        } else if (/turns them into CORRECT information/.test(st.prompt)) {
          const v = p.given.match(/[\d, ]+$/)[0].split(',').map(Number);
          if (right[0] === `The highest test score was ${Math.max(...v)}.`) ok(); else bad(`${at}: says ${right[0]} for ${v}`);
        } else if (/MOST goals scored in one match/.test(st.prompt)) {
          const v = p.given.match(/says: ([\d, ]+)\./)[1].split(',').map(Number);
          if (n(right[0]) === Math.max(...v)) ok(); else bad(`${at}: says ${right[0]} for ${v}`);
        } else if (/^Which sentence is INFORMATION made from this data\?/.test(st.prompt)) {
          const v = p.given.match(/says: ([\d, ]+)\./)[1].split(',').map(Number);
          const num = Number((right[0].match(/(\d+) goals/) || right[0].match(/was (\d+)/) || [])[1]);
          const want = /scored \d+ goals in our last/.test(right[0]) ? v.reduce((s, x) => s + x, 0) : Math.max(...v);
          if (num === want) ok(); else bad(`${at}: "${right[0]}" for ${v}`);
        }
      }
      // the built formula covers exactly the numbers in the grid, and its answer is right
      if (p.data && p.data.kind === 'formula') {
        const v = gridCol(p.diagram, 1);
        if (JSON.stringify(v) === JSON.stringify(p.data.values)) ok(); else bad(`computing ${l.id}: grid ${v} ≠ data ${p.data.values}`);
        const f = p.data.fn, tr = f === 'SUM' ? v.reduce((s, x) => s + x, 0) : f === 'AVERAGE' ? v.reduce((s, x) => s + x, 0) / v.length : f === 'MAX' ? Math.max(...v) : Math.min(...v);
        if (Number.isInteger(tr)) ok(); else bad(`computing ${l.id}: =${f} of ${v} is ${tr}, not a whole number`);
        const last = p.steps[p.steps.length - 1];
        if (last.check(String(tr)).correct || last.check(String(tr).replace(/\B(?=(\d{3})+(?!\d))/g, ',')).correct) ok();
        else bad(`computing ${l.id}: final step rejects the true =${f} ${tr} of ${v}`);
        const b = p.steps[0];
        if (b.check(`=${f}(B2:B${v.length + 1})`).correct) ok(); else bad(`computing ${l.id}: build step rejects =${f}(B2:B${v.length + 1})`);
        if (!b.check(`${f}(B2:B${v.length + 1})`).correct && !b.check(`=${f}(B1:B${v.length + 1})`).correct && !b.check(`=${f}(A2:A${v.length + 1})`).correct) ok();
        else bad(`computing ${l.id}: build step accepts a broken formula`);
      }
    }
  },
};

for (const [name, fn] of Object.entries(CASES)) {
  const before = fails;
  for (let i = 0; i < REPS; i++) fn();
  console.log(`${fails === before ? '✓' : '✗'} ${name}`);
}
console.log(`\n${checks} checks, ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
