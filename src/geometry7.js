/* geometry7.js — Year 7 (KS3) geometry, two topics, step by step.

   Built from the KS3 programme of study (angle facts and notation, parallel lines with
   alternate, corresponding and co-interior angles, the angle sum of a triangle and the
   exterior angle, properties of triangles and quadrilaterals, symmetry, interior and
   exterior angles of polygons), with the school's Topic 5 homework sheets (Corbettmaths
   "Quadrilaterals" and "Angles: Parallel Lines") as the direction of travel, not the
   whole of it.

   The Maths Cup way: one small move per step. A question about an angle in parallel
   lines is never "find x"; it is "what shape do they make?", "so are they equal or do
   they add to 180?", "which reason does the examiner want?", "so x = ?". Every wrong
   option carries its own sentence (diagnosis id 'g7-say'), written here, where we know
   which rule, which angle and which number went wrong.

   Every diagram that is drawn from numbers is drawn TO SCALE, so the angle labelled 64°
   really is 64° on the screen; test/test-geometry7.js measures them. */
(function (root) {
  const W = root.WAC || require('./topics.js');
  const pickStep = W._pickStep, chooseStep = W._chooseStep, shuffle = W._shuffle;
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const DEG = Math.PI / 180;
  const G7 = {};

  /* ================================================================ vectors */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const len = (a) => Math.hypot(a[0], a[1]);
  const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const r1 = (n) => Math.round(n * 10) / 10;
  const norm360 = (a) => ((a % 360) + 360) % 360;
  const mang = (V, P) => Math.atan2(V[1] - P[1], P[0] - V[0]) / DEG;   // screen coords, maths angle
  function measure(V, A, B) {
    const a = sub(A, V), b = sub(B, V);
    return Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) / DEG;
  }
  function intersect(p, r, q, s) { const t = cross(sub(q, p), s) / cross(r, s); return add(p, mul(r, t)); }

  /* ================================================================ drawing kit
     White card (the app puts diagrams on white), so everything is drawn with inline
     colours. Same colour language as the class sheets: green = given, red = find it,
     purple = a stepping-stone angle you work out on the way. */
  const INK = '#12324a', PT = '#1f4e9c', FILL = '#e8f5ec';
  const COL = { given: '#0a7d34', unknown: '#c0392b', step: '#7d3cb5', p: '#1f6fd1', q: '#d35400', letter: '#4a5a6a', plain: '#8a99a8' };
  function Kit(w, h) { this.w = w; this.h = h; this.o = []; this.t = []; this.geo = []; }
  Kit.prototype.line = function (p, q, o) {
    o = o || {};
    this.o.push(`<line x1="${r1(p[0])}" y1="${r1(p[1])}" x2="${r1(q[0])}" y2="${r1(q[1])}" stroke="${o.col || INK}" stroke-width="${o.w || 2.6}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
    return this;
  };
  Kit.prototype.poly = function (pts, o) {
    o = o || {};
    this.o.push(`<polygon points="${pts.map((p) => r1(p[0]) + ',' + r1(p[1])).join(' ')}" fill="${o.fill || FILL}" stroke="${o.col || INK}" stroke-width="${o.w || 2.6}" stroke-linejoin="round"/>`);
    return this;
  };
  Kit.prototype.text = function (p, s, col, size, anchor) {
    this.t.push(`<text x="${r1(p[0])}" y="${r1(p[1])}" font-size="${size || 15}" font-weight="700" fill="${col || PT}" text-anchor="${anchor || 'middle'}" dominant-baseline="central" stroke="#fff" stroke-width="4" paint-order="stroke">${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`);
    return this;
  };
  Kit.prototype.arc = function (V, start, size, o) {
    o = o || {};
    const col = COL[o.kind || 'given'];
    const r = o.r || (size < 38 ? 30 : size > 125 ? 17 : 21);
    const a1 = start * DEG, a2 = (start + size) * DEG;
    const p1 = [V[0] + r * Math.cos(a1), V[1] - r * Math.sin(a1)], p2 = [V[0] + r * Math.cos(a2), V[1] - r * Math.sin(a2)];
    const large = size > 180 ? 1 : 0;
    if (o.wedge) this.o.push(`<path d="M${r1(V[0])} ${r1(V[1])} L${r1(p1[0])} ${r1(p1[1])} A${r} ${r} 0 ${large} 0 ${r1(p2[0])} ${r1(p2[1])} Z" fill="${col}" fill-opacity="0.22"/>`);
    this.o.push(`<path d="M${r1(p1[0])} ${r1(p1[1])} A${r} ${r} 0 ${large} 0 ${r1(p2[0])} ${r1(p2[1])}" fill="none" stroke="${col}" stroke-width="2.6"/>`);
    const lab = o.label;
    if (lab != null && lab !== '') {
      const m = (start + size / 2) * DEG;
      const len = String(lab).length;
      let d = r + 13 + (size < 38 ? 5 : 0) + (len > 4 ? (len - 4) * 3.4 : 0);
      if (len > 5) {
        // an expression such as (8x − 47)° is wide. Its near end sits just outside the arc and the
        // text runs AWAY from the corner, so it cannot lie across the corner or be taken for the angle next door
        const cs = Math.cos(m), sn = Math.sin(m), wd = len * 7.4, anchor = cs > 0.3 ? 'start' : cs < -0.3 ? 'end' : 'middle';
        d = r + 8 + (anchor === 'middle' ? 9 : 0);
        let x = V[0] + d * cs, y = V[1] - d * sn;
        const lo = anchor === 'start' ? 4 : anchor === 'end' ? wd + 4 : wd / 2 + 4, hi = this.w - (anchor === 'start' ? wd + 4 : anchor === 'end' ? 4 : wd / 2 + 4);
        x = Math.min(hi, Math.max(lo, x)); y = Math.min(this.h - 11, Math.max(11, y));
        this.text([x, y], lab, col, null, anchor);
      } else this.text([V[0] + d * Math.cos(m), V[1] - d * Math.sin(m)], lab, col);
    }
    this.geo.push({ V, start, size, label: lab });
    return this;
  };
  Kit.prototype.angle = function (V, A, B, o) {
    let a1 = mang(V, A), a2 = mang(V, B), d = norm360(a2 - a1);
    if (d > 180) { const t = a1; a1 = a2; a2 = t; d = 360 - d; }
    this.arc(V, a1, d, o);
    this.geo[this.geo.length - 1].pts = [V, A, B];
    return this;
  };
  Kit.prototype.right = function (V, A, B) {
    const s = 11, a = mul(unit(sub(A, V)), s), b = mul(unit(sub(B, V)), s);
    const p1 = add(V, a), p2 = add(add(V, a), b), p3 = add(V, b);
    this.o.push(`<path d="M${r1(p1[0])} ${r1(p1[1])} L${r1(p2[0])} ${r1(p2[1])} L${r1(p3[0])} ${r1(p3[1])}" fill="none" stroke="${INK}" stroke-width="1.8"/>`);
    return this;
  };
  Kit.prototype.chevron = function (M, d, n) {
    d = unit(d); const p = [-d[1], d[0]];
    for (let k = 0; k < n; k++) {
      const tip = add(M, mul(d, (k - (n - 1) / 2) * 8 + 4));
      const a = add(add(tip, mul(d, -8)), mul(p, 6)), b = add(add(tip, mul(d, -8)), mul(p, -6));
      this.o.push(`<path d="M${r1(a[0])} ${r1(a[1])} L${r1(tip[0])} ${r1(tip[1])} L${r1(b[0])} ${r1(b[1])}" fill="none" stroke="${PT}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`);
    }
    return this;
  };
  Kit.prototype.ticks = function (M, d, n) {
    d = unit(d); const p = [-d[1], d[0]];
    for (let k = 0; k < n; k++) { const c = add(M, mul(d, (k - (n - 1) / 2) * 5)); this.line(add(c, mul(p, 6)), add(c, mul(p, -6)), { col: '#c0392b', w: 2.4 }); }
    return this;
  };
  Kit.prototype.svg = function (note) {
    if (note) this.t.push(`<text x="${this.w - 6}" y="12" font-size="11" fill="#6b7c8c" text-anchor="end">${note}</text>`);
    return `<svg viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" role="img">${this.o.join('')}${this.t.join('')}</svg>`;
  };

  /* fit raw points (screen style, y down) into a box */
  function fitter(pts, Wd, H, pad) {
    pad = pad == null ? 26 : pad;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((Wd - 2 * pad) / ((x1 - x0) || 1), (H - 2 * pad) / ((y1 - y0) || 1));
    const ox = (Wd - (x1 - x0) * s) / 2, oy = (H - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (p[1] - y0) * s];
  }
  /* a diagram from named points: { pts, lines, arrows, ticks, angles, rights, labels, hide, note } */
  function free(d) {
    const Wd = d.w || 340, H = d.h || 230;
    const names = Object.keys(d.pts), f = fitter(names.map((k) => d.pts[k]), Wd, H, d.pad);
    const P = {}; names.forEach((k) => { P[k] = f(d.pts[k]); });
    const K = new Kit(Wd, H);
    (d.lines || []).forEach((l) => K.line(P[l[0]], P[l[1]]));
    (d.arrows || []).forEach((a) => { const at = a[3] == null ? 0.55 : a[3]; K.chevron(add(P[a[0]], mul(sub(P[a[1]], P[a[0]]), at)), sub(P[a[1]], P[a[0]]), a[2] || 1); });
    (d.ticks || []).forEach((a) => K.ticks(mid(P[a[0]], P[a[1]]), sub(P[a[1]], P[a[0]]), a[2] || 1));
    (d.rights || []).forEach((a) => K.right(P[a[0]], P[a[1]], P[a[2]]));
    (d.angles || []).forEach((a) => K.angle(P[a.at], P[a.from], P[a.to], { label: a.t, kind: a.kind || 'given', wedge: a.wedge }));
    let cen = [0, 0]; names.forEach((k) => { cen = add(cen, P[k]); }); cen = mul(cen, 1 / names.length);
    names.forEach((k) => {
      if ((d.hide || []).includes(k)) return;
      const dir = d.labels && d.labels[k] ? d.labels[k] : unit(sub(P[k], cen));
      K.text(add(P[k], mul(dir, 14)), k, PT);
    });
    return { svg: K.svg(d.note), geo: K.geo, P };
  }

  /* ================================================================ the parallel-line model
     Line 0 and line 1 are parallel; the transversal crosses both. At each crossing the
     four angles are TL, TR, BL, BR: T/B = towards the +t end of the transversal (which
     points from line 1 towards line 0), L/R = towards the -u / +u end of the parallel
     line. TR = BL = theta and TL = BR = 180 - theta. At line 0 the B angles lie BETWEEN
     the parallels; at line 1 the T angles do. */
  const KEYS = ['0TL', '0TR', '0BL', '0BR', '1TL', '1TR', '1BL', '1BR'];
  const OPP = { TL: 'BR', BR: 'TL', TR: 'BL', BL: 'TR' };
  const angleAt = (theta, pos) => (pos === 'TR' || pos === 'BL' ? theta : 180 - theta);
  const valueOf = (theta, key) => angleAt(theta, key.slice(1));
  function relation(a, b) {
    const ai = +a[0], bi = +b[0], ap = a.slice(1), bp = b.slice(1);
    if (ai === bi) return ap === bp ? 'same' : OPP[ap] === bp ? 'vertical' : 'straight';
    const top = ai === 0 ? ap : bp, bot = ai === 0 ? bp : ap;
    if (top === bot) return 'corresponding';
    if ((top === 'BL' && bot === 'TR') || (top === 'BR' && bot === 'TL')) return 'alternate';
    if ((top === 'BL' && bot === 'TL') || (top === 'BR' && bot === 'TR')) return 'cointerior';
    return 'twostep';
  }
  const isInside = (key) => (key[0] === '0' ? key[1] === 'B' : key[1] === 'T');
  const posStart = (phi, th, pos) => phi + ({ TR: 0, TL: th, BL: 180, BR: 180 + th })[pos];
  function pairOf(rel) {
    for (let g = 0; g < 500; g++) { const a = pick(KEYS), b = pick(KEYS); if (relation(a, b) === rel) return [a, b]; }
    throw new Error('no pair for ' + rel);
  }
  /* sp: { phi, gap, names:[l0-,l0+,l1-,l1+], theta, labels:{key:{t,kind,wedge}}, ends, pts } */
  function parallel(sp) {
    const Wd = 340, H = 230, cx = Wd / 2, cy = H / 2;
    const phi = sp.phi || 0, gap = sp.gap || 92, L = 160, th = sp.theta;
    const u = [Math.cos(phi * DEG), Math.sin(phi * DEG)], n = [-u[1], u[0]];
    const S = (p) => [cx + p[0], cy - p[1]], sd = (v) => [v[0], -v[1]];
    const K = new Kit(Wd, H);
    const c = [mul(n, gap / 2), mul(n, -gap / 2)], names = sp.names || [];
    for (let i = 0; i < 2; i++) {
      const a = add(c[i], mul(u, -L)), b = add(c[i], mul(u, L));
      K.line(S(a), S(b));
      K.chevron(S(add(c[i], mul(u, L * 0.6))), sd(u), 1);
      if (names[2 * i]) K.text(S(add(a, mul(u, -12))), names[2 * i]);
      if (names[2 * i + 1]) K.text(S(add(b, mul(u, 12))), names[2 * i + 1]);
    }
    const t = [Math.cos((phi + th) * DEG), Math.sin((phi + th) * DEG)], k = (gap / 2) / Math.sin(th * DEG);
    const P = [mul(t, k), mul(t, -k)], ext = 56;
    K.line(S(add(P[0], mul(t, ext))), S(add(P[1], mul(t, -ext))));
    const used = {};
    Object.keys(sp.labels || {}).forEach((key) => {
      const lab = typeof sp.labels[key] === 'string' ? { t: sp.labels[key] } : sp.labels[key];
      const i = +key[0], pos = key.slice(1); used[key] = 1;
      K.arc(S(P[i]), posStart(phi, th, pos), angleAt(th, pos), { label: lab.t, kind: lab.kind || 'given', wedge: lab.wedge });
      K.geo[K.geo.length - 1].value = angleAt(th, pos);
    });
    if (sp.reflex) {   // the angle that goes the long way round one position: 360° minus the angle there
      const i = +sp.reflex.key[0], pos = sp.reflex.key.slice(1), inner = angleAt(th, pos);
      K.arc(S(P[i]), posStart(phi, th, pos) + inner, 360 - inner, { label: sp.reflex.t, kind: 'given', r: 31 });
    }
    [0, 1].forEach((i) => {
      if (!sp.pts || !sp.pts[i]) return;
      const free_ = ['BR', 'TL', 'BL', 'TR'].filter((p) => !used[i + p])[0] || 'BR';
      const m = (posStart(phi, th, free_) + angleAt(th, free_) / 2) * DEG;
      K.text(S(add(P[i], [15 * Math.cos(m), 15 * Math.sin(m)])), sp.pts[i]);
    });
    if (sp.ends) { if (sp.ends[0]) K.text(S(add(P[0], mul(t, ext + 12))), sp.ends[0]); if (sp.ends[1]) K.text(S(add(P[1], mul(t, -ext - 12))), sp.ends[1]); }
    return { svg: K.svg(sp.note), geo: K.geo };
  }
  function niceTheta() { let t; do { t = rand(38, 142); } while (Math.abs(t - 90) < 10); return t; }
  const PHIS = [0, 0, 0, 0, -18, 16, 70, -62];

  /* ================================================================ words */
  const RS = {
    corr: 'Corresponding angles are equal',
    alt: 'Alternate angles are equal',
    coint: 'Co-interior angles add up to 180°',
    vert: 'Vertically opposite angles are equal',
    line: 'Angles on a straight line add up to 180°',
    point: 'Angles around a point add up to 360°',
    tri: 'Angles in a triangle add up to 180°',
    quad: 'Angles in a quadrilateral add up to 360°',
    iso: 'Base angles of an isosceles triangle are equal',
  };
  const WHERE = {
    corr: 'in the SAME POSITION at each crossing (they make an F)',
    alt: 'BETWEEN the parallel lines, on OPPOSITE sides of the slanted line (they make a Z)',
    coint: 'BETWEEN the parallel lines, on the SAME side of the slanted line (they make a C)',
    vert: 'opposite each other where two lines cross (an X)',
    line: 'side by side on one straight line',
    point: 'all the way round one point',
    tri: 'the three angles inside one triangle',
    quad: 'the four angles inside a four-sided shape',
    iso: 'the two angles at the bottom of a triangle with two equal sides',
  };
  const EQUAL = { corr: 1, alt: 1, vert: 1, iso: 1 };
  const REL2 = { corresponding: 'corr', alternate: 'alt', cointerior: 'coint', vertical: 'vert', straight: 'line' };
  const SHAPE = { corr: 'an F (corresponding)', alt: 'a Z (alternate)', coint: 'a C (co-interior)', vert: 'an X (vertically opposite)', line: 'a straight line (next to each other)' };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ================================================================ step helpers */
  const say = (msg) => ({ correct: false, id: 'g7-say', ctx: { msg } });
  /* a choice step. options: the cards; answer: the right one; wrong: { card: sentence } */
  function oStep(o) {
    const pool = [...new Set(o.options.map(String))];
    if (!pool.includes(String(o.answer))) pool.push(String(o.answer));
    return pickStep({
      key: o.key, prompt: o.prompt, hint: o.hint, why: o.why, longWay: o.longWay,
      resultText: o.resultText, expected: [String(o.answer)], pool, isAnswer: !!o.isAnswer,
      diagnose: (v) => say((o.wrong && o.wrong[v]) || o.miss || `Not “${v}”. ${o.hint}`),
    });
  }
  /* a number step: the answer, the likely slips (each with its sentence), then a couple of
     near misses so the cards don't give the answer away */
  function nStep(o) {
    const a = o.answer, traps = o.traps || {};
    const pool = [a];
    Object.keys(traps).map(Number).forEach((v) => { if (v > 0 && !pool.includes(v) && pool.length < 4) pool.push(v); });
    [10, -10, 20, -20, 5, 1, -1].forEach((d) => { const v = a + d; if (pool.length < 4 && v > 0 && !pool.includes(v)) pool.push(v); });
    return pickStep({
      key: o.key, prompt: o.prompt, hint: o.hint, why: o.why, longWay: o.longWay,
      resultText: o.resultText, expected: [String(a)], pool: pool.map(String), isAnswer: !!o.isAnswer,
      diagnose: (v) => say(traps[v] || `Not ${v}. ${o.expr ? `${o.expr} = ${a}.` : o.hint}`),
    });
  }
  /* the slips that go with each rule */
  function trapsFor(rule, given, answer) {
    const t = {};
    if (EQUAL[rule]) {
      t[180 - given] = `You did 180 − ${given}. But ${RS[rule].toLowerCase()}: nothing to take away, just copy the ${given}°.`;
      t[360 - given] = `These two are equal, they do not add to 360°. Copy the ${given}°.`;
    } else if (rule === 'coint' || rule === 'line') {
      t[given] = `You copied the ${given}°, but these two are NOT equal. ${RS[rule]}, so it is 180 − ${given}.`;
      t[360 - given] = `Use 180, not 360: ${RS[rule].toLowerCase()}.`;
    }
    delete t[answer];
    return t;
  }
  function shapeStep(key, rule, prompt, given) {
    const opts = ['corr', 'alt', 'coint', 'vert', 'line'];
    const wrong = {};
    opts.forEach((k) => { if (k !== rule) wrong[SHAPE[k]] = `${cap(SHAPE[k])} is for angles ${WHERE[k]}. These two are ${WHERE[rule]}.`; });
    return oStep({ key, prompt, options: opts.map((k) => SHAPE[k]), answer: SHAPE[rule], wrong,
      hint: `Put your finger on the ${given} and trace along the lines to the other angle. They are ${WHERE[rule]}.`,
      why: `Corresponding angles make an F, alternate angles make a Z, co-interior angles make a C. The letter can be back to front, upside down or stretched: it is still that letter. (Your CGP book calls co-interior angles “allied angles”, and calls vertically opposite angles just “opposite angles”. Same rules, different names.)`,
      resultText: `${cap(SHAPE[rule])}` });
  }
  function reasonStep(key, rule, prompt, pool) {
    const keys = pool || ['corr', 'alt', 'coint', 'vert', 'line'];
    const opts = keys.includes(rule) ? keys : keys.concat([rule]);
    const wrong = {};
    opts.forEach((k) => { if (k !== rule) wrong[RS[k]] = `“${RS[k]}” is the rule for angles ${WHERE[k]}. Here the angles are ${WHERE[rule]}, so the reason is: ${RS[rule]}.`; });
    return oStep({ key, prompt: prompt || 'Which reason would you write in the exam?', options: opts.map((k) => RS[k]), answer: RS[rule], wrong,
      hint: `The angles are ${WHERE[rule]}.`,
      why: `In an exam “give a reason” is a mark of its own. Write the whole rule with its proper name. “Z angles” or “F angles” get no mark. (The CGP book says “allied angles add up to 180°” and “opposite angles are equal”: those count too.)`,
      resultText: RS[rule] });
  }

  /* ======================================================================== ANGLES */

  /* ---- 1. Naming angles: ∠ABC (KS3 notation) ---- */
  function angNotation() {
    const quad = Math.random() < 0.5;
    const raw = quad ? [[40, 190], [300, 210], [270, 40], [90, 60]] : [[40, 200], [300, 190], [150, 30]];
    const names = quad ? shuffle(['A', 'B', 'C', 'D']) : shuffle(['P', 'Q', 'R']);
    if (quad) names.sort(); // A,B,C,D round the shape, the way books letter them
    const marks = quad ? ['p', 'q', 'r', 's'] : ['p', 'q', 'r'];
    const n = raw.length, v = rand(0, n - 1), aN = names[(v + n - 1) % n], bN = names[v], cN = names[(v + 1) % n];
    const pts = {}; raw.forEach((p, i) => { pts[names[i]] = p; });
    const angles = raw.map((_, i) => ({ at: names[i], from: names[(i + n - 1) % n], to: names[(i + 1) % n], t: marks[i], kind: 'letter' }));
    const d = free({ pts, lines: raw.map((_, i) => [names[i], names[(i + 1) % n]]), angles });
    const asked = Math.random() < 0.5 ? `∠${aN}${bN}${cN}` : `∠${cN}${bN}${aN}`;
    const arms = `${bN}${aN} and ${bN}${cN}`;
    const armWrong = [`${aN}${cN} and ${bN}${aN}`, `${aN}${bN} and ${aN}${cN}`, `${cN}${aN} and ${cN}${bN}`];
    const markAt = marks[v];
    const markWrong = {};
    marks.forEach((m, i) => { if (m !== markAt) markWrong[m] = `${m} is at corner ${names[i]}. ${asked} is at corner ${bN}, the middle letter.`; });
    return {
      subject: 'y7ang', sig: `not:${asked}:${quad}`, given: `Which angle is ${asked}?`, diagram: d.svg, answer: markAt,
      steps: [
        oStep({ key: 'vertex', prompt: `${asked}: which letter is the CORNER where the angle is?`, options: names, answer: bN,
          wrong: Object.fromEntries(names.filter((x) => x !== bN).map((x) => [x, `The corner is always the MIDDLE letter. In ${asked} the middle letter is ${bN}.`])),
          hint: `Three letters: start, CORNER, end. The middle one is the corner.`,
          why: `KS3 names an angle with three letters. The middle letter is the corner (the vertex). The other two letters tell you which two lines make the angle.`,
          resultText: `the corner is ${bN}` }),
        oStep({ key: 'arms', prompt: `The angle is made by two lines that meet at ${bN}. Which two?`, options: shuffle([arms, ...armWrong]), answer: arms,
          wrong: Object.fromEntries(armWrong.map((x) => [x, `Both lines must start at the corner ${bN}: one goes to ${aN}, the other to ${cN}.`])),
          hint: `Both lines start at ${bN}: ${bN}${aN} and ${bN}${cN}.`,
          why: `${asked} is the gap between the line from ${bN} to ${aN} and the line from ${bN} to ${cN}.`,
          resultText: `between ${arms}` }),
        oStep({ key: 'mark', prompt: `So which marked angle is ${asked}?`, options: marks, answer: markAt, wrong: markWrong,
          hint: `Find corner ${bN} on the diagram. The angle there is ${markAt}.`,
          why: `${asked} is the angle at ${bN}, between ${bN}${aN} and ${bN}${cN}.`,
          longWay: `${asked}\nmiddle letter = ${bN} (the corner)\nlines ${arms}\nso it is the angle marked ${markAt}`,
          resultText: `${asked} is ${markAt}`, isAnswer: true }),
      ],
    };
  }

  /* ---- 2. Line, point, vertically opposite ---- */
  function rayAt(O, deg, L) { return [O[0] + L * Math.cos(deg * DEG), O[1] - L * Math.sin(deg * DEG)]; }
  function angFacts() {
    const kind = pick(['line', 'line', 'point', 'vert', 'right']);
    if (kind === 'right') {
      const a = rand(15, 75), x = 90 - a;
      const K = new Kit(260, 200), O = [60, 170];
      K.line(O, [240, 170]); K.line(O, [60, 20]); K.line(O, rayAt(O, a, 150)); K.right(O, [240, 170], [60, 20]);
      K.arc(O, 0, a, { label: `${a}°`, r: 34 }); K.arc(O, a, x, { label: 'x', kind: 'unknown', r: 34 });
      return {
        subject: 'y7ang', sig: `fr:${a}`, given: 'The two lines are perpendicular (the little square). Find x.', diagram: K.svg(), answer: `${x}°`, geo: K.geo,
        steps: [
          oStep({ key: 'sq', prompt: 'What does the little square in the corner tell you?', options: ['The corner is a right angle: 90°', 'The angle is 180°', 'The two angles are equal'], answer: 'The corner is a right angle: 90°',
            wrong: { 'The angle is 180°': '180° is a straight line. The little square means a right angle: 90°.', 'The two angles are equal': 'The square says nothing about equal angles. It means the whole corner is 90°.' },
            hint: 'Perpendicular lines meet at 90°, shown by the little square.', why: 'Perpendicular lines meet at a right angle. The book shows it with a little square.', resultText: 'the whole corner is 90°' }),
          nStep({ key: 'x', prompt: `Angles within a right angle add up to 90°. So x = 90 − ${a} = ?`, answer: x, traps: { [180 - a]: 'Use 90, not 180: this is a right angle, not a straight line.', [a]: 'x is the other part of the right angle, not the same size.' },
            hint: `90 − ${a} = ${x}.`, why: 'Angles within a right angle add up to 90°.', longWay: `${a} + x = 90\nx = 90 − ${a} = ${x}°`, resultText: `x = ${x}°`, expr: `90 − ${a}`, isAnswer: true }),
        ],
      };
    }
    if (kind === 'vert') {
      const a = rand(30, 150);
      if (Math.abs(a - 90) < 6) return angFacts();
      const K = new Kit(300, 200), O = [150, 100];
      const d1 = rand(10, 30), d2 = d1 + a;
      K.line(rayAt(O, d1, 110), rayAt(O, d1 + 180, 110)); K.line(rayAt(O, d2, 110), rayAt(O, d2 + 180, 110));
      K.arc(O, d1, a, { label: `${a}°` }); K.arc(O, d1 + 180, a, { label: 'x', kind: 'unknown' });
      return {
        subject: 'y7ang', sig: `fv:${a}`, given: 'Two straight lines cross. Find x.', diagram: K.svg(), answer: `${a}°`, geo: K.geo,
        steps: [
          reasonStep('fact', 'vert', 'Which angle fact links x and the ' + a + '°?', ['line', 'point', 'vert', 'tri']),
          nStep({ key: 'x', prompt: `Vertically opposite angles are equal. So x = ?`, answer: a, traps: trapsFor('vert', a, a),
            hint: `x is straight across the X from ${a}°, so x = ${a}°.`, why: `Where two straight lines cross, the angles facing each other across the crossing are always equal.`,
            longWay: `x and ${a}° are vertically opposite\nVertically opposite angles are equal\nx = ${a}°`, resultText: `x = ${a}°`, expr: `the same as ${a}`, isAnswer: true }),
        ],
      };
    }
    const total = kind === 'line' ? 180 : 360;
    const parts = kind === 'line' ? (Math.random() < 0.5 ? 2 : 3) : 3;
    let angs;
    for (;;) {
      angs = [];
      let left = total;
      for (let i = 0; i < parts - 1; i++) { const v = rand(25, Math.min(140, left - 25 * (parts - 1 - i))); angs.push(v); left -= v; }
      angs.push(left);
      if (angs.every((v) => v >= 22 && v <= (kind === 'line' ? 150 : 175))) break;
    }
    const xi = rand(0, parts - 1);
    const K = new Kit(300, kind === 'line' ? 170 : 220), O = kind === 'line' ? [150, 130] : [150, 110];
    let start = kind === 'line' ? 0 : rand(0, 40);
    if (kind === 'line') K.line([20, 130], [280, 130]);
    const dirs = [start]; angs.forEach((v) => dirs.push(dirs[dirs.length - 1] + v));
    (kind === 'line' ? dirs.slice(1, -1) : dirs.slice(0, -1)).forEach((dd) => K.line(O, rayAt(O, dd, kind === 'line' ? 110 : 95)));
    angs.forEach((v, i) => K.arc(O, dirs[i], v, { label: i === xi ? 'x' : `${v}°`, kind: i === xi ? 'unknown' : 'given' }));
    const known = angs.filter((_, i) => i !== xi), sumK = known.reduce((a, b) => a + b, 0), x = angs[xi];
    const rule = kind === 'line' ? 'line' : 'point';
    const steps = [
      reasonStep('fact', rule, 'Which angle fact do you need?', ['line', 'point', 'vert', 'tri']),
      nStep({ key: 'total', prompt: `So all the angles together make how many degrees?`, answer: total, traps: { [total === 180 ? 360 : 180]: total === 180 ? '360° is a full turn round a point. These angles only fill a straight line: half a turn, 180°.' : '180° is only half a turn. These go all the way round the point: 360°.', 90: '90° is a right angle, only a quarter turn.' },
        hint: kind === 'line' ? 'A straight line is half a full turn.' : 'All the way round is a full turn.', why: kind === 'line' ? 'A straight line is half a turn: 180°.' : 'A full turn is 360°.', resultText: `they make ${total}°`, expr: kind === 'line' ? 'a straight line' : 'a full turn' }),
    ];
    if (known.length > 1) steps.push(nStep({ key: 'known', prompt: `Add up the angles you know: ${known.join(' + ')} = ?`, answer: sumK, hint: `${known.join(' + ')} = ${sumK}.`,
      why: 'Total what you know first, then see what is left for x.', resultText: `known = ${sumK}°`, expr: known.join(' + ') }));
    steps.push(nStep({ key: 'x', prompt: `x is what is left: ${total} − ${sumK} = ?`, answer: x,
      traps: { [sumK]: `That is the angles you already know. x is what is LEFT: ${total} − ${sumK}.`, [Math.abs(360 - total - sumK) || 1]: `Use ${total}.` },
      hint: `${total} − ${sumK} = ${x}.`, why: `Everything must make ${total}°, so x is the part still missing.`,
      longWay: `${RS[rule]}\n${known.length > 1 ? known.join(' + ') + ' = ' + sumK + '\n' : ''}x = ${total} − ${sumK} = ${x}°`, resultText: `x = ${x}°`, expr: `${total} − ${sumK}`, isAnswer: true }));
    return { subject: 'y7ang', sig: `f${kind}:${angs.join(',')}:${xi}`, given: kind === 'line' ? 'Angles on a straight line. Find x.' : 'Angles around a point. Find x.', diagram: K.svg(), answer: `${x}°`, geo: K.geo, steps };
  }

  /* ---- 3. Triangles: angle sum, the exterior angle, isosceles ---- */
  function triPts(a, b) { // base angles a (left) and b (right), base on y = 190
    const A = [50, 190], B = [290, 190];
    const C = intersect(A, [Math.cos(a * DEG), -Math.sin(a * DEG)], B, [-Math.cos(b * DEG), -Math.sin(b * DEG)]);
    return { A, B, C };
  }
  function angTriangle() {
    const kind = pick(['sum', 'ext', 'ext', 'iso', 'isoB']);
    if (kind === 'isoB') {
      const base = rand(30, 75), apex = 180 - 2 * base;
      const { A, B, C } = triPts(base, base);
      const d = free({ pts: { A, B, C }, hide: ['A', 'B', 'C'], lines: [['A', 'B'], ['B', 'C'], ['C', 'A']], ticks: [['A', 'C', 1], ['B', 'C', 1]],
        angles: [{ at: 'A', from: 'B', to: 'C', t: `${base}°` }, { at: 'B', from: 'A', to: 'C', t: 'j', kind: 'step' }, { at: 'C', from: 'A', to: 'B', t: 'k', kind: 'unknown' }] });
      return {
        subject: 'y7ang', sig: `tib:${base}`, given: 'An isosceles triangle (the marked sides are equal). Find j, then the top angle k.', diagram: d.svg, answer: `${apex}°`, geo: d.geo,
        steps: [
          nStep({ key: 'j', prompt: `The triangle is isosceles, so j is the same size as which angle? So j = ?`, answer: base, traps: { [apex]: 'j is a base angle: it matches the other base angle.', [180 - base]: 'Equal sides give EQUAL base angles. Copy it.' },
            hint: `j matches the ${base}° (both at the ends of the unmarked side).`, why: RS.iso + '.', resultText: `j = ${base}°`, expr: `the same as ${base}` }),
          nStep({ key: 'two', prompt: `Add the two base angles: ${base} + ${base} = ?`, answer: 2 * base, hint: `${base} + ${base} = ${2 * base}.`, why: 'Total the angles you know.', resultText: `${2 * base}°`, expr: `${base} + ${base}` }),
          nStep({ key: 'k', prompt: `Angles in a triangle add up to 180°. So k = 180 − ${2 * base} = ?`, answer: apex, traps: { [180 - base]: `Take BOTH base angles away: 180 − ${2 * base}.` },
            hint: `180 − ${2 * base} = ${apex}.`, why: RS.tri + '.', longWay: `j = ${base}° (isosceles)\n${base} + ${base} + k = 180\nk = 180 − ${2 * base} = ${apex}°`, resultText: `k = ${apex}°`, expr: `180 − ${2 * base}`, isAnswer: true }),
        ],
      };
    }
    if (kind === 'iso') {
      const apex = 2 * rand(10, 50), base = (180 - apex) / 2;
      const { A, B, C } = triPts(base, base);
      const d = free({ pts: { A, B, C }, hide: ['A', 'B', 'C'], lines: [['A', 'B'], ['B', 'C'], ['C', 'A']], ticks: [['A', 'C', 1], ['B', 'C', 1]],
        angles: [{ at: 'C', from: 'A', to: 'B', t: `${apex}°` }, { at: 'A', from: 'B', to: 'C', t: 'x', kind: 'unknown' }] });
      return {
        subject: 'y7ang', sig: `ti:${apex}`, given: 'An isosceles triangle (the marked sides are equal). Find x.', diagram: d.svg, answer: `${base}°`, geo: d.geo,
        steps: [
          oStep({ key: 'which', prompt: 'Two sides are marked equal. Which two angles are equal?', options: ['The two angles at the bottom', 'The top angle and x', 'All three angles'], answer: 'The two angles at the bottom',
            wrong: { 'The top angle and x': 'The equal angles are the ones at the ENDS of the unmarked side: the two at the bottom.', 'All three angles': 'Only an equilateral triangle has three equal angles. Here just two sides are equal.' },
            hint: 'The equal angles sit at the two ends of the side that is NOT marked.', why: RS.iso + '. They are the angles at the ends of the third side.', resultText: 'the two base angles are equal' }),
          nStep({ key: 'left', prompt: `All three add to 180°. Take away the top: 180 − ${apex} = ?`, answer: 180 - apex, hint: `180 − ${apex} = ${180 - apex}.`, why: 'That is what the two bottom angles share.', resultText: `${180 - apex}° for the two base angles`, expr: `180 − ${apex}` }),
          nStep({ key: 'x', prompt: `They share it equally: ${180 - apex} ÷ 2 = ?`, answer: base, traps: { [180 - apex]: 'That is both base angles together. They are equal, so halve it.', [apex]: 'x is a base angle, not the top one.' },
            hint: `${180 - apex} ÷ 2 = ${base}.`, why: 'The two base angles are equal, so each gets half.', longWay: `180 − ${apex} = ${180 - apex}\n${180 - apex} ÷ 2 = ${base}°`, resultText: `x = ${base}°`, expr: `${180 - apex} ÷ 2`, isAnswer: true }),
        ],
      };
    }
    const a = rand(35, 80), b = rand(35, 80), c = 180 - a - b;
    const { A, B, C } = triPts(a, b);
    if (kind === 'sum') {
      const d = free({ pts: { A, B, C }, hide: ['A', 'B', 'C'], lines: [['A', 'B'], ['B', 'C'], ['C', 'A']],
        angles: [{ at: 'A', from: 'B', to: 'C', t: `${a}°` }, { at: 'B', from: 'A', to: 'C', t: `${b}°` }, { at: 'C', from: 'A', to: 'B', t: 'x', kind: 'unknown' }] });
      return {
        subject: 'y7ang', sig: `ts:${a},${b}`, given: 'Find the missing angle x in the triangle.', diagram: d.svg, answer: `${c}°`, geo: d.geo,
        steps: [
          reasonStep('fact', 'tri', 'Which fact do you need?', ['tri', 'quad', 'line', 'point']),
          nStep({ key: 'known', prompt: `Add the two angles you know: ${a} + ${b} = ?`, answer: a + b, hint: `${a} + ${b} = ${a + b}.`, why: 'Total what you know first.', resultText: `${a + b}°`, expr: `${a} + ${b}` }),
          nStep({ key: 'x', prompt: `x = 180 − ${a + b} = ?`, answer: c, traps: { [360 - a - b]: 'Triangles add to 180°, not 360°.', [a + b]: 'That is the two you know. x is what is left.' },
            hint: `180 − ${a + b} = ${c}.`, why: RS.tri + '.', longWay: `${a} + ${b} = ${a + b}\nx = 180 − ${a + b} = ${c}°`, resultText: `x = ${c}°`, expr: `180 − ${a + b}`, isAnswer: true }),
        ],
      };
    }
    // exterior angle: extend the base past B
    const E = add(B, [70, 0]), ext = 180 - b;
    const d = free({ pts: { A, B, C, E }, hide: ['A', 'B', 'C', 'E'], lines: [['A', 'E'], ['B', 'C'], ['C', 'A']],
      angles: [{ at: 'A', from: 'B', to: 'C', t: `${a}°` }, { at: 'C', from: 'A', to: 'B', t: `${c}°` }, { at: 'B', from: 'E', to: 'C', t: 'x', kind: 'unknown' }, { at: 'B', from: 'A', to: 'C', t: 'y', kind: 'step' }] });
    return {
      subject: 'y7ang', sig: `te:${a},${c}`, given: 'The bottom side has been extended. Find the outside angle x.', diagram: d.svg, answer: `${ext}°`, geo: d.geo,
      steps: [
        oStep({ key: 'plan', prompt: 'x is outside the triangle. What do we find first?', options: ['y, the third angle inside the triangle', 'x straight away, by adding 180', 'The angle around the point'], answer: 'y, the third angle inside the triangle',
          wrong: { 'x straight away, by adding 180': 'There is no rule that links x to the two angles directly YET. Find y first: it sits next to x.', 'The angle around the point': 'x and y are on a straight line, not round a point.' },
          hint: 'y is inside the triangle and right next to x. Find y, then x.', why: 'A stepping-stone angle: y links to the triangle rule AND to x.', resultText: 'find y first' }),
        nStep({ key: 'y', prompt: `y = 180 − ${a} − ${c} = ?  (angles in a triangle)`, answer: b, traps: { [a + c]: `That is ${a} + ${c}. Take it away from 180.` },
          hint: `180 − ${a} − ${c} = ${b}.`, why: RS.tri + '.', resultText: `y = ${b}°`, expr: `180 − ${a} − ${c}` }),
        reasonStep('link', 'line', 'Now, how are x and y linked?', ['line', 'vert', 'tri', 'alt']),
        nStep({ key: 'x', prompt: `x = 180 − ${b} = ?`, answer: ext, traps: trapsFor('line', b, ext),
          hint: `180 − ${b} = ${ext}.`, why: `x and y sit on a straight line. Notice: x = ${a} + ${c}. The outside angle of a triangle always equals the two opposite inside angles added together.`,
          longWay: `y = 180 − ${a} − ${c} = ${b}° (triangle)\nx = 180 − ${b} = ${ext}° (straight line)\nShortcut: x = ${a} + ${c} = ${ext}°`, resultText: `x = ${ext}°`, expr: `180 − ${b}`, isAnswer: true }),
      ],
    };
  }

  /* ---- 4. Spot the pair: inside? same side? which letter? ---- */
  function parSpot() {
    const rel = pick(['corresponding', 'corresponding', 'alternate', 'cointerior']);
    const th = niceTheta(), phi = pick([0, 0, 0, -16, 18]);
    const [a, b] = pairOf(rel);
    const labels = { [a]: { t: 'p', kind: 'p', wedge: true }, [b]: { t: 'q', kind: 'q', wedge: true } };
    const d = parallel({ phi, theta: th, labels });
    const inside = rel === 'corresponding' ? 'One between them, one outside' : 'Both between the parallel lines';
    const rk = REL2[rel];
    const steps = [
      oStep({ key: 'where', prompt: 'Look at the gap between the two arrowed lines. Where are p and q?', options: ['Both between the parallel lines', 'One between them, one outside', 'Both outside the parallel lines'], answer: inside,
        wrong: { 'Both between the parallel lines': 'Look again: one of them is outside the gap (above the top line or below the bottom one).', 'One between them, one outside': 'Look again: both are in the gap between the two arrowed lines.', 'Both outside the parallel lines': rel === 'corresponding' ? 'One of them is inside the gap.' : 'Both are inside the gap between the arrowed lines.' },
        hint: '“Between” means in the gap between the two lines with arrows.', why: 'Alternate and co-interior angles are always BETWEEN the parallel lines. Corresponding angles are one in, one out.', resultText: inside.toLowerCase() }),
    ];
    if (rel === 'corresponding') {
      steps.push(oStep({ key: 'pos', prompt: 'Slide p along the slanted line to the other crossing. Does it land exactly on q?', options: ['Yes, same position', 'No, a different position'], answer: 'Yes, same position',
        wrong: { 'No, a different position': 'Check: both are on the same side of their parallel line and the same side of the slanted line. Same position.' },
        hint: 'Is q above-right (or below-left…) at its crossing, just like p at its crossing?', why: 'Angles in the same position at each crossing are corresponding.', resultText: 'same position at each crossing' }));
    } else {
      const same = rel === 'cointerior' ? 'Same side' : 'Opposite sides';
      steps.push(oStep({ key: 'side', prompt: 'Now look at the slanted line. Are p and q on the same side of it, or on opposite sides?', options: ['Same side', 'Opposite sides'], answer: same,
        wrong: { 'Same side': 'One is left of the slanted line and one is right: opposite sides.', 'Opposite sides': 'Both are on the same side of the slanted line.' },
        hint: 'Imagine standing on the slanted line. Are both angles on your left (or both on your right)?', why: 'Between the lines + same side = co-interior (C). Between the lines + opposite sides = alternate (Z).', resultText: same.toLowerCase() }));
    }
    steps.push(shapeStep('shape', rk, 'So which shape do p and q make?', 'p'));
    const finals = { corr: 'Corresponding, so they are equal', alt: 'Alternate, so they are equal', coint: 'Co-interior, so they add up to 180°' };
    const fopts = [finals.corr, finals.alt, finals.coint, 'Vertically opposite, so they are equal'];
    steps.push(oStep({ key: 'name', prompt: 'So p and q are…', options: fopts, answer: finals[rk],
      wrong: Object.fromEntries(fopts.filter((f) => f !== finals[rk]).map((f) => [f, `Not quite. p and q are ${WHERE[rk]}: ${RS[rk].toLowerCase()}.`])),
      hint: `${cap(SHAPE[rk])}.`, why: RS[rk] + '.', longWay: `p and q are ${WHERE[rk]}\n${RS[rk]}`, resultText: finals[rk], isAnswer: true }));
    return { subject: 'y7ang', sig: `sp:${a}${b}:${th}`, given: 'The arrowed lines are parallel. What kind of pair are p and q?', diagram: d.svg, answer: finals[rk], steps };
  }

  /* ---- 5–8. One rule: find x (corresponding / alternate / co-interior / mixed) ---- */
  function parOne(only) {
    const rel = only || pick(['corresponding', 'alternate', 'cointerior', 'vertical', 'straight', 'corresponding', 'alternate', 'cointerior']);
    const th = niceTheta(), phi = pick(PHIS);
    const [g, x] = pairOf(rel);
    const gv = valueOf(th, g), xv = valueOf(th, x), rk = REL2[rel];
    const d = parallel({ phi, theta: th, labels: { [g]: `${gv}°`, [x]: { t: 'x', kind: 'unknown' } } });
    const steps = [
      shapeStep('shape', rk, `Trace from the ${gv}° to x along the lines. What shape do they make?`, `${gv}°`),
      reasonStep('reason', rk, 'Which reason goes with that shape?'),
    ];
    if (EQUAL[rk]) {
      steps.push(nStep({ key: 'x', prompt: `They are equal. So x = ?`, answer: xv, traps: trapsFor(rk, gv, xv),
        hint: `x is the same as ${gv}°.`, why: RS[rk] + '.', longWay: `x and ${gv}° make ${SHAPE[rk]}\n${RS[rk]}\nx = ${xv}°`, resultText: `x = ${xv}°`, expr: `the same as ${gv}`, isAnswer: true }));
    } else {
      steps.push(nStep({ key: 'sum', prompt: `So x + ${gv} = ?`, answer: 180, traps: { 360: 'Not 360. They add up to 180°.', [gv]: 'They are not equal: they ADD UP to something.', 90: '90 is a right angle. These add to 180°.' },
        hint: 'They add up to 180°.', why: RS[rk] + '.', resultText: `x + ${gv} = 180`, expr: 'they add to 180' }));
      steps.push(nStep({ key: 'x', prompt: `x = 180 − ${gv} = ?`, answer: xv, traps: trapsFor(rk, gv, xv),
        hint: `180 − ${gv} = ${xv}.`, why: RS[rk] + '.', longWay: `x and ${gv}° make ${SHAPE[rk]}\n${RS[rk]}\nx = 180 − ${gv} = ${xv}°`, resultText: `x = ${xv}°`, expr: `180 − ${gv}`, isAnswer: true }));
    }
    return { subject: 'y7ang', sig: `p1:${g}${x}:${th}:${phi}`, given: 'The arrowed lines are parallel. Find x.', diagram: d.svg, answer: `${xv}°`, geo: d.geo, theta: th, steps };
  }

  /* ---- 8b. A reflex angle first (class worksheet, 24 Nov): round the point, then F, Z or C ---- */
  function parReflex() {
    const rel = pick(['corresponding', 'alternate', 'cointerior']), th = niceTheta(), phi = pick([0, 0, 0, -18, 16]);
    const [g, x] = pairOf(rel), gv = valueOf(th, g), xv = valueOf(th, x), rk = REL2[rel], R = 360 - gv;
    const d = parallel({ phi, theta: th, labels: { [g]: { t: 'y', kind: 'step' }, [x]: { t: 'x', kind: 'unknown' } }, reflex: { key: g, t: `${R}°` } });
    const steps = [
      reasonStep('fact', 'point', `The ${R}° goes the long way round the point, and y fills the gap. Which fact links them?`, ['point', 'line', 'vert', 'coint']),
      nStep({ key: 'y', prompt: `y = 360 − ${R} = ?`, answer: gv, traps: { [Math.abs(180 - R)]: 'Round a point is 360°, not 180°.', [R - 180]: 'Take the reflex angle away from 360.' }, hint: `360 − ${R} = ${gv}.`, why: RS.point + '.', resultText: `y = ${gv}°`, expr: `360 − ${R}` }),
      shapeStep('shape', rk, 'Now trace from y to x along the lines. What shape do they make?', 'y'),
    ];
    if (EQUAL[rk]) steps.push(nStep({ key: 'x', prompt: 'They are equal. So x = ?', answer: xv, traps: Object.assign({ [R]: `${R}° is the reflex angle. x matches y.` }, trapsFor(rk, gv, xv)), hint: `x is the same as y = ${gv}°.`, why: RS[rk] + '.',
      longWay: `y = 360 − ${R} = ${gv}° (${RS.point.toLowerCase()})\nx and y make ${SHAPE[rk]}\n${RS[rk]}\nx = ${xv}°`, resultText: `x = ${xv}°`, expr: `the same as ${gv}`, isAnswer: true }));
    else steps.push(nStep({ key: 'x', prompt: `They add up to 180°. x = 180 − ${gv} = ?`, answer: xv, traps: Object.assign({ [R]: `${R}° is the reflex angle, not x.` }, trapsFor(rk, gv, xv)), hint: `180 − ${gv} = ${xv}.`, why: RS[rk] + '.',
      longWay: `y = 360 − ${R} = ${gv}° (${RS.point.toLowerCase()})\nx and y make ${SHAPE[rk]}\n${RS[rk]}\nx = 180 − ${gv} = ${xv}°`, resultText: `x = ${xv}°`, expr: `180 − ${gv}`, isAnswer: true }));
    return { subject: 'y7ang', sig: `prx:${g}${x}:${th}:${phi}`, given: 'The arrowed lines are parallel. Find x.', diagram: d.svg, answer: `${xv}°`, geo: d.geo, theta: th, steps };
  }

  /* ---- 9. Two steps: a stepping-stone angle y ---- */
  function parChain() {
    const th = niceTheta(), phi = pick([0, 0, 0, -15, 15]);
    const [g, x] = pairOf('twostep');
    const viaFirst = Math.random() < 0.5;
    const m = viaFirst ? g[0] + x.slice(1) : x[0] + g.slice(1);
    const gv = valueOf(th, g), mv = valueOf(th, m), xv = valueOf(th, x);
    const r1k = REL2[relation(g, m)], r2k = REL2[relation(m, x)];
    const d = parallel({ phi, theta: th, labels: { [g]: `${gv}°`, [m]: { t: 'y', kind: 'step' }, [x]: { t: 'x', kind: 'unknown' } } });
    return {
      subject: 'y7ang', sig: `ch:${g}${x}${m}:${th}`, given: 'The arrowed lines are parallel. Find x, using y as a stepping stone.', diagram: d.svg, answer: `${xv}°`, geo: d.geo, theta: th,
      steps: [
        oStep({ key: 'plan', prompt: `x and ${gv}° are not a simple pair (no F, Z, C or X joins them). What do we do?`, options: ['Find y first: it links to both', 'Copy the ' + gv + '° straight across', 'Do 180 − ' + gv + ' straight away'], answer: 'Find y first: it links to both',
          wrong: { ['Copy the ' + gv + '° straight across']: 'No rule joins x to that angle directly. Use the stepping stone y.', ['Do 180 − ' + gv + ' straight away']: 'That might be right by luck, but with no rule behind it you get no marks. Find y first.' },
          hint: 'y (purple) sits next to one of them and in a simple pair with the other.', why: 'When two angles are not a pair, find an angle that links to BOTH. One rule, one step at a time.', resultText: 'find y first' }),
        reasonStep('r1', r1k, `How is y linked to the ${gv}°?`),
        nStep({ key: 'y', prompt: `So y = ?`, answer: mv, traps: trapsFor(r1k, gv, mv), hint: EQUAL[r1k] ? `y = ${gv}°.` : `180 − ${gv} = ${mv}.`, why: RS[r1k] + '.', resultText: `y = ${mv}°`, expr: EQUAL[r1k] ? `the same as ${gv}` : `180 − ${gv}` }),
        reasonStep('r2', r2k, 'Now how is x linked to y?'),
        nStep({ key: 'x', prompt: `So x = ?`, answer: xv, traps: trapsFor(r2k, mv, xv), hint: EQUAL[r2k] ? `x = y = ${mv}°.` : `180 − ${mv} = ${xv}.`, why: RS[r2k] + '.',
          longWay: `y = ${mv}° (${RS[r1k].toLowerCase()})\nx = ${xv}° (${RS[r2k].toLowerCase()})`, resultText: `x = ${xv}°`, expr: EQUAL[r2k] ? `the same as ${mv}` : `180 − ${mv}`, isAnswer: true }),
      ],
    };
  }

  /* ---- 10. Triangles and parallel lines (sheet Q10–Q13, drawn to scale) ---- */
  const lineAt = (P, deg, L) => add(P, [L * Math.cos(deg * DEG), -L * Math.sin(deg * DEG)]);
  function stage(key, rule, valueQ, value, given, hint, pool) {
    return [
      reasonStep('r-' + key, rule, `Which fact finds ${valueQ}?`, pool || ['corr', 'alt', 'coint', 'vert', 'line', 'tri', 'iso']),
      nStep({ key: 'v-' + key, prompt: `So ${valueQ} = ?`, answer: value, traps: given != null ? trapsFor(rule, given, value) : {}, hint, why: RS[rule] + '.', resultText: `${valueQ} = ${value}°`, expr: hint.replace(/\.$/, '') }),
    ];
  }
  function parTriangle(kinds) {
    const kind = pick(kinds || ['between', 'cut', 'iso', 'bow']);
    if (kind === 'between') {
      const al = rand(52, 80), be = rand(46, 76), h = 130, yB = 190, gx = 110;
      const D = [gx + h / Math.tan(al * DEG), yB - h], G_ = [gx, yB], H_ = [D[0] + h / Math.tan(be * DEG), yB];
      const right = H_[0] + 70;
      const d = free({ pts: { C: [20, yB - h], E: [right, yB - h], F: [20, yB], I: [right, yB], D, G: G_, H: H_ }, lines: [['C', 'E'], ['F', 'I'], ['D', 'G'], ['D', 'H']], arrows: [['C', 'E', 1, 0.88], ['F', 'I', 1, 0.88]],
        angles: [{ at: 'D', from: 'E', to: 'H', t: `${be}°` }, { at: 'G', from: 'F', to: 'D', t: `${180 - al}°` }, { at: 'D', from: 'G', to: 'H', t: 'x', kind: 'unknown' }],
        labels: { C: [-1, 0], E: [1, 0], F: [-1, 0], I: [1, 0], D: [0, -1], G: [0, 1], H: [0, 1] } });
      const x = 180 - al - be;
      return { subject: 'y7ang', sig: `tb:${al},${be}`, given: 'CE and FI are parallel. Find x, the angle GDH, one fact at a time.', diagram: d.svg, answer: `${x}°`, geo: d.geo,
        steps: [...stage('dgh', 'line', '∠DGH', al, 180 - al, `180 − ${180 - al} = ${al}.`), ...stage('dhg', 'alt', '∠DHG', be, be, `∠DHG and ∠EDH make a Z, so ${be}°.`),
          reasonStep('r-x', 'tri', 'Now triangle DGH: which fact finds x?', ['tri', 'quad', 'line', 'alt']),
          nStep({ key: 'x', prompt: `x = 180 − ${al} − ${be} = ?`, answer: x, traps: { [180 - al]: `Take BOTH angles away: 180 − ${al} − ${be}.`, [180 - be]: `Take BOTH angles away: 180 − ${al} − ${be}.` },
            hint: `180 − ${al} − ${be} = ${x}.`, why: RS.tri + '.', longWay: `∠DGH = ${al}° (straight line)\n∠DHG = ${be}° (alternate)\nx = 180 − ${al} − ${be} = ${x}° (triangle)`, resultText: `x = ${x}°`, expr: `180 − ${al} − ${be}`, isAnswer: true })] };
    }
    if (kind === 'cut') {
      const ga = rand(52, 74), de = rand(52, 74), a = 180 - ga - de, V = [190, 30], yB = 210, yM = 116;
      const C = [V[0] - (yB - V[1]) / Math.tan(ga * DEG), yB], D = [V[0] + (yB - V[1]) / Math.tan(de * DEG), yB];
      const X = [V[0] - (yM - V[1]) / Math.tan(ga * DEG), yM], B = [V[0] + (yM - V[1]) / Math.tan(de * DEG), yM], A = [X[0] - 90, yM];
      const d = free({ pts: { V, C, D, X, B, A }, hide: ['V', 'X'], lines: [['V', 'C'], ['V', 'D'], ['C', 'D'], ['A', 'B']], arrows: [['A', 'B', 1, 0.62], ['C', 'D', 1, 0.5]],
        angles: [{ at: 'V', from: 'C', to: 'D', t: `${a}°` }, { at: 'X', from: 'A', to: 'V', t: `${180 - ga}°` }, { at: 'X', from: 'B', to: 'V', t: 'y', kind: 'step' }, { at: 'B', from: 'X', to: 'V', t: 'z', kind: 'step' }, { at: 'D', from: 'C', to: 'V', t: 'x', kind: 'unknown' }],
        labels: { A: [-1, 0], B: [1, 0], C: [-1, 0.4], D: [1, 0.4] } });
      return { subject: 'y7ang', sig: `tc:${ga},${de}`, given: 'AB is parallel to CD. Find x, one fact at a time.', diagram: d.svg, answer: `${de}°`, geo: d.geo,
        steps: [...stage('y', 'line', 'y', ga, 180 - ga, `180 − ${180 - ga} = ${ga}.`), ...stage('z', 'tri', 'z', de, null, `180 − ${a} − ${ga} = ${de}.`),
          reasonStep('r-x', 'corr', 'z and x: which fact links them?'),
          nStep({ key: 'x', prompt: `So x = ?`, answer: de, traps: trapsFor('corr', de, de), hint: `x = z = ${de}°.`, why: RS.corr + '.',
            longWay: `y = 180 − ${180 - ga} = ${ga}° (straight line)\nz = 180 − ${a} − ${ga} = ${de}° (triangle)\nx = z = ${de}° (corresponding)`, resultText: `x = ${de}°`, expr: `the same as z`, isAnswer: true })] };
    }
    if (kind === 'iso') {
      const e = 2 * rand(12, 40), base = (180 - e) / 2, b = rand(80, 100), E = [210, 215];
      const C = lineAt(E, b + e / 2, 150), D = lineAt(E, b - e / 2, 150), F = add(E, mul(unit(sub(D, C)), -190));
      const d = free({ pts: { C, D, E, F }, lines: [['C', 'D'], ['D', 'E'], ['E', 'C'], ['F', 'E']], arrows: [['C', 'D', 1, 0.55], ['F', 'E', 1, 0.45]], ticks: [['C', 'E', 1], ['D', 'E', 1]],
        angles: [{ at: 'E', from: 'C', to: 'D', t: `${e}°` }, { at: 'E', from: 'F', to: 'C', t: 'x', kind: 'unknown' }] });
      return { subject: 'y7ang', sig: `tiso:${e}:${b}`, given: 'Triangle CDE is isosceles (CE = DE) and CD is parallel to FE. Find x.', diagram: d.svg, answer: `${base}°`, geo: d.geo,
        steps: [
          oStep({ key: 'eq', prompt: 'CE = DE. Which two angles of the triangle are equal?', options: ['∠ECD and ∠EDC', '∠CED and ∠ECD', '∠CED and ∠EDC'], answer: '∠ECD and ∠EDC',
            wrong: { '∠CED and ∠ECD': '∠CED is the top angle (between the two equal sides). The equal ones are at C and D.', '∠CED and ∠EDC': '∠CED is the top angle. The equal ones are at C and D.' },
            hint: 'The equal angles are at the ends of the third side, CD.', why: RS.iso + '.', resultText: '∠ECD = ∠EDC' }),
          nStep({ key: 'both', prompt: `The two base angles share 180 − ${e} = ?`, answer: 180 - e, hint: `180 − ${e} = ${180 - e}.`, why: RS.tri + '.', resultText: `${180 - e}° between them`, expr: `180 − ${e}` }),
          nStep({ key: 'base', prompt: `So ∠ECD = ${180 - e} ÷ 2 = ?`, answer: base, traps: { [180 - e]: 'That is both together. Halve it.', [e]: 'That is the top angle.' }, hint: `${180 - e} ÷ 2 = ${base}.`, why: RS.iso + '.', resultText: `∠ECD = ${base}°`, expr: `${180 - e} ÷ 2` }),
          reasonStep('r-x', 'alt', 'x and ∠ECD: which fact links them?'),
          nStep({ key: 'x', prompt: 'So x = ?', answer: base, traps: trapsFor('alt', base, base), hint: `x = ∠ECD = ${base}°.`, why: RS.alt + '.',
            longWay: `∠ECD = (180 − ${e}) ÷ 2 = ${base}° (isosceles)\nx = ∠ECD = ${base}° (alternate)`, resultText: `x = ${base}°`, expr: 'the same as ∠ECD', isAnswer: true }),
        ] };
    }
    // bow-tie
    let t = rand(70, 118), q = rand(32, 66), x = 180 - t - q;
    if (x < 20) { t -= 20; x += 20; }
    const T = [180, 120], a0 = rand(150, 172), dP = [Math.cos(a0 * DEG), -Math.sin(a0 * DEG)], dQ = [Math.cos((a0 + t) * DEG), -Math.sin((a0 + t) * DEG)];
    const TP = 130, TQ = TP * Math.sin(x * DEG) / Math.sin(q * DEG), P = add(T, mul(dP, TP)), Q = add(T, mul(dQ, TQ));
    const S = add(T, mul(dP, -TP * 0.78)), R = add(T, mul(dQ, -TQ * 0.78));
    const d = free({ pts: { P, Q, R, S, T }, hide: ['T'], lines: [['P', 'S'], ['R', 'Q'], ['P', 'Q'], ['R', 'S']], arrows: [['P', 'Q', 1, 0.5], ['R', 'S', 1, 0.5]],
      angles: [{ at: 'T', from: 'P', to: 'Q', t: `${t}°` }, { at: 'Q', from: 'P', to: 'T', t: `${q}°` }, { at: 'S', from: 'R', to: 'T', t: 'x', kind: 'unknown' }] });
    return { subject: 'y7ang', sig: `bow:${t},${q}`, given: 'PQ and RS are parallel; PS and QR are straight lines. Find x.', diagram: d.svg, answer: `${x}°`, geo: d.geo,
      steps: [...stage('r', 'alt', '∠SRQ', q, q, `∠SRQ and ∠RQP make a Z, so ${q}°.`), ...stage('t', 'vert', 'the angle at the crossing inside triangle RST', t, t, `It is across the X from ${t}°, so ${t}°.`),
        reasonStep('r-x', 'tri', 'Now triangle RST: which fact finds x?', ['tri', 'quad', 'line', 'alt']),
        nStep({ key: 'x', prompt: `x = 180 − ${q} − ${t} = ?`, answer: x, traps: { [180 - t]: `Take BOTH away: 180 − ${q} − ${t}.`, [180 - q]: `Take BOTH away: 180 − ${q} − ${t}.` },
          hint: `180 − ${q} − ${t} = ${x}.`, why: RS.tri + '.', longWay: `∠SRQ = ${q}° (alternate)\ncrossing angle = ${t}° (vertically opposite)\nx = 180 − ${q} − ${t} = ${x}° (triangle)`, resultText: `x = ${x}°`, expr: `180 − ${q} − ${t}`, isAnswer: true })] };
  }

  /* ---- 11. Are the lines parallel? (the rules backwards, sheet Q9) ---- */
  function parConverse() {
    const p = rand(62, 118), yes = Math.random() < 0.5;
    const q = yes ? 180 - p : 180 - p + pick([-4, -3, -2, 2, 3, 4]), s = p + q;
    const D = [110, 200], E = [270, 200];
    const d = free({ pts: { C: lineAt(D, p, 140), D, E, F: lineAt(E, 180 - q, 140) }, lines: [['D', 'C'], ['D', 'E'], ['E', 'F']],
      angles: [{ at: 'D', from: 'C', to: 'E', t: `${p}°` }, { at: 'E', from: 'D', to: 'F', t: `${q}°` }], labels: { D: [-0.6, 0.8], E: [0.6, 0.8] }, note: 'Not drawn accurately' });
    const yesT = `Yes: co-interior angles that add up to 180° mean the lines are parallel`, noT = `No: they add up to ${s}°, not 180°`;
    const opts = [yesT, noT, 'Yes: they look parallel', 'No: the two angles are different sizes'];
    return {
      subject: 'y7ang', sig: `cv:${p},${q}`, given: 'Are CD and EF parallel? Work it out from the angles.', diagram: d.svg, answer: yes ? 'parallel' : 'not parallel',
      steps: [
        shapeStep('shape', 'coint', 'If CD and EF were parallel, what pair would the two angles be?', `${p}°`),
        oStep({ key: 'rule', prompt: 'So, if the lines ARE parallel, the two angles must…', options: ['add up to exactly 180°', 'be equal', 'add up to 360°'], answer: 'add up to exactly 180°',
          wrong: { 'be equal': 'Co-interior angles are not equal; they add up to 180°.', 'add up to 360°': '360° is round a point. Co-interior angles add to 180°.' },
          hint: RS.coint + '.', why: 'The rule works backwards too: if co-interior angles add to exactly 180°, the lines ARE parallel. If not, they are not.', resultText: 'they must add up to 180°' }),
        nStep({ key: 'sum', prompt: `Add them: ${p} + ${q} = ?`, answer: s, hint: `${p} + ${q} = ${s}.`, why: 'Now compare with 180.', resultText: `${p} + ${q} = ${s}`, expr: `${p} + ${q}` }),
        oStep({ key: 'verdict', prompt: 'So are CD and EF parallel?', options: opts, answer: yes ? yesT : noT,
          wrong: { [yes ? noT : yesT]: `${p} + ${q} = ${s}. ${yes ? 'That IS 180, so they are parallel.' : 'That is NOT 180, so they are not parallel.'}`, 'Yes: they look parallel': 'Never trust the picture: diagrams are not drawn accurately. Use the angles.', 'No: the two angles are different sizes': 'Co-interior angles are SUPPOSED to be different (one small, one big). What matters is whether they add to 180°.' },
          hint: `${s} ${yes ? '=' : '≠'} 180.`, why: 'Use the angle fact, never the look of the diagram.', longWay: `${p} + ${q} = ${s}\n${yes ? 'Co-interior angles add up to 180°, so the lines are parallel' : 'Not 180°, so the lines are not parallel'}`, resultText: yes ? 'parallel' : 'not parallel', isAnswer: true }),
      ],
    };
  }

  /* ---- 12. Algebra: write the equation, solve it (sheet Q16) ---- */
  const ex = (a, b) => `${a === 1 ? '' : a}x${b > 0 ? ' + ' + b : b < 0 ? ' − ' + (-b) : ''}`;
  function parAlgebra() {
    const th = niceTheta(), phi = pick([0, 0, -62, 18]), supp = Math.random() < 0.4;
    const rels = supp ? ['cointerior', 'straight'] : ['corresponding', 'alternate', 'vertical'];
    const [g, x] = pairOf(pick(rels));
    const v1 = valueOf(th, g), v2 = valueOf(th, x);
    let a, c, x0, b, dd, n = 0;
    do { a = rand(3, 9); c = rand(1, a - 1); x0 = rand(5, 30); b = v1 - a * x0; dd = v2 - c * x0; n++; }
    while ((Math.abs(b) > 90 || Math.abs(dd) > 90 || b === 0 || dd === 0 || (!supp && dd - b <= 0)) && n < 500);
    if (n >= 500) return parAlgebra();
    const e1 = ex(a, b), e2 = ex(c, dd), rk = REL2[relation(g, x)];
    const d = parallel({ phi, theta: th, labels: { [g]: `(${e1})°`, [x]: `(${e2})°` } });
    const linkOpts = ['They are equal (F, Z or X)', 'They add up to 180° (C or straight line)', 'They add up to 360°'];
    const eqs = [`${e1} = ${e2}`, `${e1} + ${e2} = 180`, `${e1} + ${e2} = 360`];
    const steps = [
      oStep({ key: 'link', prompt: 'How are the two angles linked?', options: linkOpts, answer: linkOpts[supp ? 1 : 0],
        wrong: { [linkOpts[supp ? 0 : 1]]: `Look again: they are ${WHERE[rk]}. ${RS[rk]}.`, [linkOpts[2]]: '360 is for angles round a point. Pairs on parallel lines are equal or add to 180°.' },
        hint: `They are ${WHERE[rk]}.`, why: RS[rk] + '.', resultText: supp ? 'they add up to 180°' : 'they are equal' }),
      oStep({ key: 'eq', prompt: 'So which equation is true?', options: eqs, answer: eqs[supp ? 1 : 0],
        wrong: { [eqs[supp ? 0 : 1]]: supp ? 'They are not equal, they add to 180°.' : 'They are equal: put one expression = the other.', [eqs[2]]: 'Not 360.' },
        hint: supp ? 'Add them and set equal to 180.' : 'Equal angles: left expression = right expression.', why: 'Turn the angle fact into an equation, then solve it the way you solve any equation.', resultText: eqs[supp ? 1 : 0] }),
    ];
    if (!supp) {
      steps.push(nStep({ key: 'x-terms', prompt: `Take ${c}x from both sides. How many x are left on the left?  (?x ${b > 0 ? '+ ' + b : '− ' + (-b)} = ${dd})`, answer: a - c, traps: { [a + c]: `Taking ${c}x AWAY: ${a} − ${c}.`, [a]: `You still need to take the ${c}x away.` },
        hint: `${a}x − ${c}x = ${a - c}x.`, why: 'Get all the x terms on one side.', resultText: `${a - c}x ${b > 0 ? '+ ' + b : '− ' + (-b)} = ${dd}`, expr: `${a} − ${c}` }));
      steps.push(nStep({ key: 'num', prompt: `Now ${b > 0 ? 'take ' + b + ' from' : 'add ' + (-b) + ' to'} both sides: ${a - c}x = ?`, answer: dd - b, traps: { [dd + b]: `Do the opposite of ${b > 0 ? '+' + b : '−' + (-b)}.` },
        hint: `${dd} ${b > 0 ? '− ' + b : '+ ' + (-b)} = ${dd - b}.`, why: 'Get the numbers on the other side, doing the opposite operation.', resultText: `${a - c}x = ${dd - b}`, expr: `${dd} ${b > 0 ? '− ' + b : '+ ' + (-b)}` }));
      steps.push(nStep({ key: 'x', prompt: `x = ${dd - b} ÷ ${a - c} = ?`, answer: x0, hint: `${dd - b} ÷ ${a - c} = ${x0}.`, why: 'Divide by the number in front of x.',
        longWay: `${e1} = ${e2}\n${a - c}x ${b > 0 ? '+ ' + b : '− ' + (-b)} = ${dd}\n${a - c}x = ${dd - b}\nx = ${x0}\nCheck: both angles are ${v1}°`, resultText: `x = ${x0}`, expr: `${dd - b} ÷ ${a - c}`, isAnswer: true }));
    } else {
      steps.push(nStep({ key: 'x-terms', prompt: `Collect the x terms: ${a}x + ${c}x = ?x`, answer: a + c, traps: { [a - c]: 'ADD them: both are on the same side.', [a * c]: 'Add, don’t multiply.' }, hint: `${a} + ${c} = ${a + c}.`, why: 'Like terms add together.', resultText: `${a + c}x`, expr: `${a} + ${c}` }));
      const nb = b + dd;
      steps.push(nStep({ key: 'num', prompt: `${a + c}x ${nb >= 0 ? '+ ' + nb : '− ' + (-nb)} = 180. So ${a + c}x = ?`, answer: 180 - nb, traps: { [180 + nb]: `Do the opposite of ${nb >= 0 ? '+' + nb : '−' + (-nb)}.` },
        hint: `180 ${nb >= 0 ? '− ' + nb : '+ ' + (-nb)} = ${180 - nb}.`, why: 'Numbers to the other side, opposite operation.', resultText: `${a + c}x = ${180 - nb}`, expr: `180 ${nb >= 0 ? '− ' + nb : '+ ' + (-nb)}` }));
      steps.push(nStep({ key: 'x', prompt: `x = ${180 - nb} ÷ ${a + c} = ?`, answer: x0, hint: `${180 - nb} ÷ ${a + c} = ${x0}.`, why: 'Divide by the number in front of x.',
        longWay: `${e1} + ${e2} = 180\n${a + c}x ${nb >= 0 ? '+ ' + nb : '− ' + (-nb)} = 180\n${a + c}x = ${180 - nb}\nx = ${x0}\nCheck: ${v1}° + ${v2}° = 180°`, resultText: `x = ${x0}`, expr: `${180 - nb} ÷ ${a + c}`, isAnswer: true }));
    }
    return { subject: 'y7ang', sig: `al:${e1}|${e2}`, given: 'The arrowed lines are parallel. Work out x.', diagram: d.svg, answer: `x = ${x0}`, algebra: { g, x, a, b, c, d: dd, x0, theta: th }, steps };
  }

  /* ======================================================================== SHAPES */
  function makeShape(type) {
    let s, w, h, a, t, b, o, hw;
    switch (type) {
      case 'square': return [[0, 0], [4, 0], [4, 4], [0, 4]];
      case 'rectangle': w = rand(6, 7); h = rand(3, 4); return [[0, 0], [w, 0], [w, h], [0, h]];
      case 'rhombus': s = 4; a = pick([55, 60, 65, 70]) * DEG; return [[0, 0], [s, 0], [s + s * Math.cos(a), s * Math.sin(a)], [s * Math.cos(a), s * Math.sin(a)]];
      case 'parallelogram': w = 6; s = rand(3, 4); a = pick([55, 60, 65, 70]) * DEG; return [[0, 0], [w, 0], [w + s * Math.cos(a), s * Math.sin(a)], [s * Math.cos(a), s * Math.sin(a)]];
      // the side corners are right angles when hw² = t × b; keep well clear so "a kite has no right angles" holds for the one drawn
      case 'kite': do { hw = rand(25, 32) / 10; t = rand(13, 20) / 10; b = rand(42, 52) / 10; } while (Math.abs(hw * hw - t * b) < 0.6 || Math.abs(t + b - 2 * hw) < 0.6); return [[0, t], [-hw, 0], [0, -b], [hw, 0]];
      case 'arrowhead': hw = rand(25, 30) / 10; return [[0, 4.4], [-hw, -1.6], [0, rand(2, 8) / 10], [hw, -1.6]];
      case 'trapezium': b = 7; t = rand(3, 4); h = 3; o = pick([0.6, 1, 2.6]);  // never 0 or 7 − t (right angles), never (7 − t) ÷ 2 (isosceles)
      return [[0, 0], [b, 0], [o + t, h], [o, h]];
      case 'isotrap': b = 7; t = rand(3, 4); h = 3; return [[0, 0], [b, 0], [(b + t) / 2, h], [(b - t) / 2, h]];
      case 'righttrap': b = rand(6, 7); t = rand(3, 4); h = 3.4; return [[0, 0], [b, 0], [t, h], [0, h]];
    }
    throw new Error('shape ' + type);
  }
  const NAME = { isotrap: 'trapezium', righttrap: 'trapezium' };
  const nameOf = (type) => NAME[type] || type;
  function rotate(pts, deg) { const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return pts.map((p) => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]); }
  function toScreen(pts, Wd, H, pad) { const fl = pts.map((p) => [p[0], -p[1]]); return fl.map(fitter(fl, Wd, H, pad == null ? 34 : pad)); }
  function onScreen(type, rot, Wd, H) { let p = makeShape(type); if (rot) p = rotate(p, rot); return toScreen(p, Wd || 320, H || 210); }

  /* facts measured off the drawing itself, so what we ask always matches what is drawn */
  const REF = [[0, 3, 2, 1], [2, 1, 0, 3], [1, 0, 3, 2], [3, 2, 1, 0]], ROT = [[1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2]];
  function facts(P) {
    const d2 = (a, b) => dot(sub(a, b), sub(a, b));
    let big = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) big = Math.max(big, d2(P[i], P[j]));
    const eps = big * 1e-4, eq = (a, b) => Math.abs(a - b) <= eps;
    const keeps = (pm) => { for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (!eq(d2(P[i], P[j]), d2(P[pm[i]], P[pm[j]]))) return false; return true; };
    const S = [0, 1, 2, 3].map((i) => sub(P[(i + 1) % 4], P[i])), L = S.map((s) => dot(s, s));
    const par = (a, b) => Math.abs(cross(a, b)) <= 0.01 * len(a) * len(b), perp = (a, b) => Math.abs(dot(a, b)) <= 0.01 * len(a) * len(b);
    const parallelPairs = (par(S[0], S[2]) ? 1 : 0) + (par(S[1], S[3]) ? 1 : 0);
    const rights = [0, 1, 2, 3].filter((i) => perp(S[i], S[(i + 3) % 4])).length;
    const allEq = eq(L[0], L[1]) && eq(L[1], L[2]) && eq(L[2], L[3]);
    const oppEq = eq(L[0], L[2]) && eq(L[1], L[3]), adjEq = (eq(L[0], L[1]) && eq(L[2], L[3])) || (eq(L[1], L[2]) && eq(L[3], L[0]));
    const cr = S.map((s, i) => cross(s, S[(i + 1) % 4]));
    const convex = cr.every((c) => c > 0) || cr.every((c) => c < 0);
    const d1 = sub(P[2], P[0]), d2v = sub(P[3], P[1]);
    const X = intersect(P[0], d1, P[1], d2v);
    const bisect = eq(d2(P[0], X), d2(P[2], X)) && eq(d2(P[1], X), d2(P[3], X));
    const axes = [[P[0], P[2]], [P[1], P[3]], [mid(P[0], P[1]), mid(P[2], P[3])], [mid(P[1], P[2]), mid(P[3], P[0])]];
    const lines = REF.map(keeps);
    return { parallelPairs, rights, allEq, oppEq, adjEq, convex, diagEq: eq(dot(d1, d1), dot(d2v, d2v)), diagPerp: perp(d1, d2v), bisect,
      lines: lines.filter(Boolean).length, axes: axes.map((a, k) => ({ a: a[0], b: a[1], ok: lines[k] })), rot: 1 + ROT.filter(keeps).length };
  }
  function classify(P) {
    const f = facts(P);
    if (!f.convex) return f.adjEq ? 'arrowhead' : 'concave';
    if (f.parallelPairs === 2) return f.allEq ? (f.rights ? 'square' : 'rhombus') : (f.rights ? 'rectangle' : 'parallelogram');
    if (f.parallelPairs === 1) return 'trapezium';
    return f.adjEq ? 'kite' : 'irregular';
  }
  /* screen polygon with marks */
  function quadSVG(P, o) {
    o = o || {};
    const K = new Kit(o.w || 320, o.h || 210), n = P.length;
    const S = [], L = [];
    for (let i = 0; i < n; i++) { S.push(sub(P[(i + 1) % n], P[i])); L.push(len(S[i])); }
    if (o.diagonals) { K.line(P[0], P[2], { col: '#6b7c8c', w: 1.8, dash: '5 5' }); K.line(P[1], P[3], { col: '#6b7c8c', w: 1.8, dash: '5 5' }); }
    K.poly(P);
    (o.mirrors || []).forEach((m) => { const d = unit(sub(m.b, m.a)); K.line(add(m.a, mul(d, -400)), add(m.a, mul(d, 400)), { col: m.col || '#d35400', w: 2.4, dash: '8 6' }); if (m.label) K.text(add(m.a, mul(d, m.at || -0)), m.label, m.col || '#d35400'); });
    if (o.marks !== false) {
      const tol = Math.max(...L) * 0.012, grp = []; let g = 0;
      for (let i = 0; i < n; i++) {
        if (grp[i] != null) continue;
        const mem = [i]; for (let j = i + 1; j < n; j++) if (grp[j] == null && Math.abs(L[i] - L[j]) <= tol) mem.push(j);
        if (mem.length > 1) { g++; mem.forEach((m) => { grp[m] = g; }); } else grp[i] = 0;
      }
      for (let i = 0; i < n; i++) if (grp[i]) K.ticks(add(P[i], mul(S[i], 0.36)), S[i], grp[i]);
      if (n === 4) {
        let pc = 0;
        [[0, 2], [1, 3]].forEach((pr) => {
          const a = S[pr[0]], b = S[pr[1]];
          if (Math.abs(cross(a, b)) <= 0.012 * len(a) * len(b)) { pc++; const e = dot(a, b) < 0 ? mul(b, -1) : b; K.chevron(add(P[pr[0]], mul(a, 0.62)), a, pc); K.chevron(add(P[pr[1]], mul(S[pr[1]], 0.62)), e, pc); }
        });
      }
      for (let i = 0; i < n; i++) { const a = S[(i + n - 1) % n], b = S[i]; if (Math.abs(dot(a, b)) <= 0.012 * len(a) * len(b)) K.right(P[i], P[(i + n - 1) % n], P[(i + 1) % n]); }
    }
    (o.angles || []).forEach((a) => K.angle(P[a.i], P[(a.i + n - 1) % n], P[(a.i + 1) % n], { label: a.t, kind: a.kind || 'given' }));
    return { svg: K.svg(o.note), geo: K.geo };
  }
  const SHAPES7 = ['square', 'rectangle', 'rhombus', 'parallelogram', 'kite', 'trapezium', 'arrowhead'];
  const PROPS = {
    square: '4 equal sides, 4 right angles, 2 pairs of parallel sides',
    rectangle: '4 right angles, opposite sides equal, 2 pairs of parallel sides',
    rhombus: '4 equal sides, opposite angles equal, 2 pairs of parallel sides, no right angles',
    parallelogram: 'opposite sides equal and parallel (2 pairs), opposite angles equal, no right angles',
    kite: '2 pairs of equal sides next to each other, no parallel sides',
    trapezium: 'exactly 1 pair of parallel sides',
    arrowhead: '2 pairs of equal sides next to each other, and one angle bigger than 180° (it is “pushed in”)',
  };
  function nameStep(correct, extra) {
    const wrong = {};
    SHAPES7.forEach((s) => { if (s !== correct) wrong[s] = `A ${s} has ${PROPS[s]}. This shape has ${PROPS[correct]}: it is a ${correct}.`; });
    return oStep(Object.assign({ key: 'name', options: SHAPES7, answer: correct, wrong, hint: `${cap(PROPS[correct])}: ${correct}.`, why: `A ${correct}: ${PROPS[correct]}.`, resultText: `it is a ${correct}`, isAnswer: true }, extra));
  }

  /* ---- S1. Name it, step by step (the decision tree) ---- */
  function shapeTree(noArrowhead) {
    const type = pick(['square', 'rectangle', 'rhombus', 'parallelogram', 'kite', 'trapezium', 'isotrap', 'righttrap', 'kite', 'parallelogram'].concat(noArrowhead ? [] : ['arrowhead']));
    const P = onScreen(type, pick([0, 0, 0, 90]));
    const f = facts(P), nm = nameOf(type);
    const steps = [oStep({ key: 'par', prompt: 'Count the pairs of parallel sides (sides with matching arrows).', options: ['0', '1', '2'], answer: String(f.parallelPairs),
      wrong: { 0: 'Look for the little arrow marks: matching arrows mean a parallel pair.', 1: f.parallelPairs === 2 ? 'There are two sets of arrows (single and double): 2 pairs.' : 'Count the sets of matching arrows.', 2: 'Count the sets of matching arrows carefully.' },
      hint: 'One set of matching arrows = one pair of parallel sides.', why: 'Parallel sides point the same way and never meet. Arrows show which sides are parallel.', resultText: `${f.parallelPairs} pair${f.parallelPairs === 1 ? '' : 's'} of parallel sides` })];
    if (f.parallelPairs === 2) {
      steps.push(oStep({ key: 'sides', prompt: 'Look at the ticks. Are all four sides equal?', options: ['Yes, all four are equal', 'No, only opposite sides are equal'], answer: f.allEq ? 'Yes, all four are equal' : 'No, only opposite sides are equal',
        wrong: { 'Yes, all four are equal': 'Look at the ticks: there are single ticks AND double ticks, so only opposite sides match.', 'No, only opposite sides are equal': 'All four sides carry the same tick mark: all equal.' },
        hint: 'Same tick mark = same length.', why: 'Equal ticks mean equal lengths.', resultText: f.allEq ? 'all four sides equal' : 'opposite sides equal' }));
      steps.push(oStep({ key: 'right', prompt: 'Are the corners right angles (little squares)?', options: ['Yes, all 90°', 'No right angles'], answer: f.rights ? 'Yes, all 90°' : 'No right angles',
        wrong: { 'Yes, all 90°': 'There are no little squares in the corners: the shape is slanted.', 'No right angles': 'Look for the little squares in the corners: they are right angles.' },
        hint: 'A little square in a corner means 90°.', why: 'Right angles turn a parallelogram into a rectangle, and a rhombus into a square.', resultText: f.rights ? 'right angles' : 'no right angles' }));
    } else if (f.parallelPairs === 1) {
      steps.push(oStep({ key: 'one', prompt: 'Exactly one pair of parallel sides. Does it matter if it has right angles or equal slanted sides for its NAME?', options: ['No: one pair of parallel sides is always a trapezium', 'Yes: with right angles it is a rectangle'], answer: 'No: one pair of parallel sides is always a trapezium',
        wrong: { 'Yes: with right angles it is a rectangle': 'A rectangle has TWO pairs of parallel sides. One pair is a trapezium (a right-angled one here).' },
        hint: 'One pair of parallel sides = trapezium (it may be right-angled or isosceles).', why: 'Trapeziums come in kinds (isosceles, right-angled), but they are all trapeziums.', resultText: 'one pair: trapezium' }));
    } else {
      steps.push(oStep({ key: 'eq', prompt: 'Which sides are equal?', options: ['Two pairs, next to each other', 'Two pairs, opposite each other', 'All four', 'None'], answer: 'Two pairs, next to each other',
        wrong: { 'Two pairs, opposite each other': 'Opposite equal sides would make it a parallelogram. Here the equal sides meet at a corner.', 'All four': 'Look at the ticks: two different marks.', None: 'Look at the ticks: there are matching marks.' },
        hint: 'Single ticks meet at one corner, double ticks meet at the opposite corner.', why: 'Equal sides that are next to each other (adjacent) is the kite family.', resultText: 'two pairs of adjacent equal sides' }));
      steps.push(oStep({ key: 'dent', prompt: 'Does any corner point INWARDS (an angle bigger than 180°)?', options: ['Yes, it has a dent', 'No, every corner points out'], answer: f.convex ? 'No, every corner points out' : 'Yes, it has a dent',
        wrong: { 'Yes, it has a dent': 'Every corner points outwards here: no dent.', 'No, every corner points out': 'Look at the bottom (or top) corner: it is pushed in.' },
        hint: 'A dent makes an arrowhead; no dent is a kite.', why: 'A kite pushed in becomes an arrowhead (also called a delta).', resultText: f.convex ? 'no dent' : 'a dent' }));
    }
    steps.push(nameStep(nm, { prompt: 'So what is its name?', longWay: steps.map((s) => s.resultText).join('\n') + `\nso it is a ${nm}` }));
    return { subject: 'y7shape', sig: `tree:${type}:${P[0].map(Math.round)}`, given: 'Name this quadrilateral. Use the marks, one question at a time.', diagram: quadSVG(P).svg, answer: nm, steps };
  }

  /* ---- S2. Triangles: by sides, then by angles ---- */
  function triTypes() {
    const T = pick([
      { k: 'eq', a: 60, b: 60, s: 'equilateral', ang: 'acute-angled' }, { k: 'iso', a: 70, b: 70, s: 'isosceles', ang: 'acute-angled' },
      { k: 'isoR', a: 45, b: 45, s: 'isosceles', ang: 'right-angled' }, { k: 'isoO', a: 30, b: 30, s: 'isosceles', ang: 'obtuse-angled' },
      { k: 'sc', a: 50, b: 70, s: 'scalene', ang: 'acute-angled' }, { k: 'scR', a: 90, b: 35, s: 'scalene', ang: 'right-angled' }, { k: 'scO', a: 25, b: 40, s: 'scalene', ang: 'obtuse-angled' },
    ]);
    const { A, B, C } = triPts(T.a, T.b);
    const sides = [len(sub(B, A)), len(sub(C, B)), len(sub(A, C))];
    const eqPairs = [[0, 1], [1, 2], [0, 2]].filter(([i, j]) => Math.abs(sides[i] - sides[j]) < 0.5);
    const nEq = T.s === 'equilateral' ? 3 : T.s === 'isosceles' ? 2 : 0;
    const ticks = T.s === 'equilateral' ? [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1]] : T.s === 'isosceles' ? (eqPairs.length ? eqPairs[0].map((i) => [['A', 'B'], ['B', 'C'], ['C', 'A']][i].concat([1])) : []) : [];
    const angs = [T.a, T.b, 180 - T.a - T.b];
    const rightAt = angs.indexOf(90);
    const d = free({ pts: { A, B, C }, hide: ['A', 'B', 'C'], lines: [['A', 'B'], ['B', 'C'], ['C', 'A']], ticks, rights: rightAt === 0 ? [['A', 'B', 'C']] : rightAt === 1 ? [['B', 'A', 'C']] : rightAt === 2 ? [['C', 'A', 'B']] : [] });
    const full = T.s === 'equilateral' ? 'equilateral triangle' : `${T.ang} ${T.s} triangle`;
    const fulls = ['equilateral triangle', 'acute-angled isosceles triangle', 'acute-angled scalene triangle', 'right-angled isosceles triangle', 'right-angled scalene triangle', 'obtuse-angled isosceles triangle', 'obtuse-angled scalene triangle'];
    return {
      subject: 'y7shape', sig: `tt:${T.k}`, given: 'Name this triangle: first by its sides, then by its angles.', diagram: d.svg, answer: full,
      steps: [
        oStep({ key: 'n', prompt: 'How many sides are marked equal?', options: ['3', '2', 'none'], answer: nEq ? String(nEq) : 'none',
          wrong: { 3: 'Count the sides with tick marks.', 2: 'Count the sides with tick marks.', none: 'Some sides carry matching ticks.' }, hint: 'Count the sides that carry the same tick mark.', why: 'Ticks show equal sides.', resultText: `${nEq || 'no'} equal sides` }),
        oStep({ key: 'bysides', prompt: 'So, by its sides, it is…', options: ['equilateral', 'isosceles', 'scalene'], answer: T.s,
          wrong: { equilateral: 'Equilateral means ALL THREE sides equal.', isosceles: 'Isosceles means exactly TWO sides equal.', scalene: 'Scalene means NO sides equal.' }, hint: '3 equal: equilateral. 2 equal: isosceles. None: scalene.', why: 'Equilateral = 3 equal sides (and 3 angles of 60°). Isosceles = 2 equal sides (and 2 equal angles). Scalene = all different.', resultText: T.s }),
        oStep({ key: 'byang', prompt: 'Now the angles. Is it acute-angled (3 acute angles), right-angled (1 right angle) or obtuse-angled (1 obtuse angle)?', options: ['acute-angled', 'right-angled', 'obtuse-angled'], answer: T.ang,
          wrong: { 'acute-angled': 'Look for a right-angle square or a wide, blunt corner.', 'right-angled': 'There is no little square: no right angle.', 'obtuse-angled': 'No corner is wider than a right angle.' }, hint: 'A little square = right angle. A corner wider than a square corner = obtuse.', why: 'Acute < 90°, right = 90°, obtuse between 90° and 180°. A triangle can have at most one right or obtuse angle. (These are the CGP book’s names.)', resultText: T.ang }),
        oStep({ key: 'full', prompt: 'Put it together. Its full name is…', options: fulls, answer: full,
          wrong: Object.fromEntries(fulls.filter((x) => x !== full).map((x) => [x, `Sides: ${T.s}. Angles: ${T.ang}. So: ${full}.`])), hint: `${T.s} + ${T.ang}.`, why: 'Name the angle type first (if it is right or obtuse), then the side type.', longWay: `${nEq || 'no'} equal sides: ${T.s}\nbiggest angle: ${T.ang}\nso: ${full}`, resultText: full, isAnswer: true }),
      ],
    };
  }

  /* ---- S3. Diagonals: equal? cross at 90°? cut in half? ---- */
  function shapeDiag() {
    const type = pick(['square', 'rectangle', 'rhombus', 'parallelogram', 'kite', 'isotrap']);
    const P = onScreen(type, 0), f = facts(P);
    const label = type === 'isotrap' ? 'isosceles trapezium' : type;
    const yn = (b) => (b ? 'Yes' : 'No');
    const opts = ['square', 'rectangle', 'rhombus', 'parallelogram', 'kite', 'isosceles trapezium'];
    const DG = { square: 'equal, cross at 90°, cut each other in half', rectangle: 'equal, cut each other in half, but do not cross at 90°', rhombus: 'cross at 90° and cut each other in half, but are not equal',
      parallelogram: 'cut each other in half, but are not equal and do not cross at 90°', kite: 'cross at 90°, but only one is cut in half', 'isosceles trapezium': 'are equal, but do not cross at 90° or cut each other in half' };
    return {
      subject: 'y7shape', sig: `dg:${type}`, given: 'The dashed lines are the diagonals (corner to opposite corner). Investigate them.', diagram: quadSVG(P, { diagonals: true, marks: false }).svg, answer: label,
      steps: [
        oStep({ key: 'eq', prompt: 'Are the two diagonals the same length?', options: ['Yes', 'No'], answer: yn(f.diagEq), wrong: { [yn(!f.diagEq)]: f.diagEq ? 'Measure them: they are the same length.' : 'One is clearly longer than the other.' }, hint: f.diagEq ? 'They are the same length.' : 'One is longer.', why: 'Shapes with equal diagonals: square, rectangle, isosceles trapezium.', resultText: `diagonals ${f.diagEq ? 'equal' : 'not equal'}` }),
        oStep({ key: 'perp', prompt: 'Do they cross at a right angle (90°)?', options: ['Yes', 'No'], answer: yn(f.diagPerp), wrong: { [yn(!f.diagPerp)]: f.diagPerp ? 'They make four right angles where they cross.' : 'Where they cross the angles are not 90°: two are wider, two narrower.' }, hint: f.diagPerp ? 'Yes: four right angles where they cross.' : 'No.', why: 'Diagonals crossing at 90°: square, rhombus, kite.', resultText: `${f.diagPerp ? '' : 'not '}at 90°` }),
        oStep({ key: 'half', prompt: 'Do they cut EACH OTHER exactly in half?', options: ['Yes', 'No'], answer: yn(f.bisect), wrong: { [yn(!f.bisect)]: f.bisect ? 'The crossing point is the middle of both diagonals.' : 'The crossing point is not the middle of both of them.' }, hint: f.bisect ? 'Yes, the crossing is the middle of both.' : 'No, at least one is cut unevenly.', why: 'All the parallelogram family (parallelogram, rectangle, rhombus, square) have diagonals that cut each other in half.', resultText: `${f.bisect ? '' : 'not '}cut in half` }),
        oStep({ key: 'name', prompt: 'Which shape has diagonals like this?', options: opts, answer: label,
          wrong: Object.fromEntries(opts.filter((o) => o !== label).map((o) => [o, `A ${o}'s diagonals ${DG[o]}. These ${DG[label]}.`])), hint: `Equal: ${yn(f.diagEq)}. 90°: ${yn(f.diagPerp)}. Halved: ${yn(f.bisect)}.`,
          why: `A ${label}'s diagonals ${DG[label]}.`, longWay: `equal: ${yn(f.diagEq)}\nat 90°: ${yn(f.diagPerp)}\ncut in half: ${yn(f.bisect)}\nso: ${label}`, resultText: label, isAnswer: true }),
      ],
    };
  }

  /* ---- S4. Symmetry: test each line, then turn it ---- */
  function polySym() {
    const T = pick([['equilateral triangle', 3, 3, 3], ['isosceles triangle', 3, 1, 1], ['scalene triangle', 3, 0, 1], ['regular pentagon', 5, 5, 5], ['regular hexagon', 6, 6, 6], ['regular octagon', 8, 8, 8], ['square', 4, 4, 4]]);
    const [nm, n, lines, rot] = T;
    let svg;
    if (/triangle/.test(nm)) { const t = nm.startsWith('eq') ? triPts(60, 60) : nm.startsWith('iso') ? triPts(68, 68) : triPts(48, 72); const K = new Kit(300, 210); K.poly([t.A, t.B, t.C]); svg = K.svg(); }
    else svg = polySVG(n, false, []);
    const regular = /regular|equilateral|square/.test(nm);
    return {
      subject: 'y7shape', sig: `psym:${nm}`, given: `How much symmetry does a${/^[aeiou]/.test(nm) ? 'n' : ''} ${nm} have?`, diagram: svg, answer: `${lines} lines, order ${rot}`,
      steps: [
        oStep({ key: 'reg', prompt: `Is a${/^[aeiou]/.test(nm) ? 'n' : ''} ${nm} regular (all sides AND all angles equal)?`, options: ['Yes', 'No'], answer: regular ? 'Yes' : 'No', wrong: { Yes: 'Its sides are not all equal.', No: 'All its sides and angles are equal: it is regular.' }, hint: regular ? 'All sides and angles are equal.' : 'Not all sides are equal.', why: 'A regular polygon has equal sides and equal angles. An equilateral triangle and a square are regular.', resultText: regular ? 'regular' : 'not regular' }),
        nStep({ key: 'lines', prompt: regular ? `A regular shape has as many lines of symmetry as it has sides. How many lines?` : `How many lines of symmetry? (fold it in your head)`, answer: lines, traps: { [n]: regular ? '' : 'Only a REGULAR shape has as many mirror lines as sides.' }, hint: `${lines}.`, why: regular ? `A regular ${n}-sided shape has ${n} lines of symmetry.` : nm.startsWith('iso') ? 'An isosceles triangle has 1: down the middle, between the two equal sides.' : 'A scalene triangle has none: no fold makes the halves match.', resultText: `${lines} line${lines === 1 ? '' : 's'} of symmetry` }),
        oStep({ key: 'rot', prompt: 'What is its order of rotational symmetry?', options: ['1', '2', '3', '4', '5', '6', '8'].filter((o) => +o <= Math.max(4, n)), answer: String(rot),
          wrong: Object.fromEntries(['1', '2', '3', '4', '5', '6', '8'].filter((o) => +o !== rot).map((o) => [o, regular ? `A regular ${n}-sided shape fits its outline ${n} times in one turn: order ${n}.` : 'It only fits back at the start of a turn: order 1.'])),
          hint: regular ? `Order ${n}: it fits after every 1/${n} of a turn.` : 'Order 1 (it only looks the same once per full turn).', why: 'Order of rotational symmetry = how many positions it looks exactly the same in during one turn. A shape that only fits once has order 1.', longWay: `${lines} lines of symmetry\norder ${rot}`, resultText: `order ${rot}`, isAnswer: true }),
      ],
    };
  }
  function shapeSym(quadsOnly) {
    if (!quadsOnly && Math.random() < 0.35) return polySym();
    const type = pick(['square', 'rectangle', 'rhombus', 'parallelogram', 'kite', 'isotrap', 'trapezium', 'arrowhead', 'righttrap']);
    const P = onScreen(type, 0, 300, 200), f = facts(P);
    const labs = ['a', 'b', 'c', 'd'], cols = ['#1f6fd1', '#d35400', '#7d3cb5', '#0a7d34'];
    const mirrors = f.axes.map((ax, i) => ({ a: ax.a, b: ax.b, col: cols[i] }));
    const K = quadSVG(P, { w: 300, h: 200, marks: false, mirrors });
    let svg = K.svg;
    // label each candidate line near its end inside the box
    const lblSvg = f.axes.map((ax, i) => { const d = unit(sub(ax.b, ax.a)); let p = ax.a; for (let k = 0; k < 300 && p[0] > 12 && p[0] < 288 && p[1] > 12 && p[1] < 188; k++) p = add(p, mul(d, -1)); p = add(p, mul(d, 10)); return `<text x="${r1(p[0])}" y="${r1(p[1])}" font-size="15" font-weight="700" fill="${cols[i]}" text-anchor="middle" dominant-baseline="central" stroke="#fff" stroke-width="4" paint-order="stroke">${labs[i]}</text>`; }).join('');
    svg = svg.replace('</svg>', lblSvg + '</svg>');
    const nm = type === 'isotrap' ? 'isosceles trapezium' : type === 'righttrap' ? 'right-angled trapezium' : type;
    const steps = f.axes.map((ax, i) => oStep({ key: 'l' + i, prompt: `Fold along line ${labs[i]}. Would the two halves land exactly on top of each other?`, options: ['Yes, it is a mirror line', 'No'], answer: ax.ok ? 'Yes, it is a mirror line' : 'No',
      wrong: { 'Yes, it is a mirror line': `Picture folding along ${labs[i]}: the corners do not land on each other.`, No: `Picture folding along ${labs[i]}: every corner lands on a matching corner. It IS a mirror line.` },
      hint: ax.ok ? 'Yes: each side of the line is a mirror image of the other.' : 'No: the halves are not mirror images.', why: 'A line of symmetry folds a shape into two halves that match exactly.', resultText: `line ${labs[i]}: ${ax.ok ? 'mirror line' : 'not a mirror line'}` }));
    steps.push(nStep({ key: 'count', prompt: 'So how many lines of symmetry does it have?', answer: f.lines, traps: { 4: 'Count only the lines you said yes to.', 2: 'Count only the lines you said yes to.', 1: 'Count only the lines you said yes to.' },
      hint: `You said yes to ${f.lines}.`, why: 'Count the mirror lines.', resultText: `${f.lines} line${f.lines === 1 ? '' : 's'} of symmetry`, expr: 'the yes answers' }));
    const ro = ['1', '2', '3', '4'];
    steps.push(oStep({ key: 'rot', prompt: 'Now turn it round its centre. How many times does it fit its outline in one full turn (its order of rotational symmetry)?', options: ro, answer: String(f.rot),
      wrong: Object.fromEntries(ro.filter((r) => r !== String(f.rot)).map((r) => [r, r === '3' ? 'No quadrilateral has order 3.' : `Count the fits during one full turn, the start included: ${f.rot}.`])),
      hint: f.rot === 1 ? 'It only fits back at the start: order 1.' : f.rot === 2 ? 'It fits after a half turn, and at the start: order 2.' : 'It fits after every quarter turn: order 4.',
      why: 'Every shape fits at least once (when it gets back to the start), so the lowest order is 1.', longWay: `${f.lines} line${f.lines === 1 ? '' : 's'} of symmetry\nrotational symmetry of order ${f.rot}`, resultText: `order ${f.rot}`, isAnswer: true }));
    return { subject: 'y7shape', sig: `sym:${type}`, given: `This is a${/^[aeiou]/.test(nm) ? 'n' : ''} ${nm}. Test each dashed line, then turn it.`, diagram: svg, answer: `order ${f.rot}`, steps };
  }

  /* ---- S5. Which shape am I? Each clue crosses some out ---- */
  const DATA = {
    square: { par: 2, eq: true, right: true, lines: 4, rot: 4, diagEq: true, diagPerp: true },
    rectangle: { par: 2, eq: false, right: true, lines: 2, rot: 2, diagEq: true, diagPerp: false },
    rhombus: { par: 2, eq: true, right: false, lines: 2, rot: 2, diagEq: false, diagPerp: true },
    parallelogram: { par: 2, eq: false, right: false, lines: 0, rot: 2, diagEq: false, diagPerp: false },
    kite: { par: 0, eq: false, right: false, lines: 1, rot: 1, diagEq: false, diagPerp: true },
    trapezium: { par: 1, eq: false, right: false, lines: 0, rot: 1, diagEq: false, diagPerp: false },
  };
  const CLUES = [
    ['It has two pairs of parallel sides.', (d) => d.par === 2], ['It has exactly one pair of parallel sides.', (d) => d.par === 1], ['It has no parallel sides.', (d) => d.par === 0],
    ['All four sides are equal.', (d) => d.eq], ['Its sides are NOT all equal.', (d) => !d.eq], ['It has four right angles.', (d) => d.right], ['It has no right angles.', (d) => !d.right],
    ['Its diagonals are equal.', (d) => d.diagEq], ['Its diagonals are not equal.', (d) => !d.diagEq], ['Its diagonals cross at right angles.', (d) => d.diagPerp],
    ['It has rotational symmetry of order 2.', (d) => d.rot === 2], ['It has no lines of symmetry.', (d) => d.lines === 0], ['It has exactly two lines of symmetry.', (d) => d.lines === 2], ['It has at least one line of symmetry.', (d) => d.lines >= 1],
  ];
  function shapeClues() {
    const names = Object.keys(DATA);
    for (let tries = 0; tries < 300; tries++) {
      const target = pick(names);
      let cand = names.slice(); const used = [];
      for (let k = 0; k < 4 && cand.length > 1; k++) {
        const ok = CLUES.filter((c) => c[1](DATA[target]) && !used.includes(c) && cand.filter((n) => c[1](DATA[n])).length < cand.length);
        if (!ok.length) break;
        const c = pick(ok); used.push(c); cand = cand.filter((n) => c[1](DATA[n]));
        used[used.length - 1] = { c, cand: cand.slice() };
      }
      if (cand.length !== 1 || used.length < 2 || used[0].cand.length < 2) continue;
      const steps = [];
      let prev = names.slice();
      used.forEach((u, i) => {
        if (i === used.length - 1) return;
        const out = prev.filter((n) => !u.cand.includes(n));
        steps.push(chooseStep({ key: 'c' + i, prompt: `Clue ${i + 1}: “${u.c[0]}” Which shapes could it STILL be? Tap all of them.`, expected: u.cand, pool: prev,
          hint: `Keep: ${u.cand.join(', ')}. Cross out: ${out.join(', ')}.`, why: 'Test every shape against the clue. Any shape that fails even one clue is out for good.', resultText: `still possible: ${u.cand.join(', ')}`,
          diagnose: (sel) => { const bad = sel.filter((s) => !u.cand.includes(s)); const miss = u.cand.filter((s) => !sel.includes(s)); return say(bad.length ? `A ${bad[0]} does not fit “${u.c[0]}”. Untap it.` : `A ${miss[0]} also fits “${u.c[0]}”. Tap it too.`); } }));
        prev = u.cand;
      });
      const lastClue = used[used.length - 1];
      steps.push(oStep({ key: 'name', prompt: `Last clue: “${lastClue.c[0]}” So which shape is it?`, options: prev, answer: target,
        wrong: Object.fromEntries(prev.filter((n) => n !== target).map((n) => [n, `A ${n} does not fit “${lastClue.c[0]}”.`])), hint: `Only a ${target} fits every clue.`, why: 'The one shape left standing after every clue is the answer.',
        longWay: used.map((u, i) => `Clue ${i + 1}: ${u.c[0]} → ${u.cand.join(', ')}`).join('\n'), resultText: `it is a ${target}`, isAnswer: true }));
      return { subject: 'y7shape', sig: `cl:${target}:${used.map((u) => u.c[0]).join('|')}`, given: 'Which quadrilateral am I? Read one clue at a time and cross out the shapes that fail.', answer: target, steps };
    }
    return shapeClues();
  }

  /* ---- S6. Always, sometimes or never ---- */
  const ASN = [
    ['A square is a rectangle.', 'Always', 'Every square has four right angles and opposite sides equal: it passes every rectangle test.', null],
    ['A rectangle is a square.', 'Sometimes', 'A rectangle with all four sides equal is a square…', '…but a long thin rectangle is not.'],
    ['A rhombus is a square.', 'Sometimes', 'A rhombus with right angles is a square…', '…but a slanted rhombus is not.'],
    ['A parallelogram has a line of symmetry.', 'Sometimes', 'A rectangle or rhombus (special parallelograms) has lines of symmetry…', '…but an ordinary slanted parallelogram has none.'],
    ['A trapezium has a line of symmetry.', 'Sometimes', 'An isosceles trapezium has one…', '…but most trapeziums have none.'],
    ['A kite has two pairs of parallel sides.', 'Never', null, 'A kite’s equal sides meet at corners; none of its sides are parallel.'],
    ['A trapezium has rotational symmetry of order 2.', 'Never', null, 'A half turn would need two pairs of parallel sides; a trapezium has only one.'],
    ['A rhombus has four equal sides.', 'Always', 'That is what makes it a rhombus.', null],
    ['A quadrilateral’s angles add up to 360°.', 'Always', 'Any quadrilateral splits into two triangles: 2 × 180 = 360.', null],
    ['A triangle has two obtuse angles.', 'Never', null, 'Two angles over 90° already make more than 180°.'],
    ['An isosceles triangle has a right angle.', 'Sometimes', 'A right-angled isosceles triangle (45°, 45°, 90°) does…', '…but a 70°, 70°, 40° one does not.'],
    ['A parallelogram has opposite angles equal.', 'Always', 'Its opposite angles always match.', null],
    ['A rectangle’s diagonals cross at right angles.', 'Sometimes', 'When the rectangle is a square they do…', '…but in a long thin rectangle they cross at a slant.'],
    ['A kite has a line of symmetry.', 'Always', 'Every kite has one: through its top and bottom corners.', null],
  ];
  function shapeASN(quadsOnly) {
    const [s, ans, yesEx, noEx] = pick(quadsOnly ? ASN.filter((x) => !/triangle/.test(x[0])) : ASN);
    const subj = s.replace(/\.$/, '');
    const yes = ans !== 'Never', no = ans !== 'Always';
    return {
      subject: 'y7shape', sig: `asn:${s}`, given: `Always, sometimes or never? “${s}”`, answer: ans,
      steps: [
        oStep({ key: 'yes', prompt: `Can you find even ONE example where “${subj}” is true?`, options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No', wrong: { Yes: `No such example exists. ${noEx}`, No: `There is one: ${yesEx}` }, hint: yes ? yesEx : noEx, why: 'Test examples: try a special case and an ordinary case.', resultText: yes ? 'yes, it can be true' : 'it is never true' }),
        oStep({ key: 'no', prompt: `Can you find even ONE example where it is FALSE?`, options: ['Yes', 'No'], answer: no ? 'Yes' : 'No', wrong: { Yes: `It is never false. ${yesEx}`, No: `There is one: ${noEx}` }, hint: no ? noEx : yesEx, why: 'One counter-example is enough to stop a statement being “always”.', resultText: no ? 'yes, it can be false' : 'it is never false' }),
        oStep({ key: 'asn', prompt: 'So the statement is…', options: ['Always', 'Sometimes', 'Never'], answer: ans,
          wrong: { Always: 'It can be false, so not “always”.', Sometimes: yes ? 'It can never be false, so it is “always”.' : 'It can never be true, so it is “never”.', Never: 'It can be true, so not “never”.' },
          hint: 'True and false examples → sometimes. Only true → always. Only false → never.', why: 'Always = no counter-example. Never = no example. Sometimes = both.', longWay: [yesEx, noEx].filter(Boolean).join(' ') + `\nso: ${ans}`, resultText: ans, isAnswer: true }),
      ],
    };
  }

  /* ---- S7. Angles in a quadrilateral (360°), drawn to scale ---- */
  function quadFromAngles(A, B, C, s0, s1) {
    const P0 = [0, 0], P1 = [s0, 0], d1 = (180 - B) * DEG, P2 = add(P1, [s1 * Math.cos(d1), s1 * Math.sin(d1)]);
    const d2 = (360 - B - C) * DEG, dir2 = [Math.cos(d2), Math.sin(d2)], dA = [Math.cos(A * DEG), Math.sin(A * DEG)];
    const den = cross(dir2, dA); if (Math.abs(den) < 1e-9) return null;
    const s = cross(sub(P0, P2), dA) / den, t = cross(sub(P0, P2), dir2) / den;
    if (s <= 0.5 || t <= 0.5) return null;
    return [P0, P1, P2, add(P2, mul(dir2, s))];
  }
  function quadAngles() {
    let A, B, C, D, pts;
    do { A = rand(62, 125); B = rand(62, 125); C = rand(62, 125); D = 360 - A - B - C; pts = (D >= 58 && D <= 140) ? quadFromAngles(A, B, C, rand(5, 7), rand(3, 5)) : null; } while (!pts);
    const ang = [A, B, C, D], xi = rand(0, 3), known = ang.filter((_, i) => i !== xi), sum = known.reduce((a, b) => a + b, 0);
    const P = toScreen(pts, 320, 210);
    const q = quadSVG(P, { marks: false, angles: ang.map((v, i) => ({ i, t: i === xi ? 'x' : `${v}°`, kind: i === xi ? 'unknown' : 'given' })) });
    return {
      subject: 'y7shape', sig: `qa:${ang.join(',')}:${xi}`, given: 'Find the missing angle x in the quadrilateral.', diagram: q.svg, answer: `${ang[xi]}°`, geo: q.geo,
      steps: [
        reasonStep('fact', 'quad', 'Which fact do you need?', ['quad', 'tri', 'line', 'point']),
        oStep({ key: 'why', prompt: 'Why 360°?', options: ['A diagonal splits it into 2 triangles: 2 × 180', 'Because it has 4 right angles', 'Because it has 4 sides: 4 × 90'], answer: 'A diagonal splits it into 2 triangles: 2 × 180',
          wrong: { 'Because it has 4 right angles': 'Most quadrilaterals have no right angles, but they still make 360°.', 'Because it has 4 sides: 4 × 90': 'Right total, wrong reason: it works for ANY quadrilateral because of the two triangles.' }, hint: 'Draw one diagonal.', why: 'Corner to corner, any quadrilateral becomes two triangles. 2 × 180° = 360°.', resultText: '2 triangles × 180° = 360°' }),
        nStep({ key: 'known', prompt: `Add the three you know: ${known.join(' + ')} = ?`, answer: sum, hint: `${known.join(' + ')} = ${sum}.`, why: 'Total what you know first.', resultText: `${sum}°`, expr: known.join(' + ') }),
        nStep({ key: 'x', prompt: `x = 360 − ${sum} = ?`, answer: ang[xi], traps: { [Math.abs(180 - sum) || 1]: 'Use 360 for a quadrilateral, not 180.', [sum]: 'That is the three you know. x is what is left.' }, hint: `360 − ${sum} = ${ang[xi]}.`, why: RS.quad + '.',
          longWay: `${known.join(' + ')} = ${sum}\nx = 360 − ${sum} = ${ang[xi]}°`, resultText: `x = ${ang[xi]}°`, expr: `360 − ${sum}`, isAnswer: true }),
      ],
    };
  }

  /* ---- S8. Angles in SPECIAL quadrilaterals: use the properties ---- */
  function quadSpecial(only) {
    const kind = only || pick(['parallelogram', 'kite', 'isotrap', 'rhombus', 'kite2', 'trap', 'righttrap']);
    // a plain trapezium (class book, 1 Dec): no symmetry to lean on, only the two co-interior pairs
    if (kind === 'trap' || kind === 'righttrap') {
      let A, B, pts;
      do { A = kind === 'righttrap' ? 90 : rand(55, 82); B = rand(42, 78); pts = Math.abs(A - B) < 6 ? null : quadFromAngles(A, B, 180 - B, 7, rand(3, 4)); } while (!pts);
      const P = toScreen(pts, 320, 210), x = 180 - A, y = 180 - B;
      if (kind === 'righttrap') {
        const q = quadSVG(P, { angles: [{ i: 0, t: '90°' }, { i: 1, t: `${B}°` }, { i: 2, t: 'x', kind: 'unknown' }] });
        return { subject: 'y7shape', sig: `tzr:${B}`, given: 'This is a trapezium with a right angle. Find x.', diagram: q.svg, answer: `${y}°`, geo: q.geo,
          steps: [
            oStep({ key: 'rule', prompt: `x and the ${B}° are on the same slanted side, between the two parallel sides. So they…`, options: ['add up to 180° (co-interior)', 'are equal', 'add up to 90°'], answer: 'add up to 180° (co-interior)', wrong: { 'are equal': 'Only an isosceles trapezium has equal pairs, and this one is not symmetrical.', 'add up to 90°': 'The right angle is in another corner. These two add up to 180°.' }, hint: 'Between parallel sides: co-interior, 180°.', why: RS.coint + '.', resultText: 'add to 180°' }),
            nStep({ key: 'x', prompt: `So x = 180 − ${B} = ?`, answer: y, traps: { [B]: 'They are not equal: they add up to 180°.', [90 - B]: 'Use 180, not 90.', [90]: 'The 90° belongs to the other side of the trapezium.' }, hint: `180 − ${B} = ${y}.`, why: RS.coint + '.', longWay: `co-interior angles add up to 180°\nx = 180 − ${B} = ${y}°`, resultText: `x = ${y}°`, expr: `180 − ${B}`, isAnswer: true }),
          ] };
      }
      const q = quadSVG(P, { angles: [{ i: 0, t: `${A}°` }, { i: 1, t: `${B}°` }, { i: 3, t: 'x', kind: 'step' }, { i: 2, t: 'y', kind: 'unknown' }] });
      return { subject: 'y7shape', sig: `tz:${A},${B}`, given: 'This is a trapezium. Find x, then y.', diagram: q.svg, answer: `${y}°`, geo: q.geo,
        steps: [
          oStep({ key: 'rule', prompt: `x is above the ${A}°, on the same slanted side. Both sit between the two parallel sides. So they…`, options: ['add up to 180° (co-interior)', 'are equal', 'add up to 360°'], answer: 'add up to 180° (co-interior)', wrong: { 'are equal': 'That works only in an isosceles trapezium. This one has two different bottom angles, so it is not symmetrical.', 'add up to 360°': 'All four add to 360°. Two on one slanted side add to 180°.' }, hint: 'Between parallel sides: co-interior, 180°.', why: RS.coint + '.', resultText: 'add to 180°' }),
          nStep({ key: 'x', prompt: `So x = 180 − ${A} = ?`, answer: x, traps: { [A]: 'They are not equal: they add up to 180°.', [B]: `The ${B}° is on the other slanted side.` }, hint: `180 − ${A} = ${x}.`, why: RS.coint + '.', resultText: `x = ${x}°`, expr: `180 − ${A}` }),
          nStep({ key: 'y', prompt: `The same rule on the other slanted side: y = 180 − ${B} = ?`, answer: y, traps: { [B]: 'They add up to 180°.', [x]: 'x belongs to the other side. y pairs with the ' + B + '°.' }, hint: `180 − ${B} = ${y}.`, why: RS.coint + '.', longWay: `x = 180 − ${A} = ${x}° (co-interior angles add up to 180°)\ny = 180 − ${B} = ${y}° (co-interior angles add up to 180°)`, resultText: `y = ${y}°`, expr: `180 − ${B}`, isAnswer: true }),
        ] };
    }
    if (kind === 'rhombus') {
      const a = rand(52, 78), b = 180 - a;
      const s4 = 4, P = toScreen([[0, 0], [s4, 0], [s4 + s4 * Math.cos(a * DEG), s4 * Math.sin(a * DEG)], [s4 * Math.cos(a * DEG), s4 * Math.sin(a * DEG)]], 320, 210);
      const q = quadSVG(P, { angles: [{ i: 0, t: `${a}°` }, { i: 2, t: 'x', kind: 'step' }, { i: 1, t: 'y', kind: 'unknown' }] });
      return { subject: 'y7shape', sig: `rh:${a}`, given: 'This is a rhombus. Find x, then y.', diagram: q.svg, answer: `${b}°`, geo: q.geo,
        steps: [
          oStep({ key: 'opp', prompt: `x is opposite the ${a}°. In a rhombus, opposite angles are…`, options: ['equal', 'add up to 180°', 'add up to 360°'], answer: 'equal', wrong: { 'add up to 180°': 'That is NEIGHBOURING angles. Opposite angles are equal.', 'add up to 360°': 'All four together make 360°.' }, hint: 'Opposite angles of a rhombus are equal.', why: 'A rhombus is a parallelogram with equal sides: opposite angles are equal.', resultText: 'opposite angles are equal' }),
          nStep({ key: 'x', prompt: 'So x = ?', answer: a, traps: { [b]: 'Opposite angles are EQUAL.' }, hint: `x = ${a}°.`, why: 'Opposite angles of a rhombus are equal.', resultText: `x = ${a}°`, expr: `the same as ${a}` }),
          oStep({ key: 'nb', prompt: `y is NEXT to the ${a}° (they share a side). Neighbouring angles in a rhombus…`, options: ['add up to 180°', 'are equal', 'add up to 90°'], answer: 'add up to 180°', wrong: { 'are equal': 'Neighbours are not equal (unless it is a square). They add up to 180°.', 'add up to 90°': 'They add up to 180° (they are allied / co-interior angles).' }, hint: 'Neighbouring angles add up to 180°.', why: 'Neighbouring angles sit between two parallel sides: they add up to 180°.', resultText: 'neighbours add to 180°' }),
          nStep({ key: 'y', prompt: `So y = 180 − ${a} = ?`, answer: b, traps: { [a]: 'Neighbours add up to 180°, they are not equal.' }, hint: `180 − ${a} = ${b}.`, why: 'Neighbouring angles in a rhombus add up to 180°.', longWay: `x = ${a}° (opposite angles are equal)\ny = 180 − ${a} = ${b}° (neighbouring angles add to 180°)`, resultText: `y = ${b}°`, expr: `180 − ${a}`, isAnswer: true }),
        ] };
    }
    if (kind === 'kite2') {
      let top, side, bot;
      do { side = rand(95, 125); top = rand(60, 100); bot = 360 - 2 * side - top; } while (bot < 30 || bot > 80);
      const w = 2.6, P = toScreen([[0, -w / Math.tan(bot / 2 * DEG)], [w, 0], [0, w / Math.tan(top / 2 * DEG)], [-w, 0]], 320, 210);
      // the side angles of this kite come out at (360 - top - bot) / 2 = side, exactly
      const q = quadSVG(P, { angles: [{ i: 1, t: `${side}°` }, { i: 2, t: `${top}°` }, { i: 3, t: 'a', kind: 'step' }, { i: 0, t: 'b', kind: 'unknown' }] });
      return { subject: 'y7shape', sig: `k2:${side},${top}`, given: 'This is a kite. Find a, then b.', diagram: q.svg, answer: `${bot}°`, geo: q.geo,
        steps: [
          nStep({ key: 'a', prompt: `In a kite one pair of opposite angles is equal. a and the ${side}° are that pair. So a = ?`, answer: side, traps: { [180 - side]: 'They are EQUAL, not adding to 180°.', [top]: `a matches the ${side}° (the other side corner), not the top.` }, hint: `a = ${side}°.`, why: 'A kite has 2 pairs of equal sides and 1 pair of equal angles in opposite corners.', resultText: `a = ${side}°`, expr: `the same as ${side}` }),
          nStep({ key: 'sum', prompt: `Add the three you know: ${side} + ${side} + ${top} = ?`, answer: 2 * side + top, hint: `= ${2 * side + top}.`, why: 'A kite is a quadrilateral: its angles add up to 360°.', resultText: `${2 * side + top}°`, expr: `${side} + ${side} + ${top}` }),
          nStep({ key: 'b', prompt: `So b = 360 − ${2 * side + top} = ?`, answer: bot, traps: { [Math.abs(180 - (2 * side + top)) || 1]: 'Quadrilaterals use 360, not 180.' }, hint: `360 − ${2 * side + top} = ${bot}.`, why: RS.quad + '.', longWay: `a = ${side}° (kite: one pair of equal angles)\n${side} + ${side} + ${top} + b = 360\nb = 360 − ${2 * side + top} = ${bot}°`, resultText: `b = ${bot}°`, expr: `360 − ${2 * side + top}`, isAnswer: true }),
        ] };
    }
    if (kind === 'parallelogram') {
      const a = pick([rand(55, 80), rand(100, 125)]), at = pick([1, 2]);
      const pts = quadFromAngles(a, 180 - a, a, 6, 4), P = toScreen(pts, 320, 210);
      const x = at === 2 ? a : 180 - a;
      const q = quadSVG(P, { angles: [{ i: 0, t: `${a}°` }, { i: at, t: 'x', kind: 'unknown' }] });
      const pos = at === 2 ? 'Opposite corner' : 'Next to it (same side)';
      return { subject: 'y7shape', sig: `ps:${a}:${at}`, given: 'This is a parallelogram. Find x.', diagram: q.svg, answer: `${x}°`, geo: q.geo,
        steps: [
          oStep({ key: 'pos', prompt: `Where is x compared with the ${a}°?`, options: ['Opposite corner', 'Next to it (same side)'], answer: pos, wrong: { 'Opposite corner': 'They share a side: x is next to it.', 'Next to it (same side)': 'They are diagonally across from each other: opposite corners.' }, hint: pos + '.', why: 'In a parallelogram, the rule depends on where the angles are.', resultText: pos.toLowerCase() }),
          oStep({ key: 'rule', prompt: at === 2 ? 'In a parallelogram, opposite angles are…' : 'Angles next to each other along a side of a parallelogram…', options: ['equal', 'add up to 180° (co-interior)', 'add up to 360°'], answer: at === 2 ? 'equal' : 'add up to 180° (co-interior)',
            wrong: at === 2 ? { 'add up to 180° (co-interior)': 'That is for neighbouring angles. Opposite angles are equal.', 'add up to 360°': 'All FOUR add to 360. Opposite angles are equal.' } : { equal: 'Opposite angles are equal; NEIGHBOURS add to 180° (they are co-interior between two parallel sides).', 'add up to 360°': 'All four add to 360. Two neighbours add to 180°.' },
            hint: at === 2 ? 'Opposite angles of a parallelogram are equal.' : 'Neighbours sit between two parallel sides: co-interior, 180°.', why: 'Two pairs of parallel sides means each pair of neighbouring angles is co-interior.', resultText: at === 2 ? 'opposite angles are equal' : 'neighbours add to 180°' }),
          nStep({ key: 'x', prompt: 'So x = ?', answer: x, traps: at === 2 ? { [180 - a]: 'Opposite angles are EQUAL.' } : { [a]: 'Neighbours are not equal: they add to 180°.' }, hint: at === 2 ? `x = ${a}°.` : `180 − ${a} = ${x}.`, why: at === 2 ? 'Opposite angles of a parallelogram are equal.' : RS.coint + '.',
            longWay: at === 2 ? `opposite angles are equal\nx = ${a}°` : `co-interior angles add up to 180°\nx = 180 − ${a} = ${x}°`, resultText: `x = ${x}°`, expr: at === 2 ? `the same as ${a}` : `180 − ${a}`, isAnswer: true }),
        ] };
    }
    if (kind === 'kite') {
      let top, bot; do { top = 2 * rand(30, 50); bot = 2 * rand(18, 32); } while ((360 - top - bot) % 2);
      const w = 2.6, P = toScreen([[0, -w / Math.tan(bot / 2 * DEG)], [w, 0], [0, w / Math.tan(top / 2 * DEG)], [-w, 0]], 320, 210), side = (360 - top - bot) / 2;
      const q = quadSVG(P, { angles: [{ i: 0, t: `${bot}°` }, { i: 2, t: `${top}°` }, { i: 1, t: 'x', kind: 'unknown' }] });
      return { subject: 'y7shape', sig: `ks:${top},${bot}`, given: 'This is a kite. Find x.', diagram: q.svg, answer: `${side}°`, geo: q.geo,
        steps: [
          oStep({ key: 'eq', prompt: 'Which angle of the kite is equal to x?', options: ['The other side angle', `The ${top}° angle`, `The ${bot}° angle`], answer: 'The other side angle', wrong: { [`The ${top}° angle`]: 'The equal pair is the two angles either side of the line of symmetry.', [`The ${bot}° angle`]: 'The equal pair is the two angles either side of the line of symmetry.' }, hint: 'The kite’s line of symmetry goes through the top and bottom: the two side angles mirror each other.', why: 'A kite has one pair of equal opposite angles: the ones between unequal sides.', resultText: 'the two side angles are equal' }),
          nStep({ key: 'left', prompt: `All four make 360°. What is left for the two side angles? 360 − ${top} − ${bot} = ?`, answer: 2 * side, hint: `360 − ${top} − ${bot} = ${2 * side}.`, why: RS.quad + '.', resultText: `${2 * side}° for the two`, expr: `360 − ${top} − ${bot}` }),
          nStep({ key: 'x', prompt: `They share it equally: ${2 * side} ÷ 2 = ?`, answer: side, traps: { [2 * side]: 'That is both side angles. Halve it.' }, hint: `${2 * side} ÷ 2 = ${side}.`, why: 'The two side angles are equal.', longWay: `360 − ${top} − ${bot} = ${2 * side}\nx = ${2 * side} ÷ 2 = ${side}°`, resultText: `x = ${side}°`, expr: `${2 * side} ÷ 2`, isAnswer: true }),
        ] };
    }
    const al = rand(55, 80), at = pick([1, 3]), pts = quadFromAngles(al, al, 180 - al, 7, 3), P = toScreen(pts, 320, 210);
    const x = at === 1 ? al : 180 - al;
    const q = quadSVG(P, { angles: [{ i: 0, t: `${al}°` }, { i: at, t: 'x', kind: 'unknown' }] });
    return { subject: 'y7shape', sig: `it:${al}:${at}`, given: 'This is an isosceles trapezium. Find x.', diagram: q.svg, answer: `${x}°`, geo: q.geo,
      steps: [
        oStep({ key: 'where', prompt: `Where is x compared with the ${al}°?`, options: ['The other bottom corner', 'Above it, on the same slanted side'], answer: at === 1 ? 'The other bottom corner' : 'Above it, on the same slanted side', wrong: { 'The other bottom corner': 'x is at the top, above the ' + al + '°.', 'Above it, on the same slanted side': 'x is the other bottom corner.' }, hint: at === 1 ? 'Both at the bottom.' : 'Same slanted side.', why: 'Where the angle is decides the rule.', resultText: at === 1 ? 'the other base angle' : 'same slanted side' }),
        oStep({ key: 'rule', prompt: at === 1 ? 'An isosceles trapezium is symmetrical, so the two bottom angles are…' : 'Two angles on the same slanted side sit between the parallel sides, so they…', options: ['are equal', 'add up to 180°', 'add up to 360°'], answer: at === 1 ? 'are equal' : 'add up to 180°',
          wrong: at === 1 ? { 'add up to 180°': 'Bottom angles of an isosceles trapezium mirror each other: equal.', 'add up to 360°': 'All four make 360.' } : { 'are equal': 'They are co-interior (between the parallel top and bottom): they add to 180°.', 'add up to 360°': 'All four make 360.' },
          hint: at === 1 ? 'The mirror line makes them equal.' : 'Co-interior: 180°.', why: at === 1 ? 'Its line of symmetry maps one base angle onto the other.' : RS.coint + '.', resultText: at === 1 ? 'equal' : 'add to 180°' }),
        nStep({ key: 'x', prompt: 'So x = ?', answer: x, traps: at === 1 ? { [180 - al]: 'The base angles are EQUAL.' } : { [al]: 'They add to 180°.' }, hint: at === 1 ? `x = ${al}°.` : `180 − ${al} = ${x}.`, why: at === 1 ? 'The base angles match.' : RS.coint + '.',
          longWay: at === 1 ? `base angles are equal\nx = ${al}°` : `co-interior: 180 − ${al} = ${x}°`, resultText: `x = ${x}°`, expr: at === 1 ? `the same as ${al}` : `180 − ${al}`, isAnswer: true }),
      ] };
  }

  /* ---- S9–S11. Polygons ---- */
  const POLY = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  function polySVG(n, irregular, labels, fanFrom) {
    const K = new Kit(300, 220), c = [150, 112], R = 88, rot = 90 - 180 / n;
    const P = [];
    for (let i = 0; i < n; i++) { const r = irregular ? R * (0.8 + 0.2 * ((i * 7) % 5) / 4) : R; const a = (rot + i * 360 / n) * DEG; P.push([c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]); }
    K.poly(P);
    if (fanFrom != null) for (let i = 2; i < n - 1; i++) K.line(P[fanFrom], P[(fanFrom + i) % n], { col: '#7d3cb5', w: 1.8, dash: '5 4' });
    (labels || []).forEach((l) => { if (l) K.angle(P[l.i], P[(l.i + n - 1) % n], P[(l.i + 1) % n], { label: l.t, kind: l.kind || 'given' }); });
    return K.svg(irregular ? 'Not drawn accurately' : '');
  }
  function polySum() {
    const n = pick([5, 6, 7, 8, 9, 10]), tri = n - 2, sum = tri * 180;
    return {
      subject: 'y7shape', sig: `ps:${n}`, given: `What do the inside angles of a ${POLY[n]} add up to?`, diagram: polySVG(n, Math.random() < 0.5, [], 0), answer: `${sum}°`,
      steps: [
        nStep({ key: 'n', prompt: `How many sides does a ${POLY[n]} have?`, answer: n, traps: { [n - 1]: 'Count the sides again.', [n + 1]: 'Count the sides again.' }, hint: `A ${POLY[n]} has ${n} sides.`, why: 'Penta = 5, hexa = 6, hepta = 7, octa = 8, nona = 9, deca = 10.', resultText: `${n} sides`, expr: `the sides of a ${POLY[n]}` }),
        nStep({ key: 'tri', prompt: `The dashed lines from one corner split it into triangles. How many? (always sides − 2)`, answer: tri, traps: { [n]: 'From one corner you cannot draw to itself or to its two neighbours: sides − 2.', [n - 1]: 'Count the triangles: sides − 2.' }, hint: `${n} − 2 = ${tri}.`, why: 'From one corner you can draw to every corner except itself and its two neighbours, so you always get (sides − 2) triangles.', resultText: `${tri} triangles`, expr: `${n} − 2` }),
        nStep({ key: 'sum', prompt: `Each triangle is 180°. So ${tri} × 180 = ?`, answer: sum, traps: { [n * 180]: `${n} × 180 counts too many triangles. Use ${tri}.`, [sum + 180]: 'One triangle too many.', [sum - 180]: 'One triangle too few.' }, hint: `${tri} × 180 = ${sum}.`, why: 'Interior angle sum = (n − 2) × 180°.', longWay: `${n} sides → ${tri} triangles\n${tri} × 180 = ${sum}°`, resultText: `${sum}°`, expr: `${tri} × 180`, isAnswer: true }),
      ],
    };
  }
  function polyRegular() {
    const n = pick([3, 4, 5, 6, 8, 9, 10, 12]), ext = 360 / n, int = 180 - ext;
    if (Math.random() < 0.25) {
      const m = pick([5, 6, 7]); let ex;
      do { ex = []; let left = 360; for (let i = 0; i < m - 1; i++) { const v = rand(25, 95); ex.push(v); left -= v; } ex.push(left); } while (ex[m - 1] < 20 || ex[m - 1] > 110);
      const known = ex.slice(0, -1), ks = known.reduce((a, b) => a + b, 0), last = ex[m - 1];
      return {
        subject: 'y7shape', sig: `pe:${ex.join(',')}`, given: `A shape has ${m} exterior angles. ${m - 1} of them are ${known.join('°, ')}°. Find the last one.`, answer: `${last}°`,
        steps: [
          nStep({ key: 'sum', prompt: 'The exterior angles of ANY polygon add up to?', answer: 360, traps: { 180: 'Walking round the shape you turn one full turn: 360°.', [(m - 2) * 180]: 'That is the INTERIOR angle sum. Exterior angles always make 360°.' }, hint: 'One full turn.', why: 'The sum of the exterior angles of any polygon is 360°.', resultText: 'exterior angles add up to 360°', expr: 'a full turn' }),
          nStep({ key: 'known', prompt: `Add the ones you know: ${known.join(' + ')} = ?`, answer: ks, hint: `= ${ks}.`, why: 'Total what you know.', resultText: `${ks}°`, expr: known.join(' + ') }),
          nStep({ key: 'x', prompt: `So the last one = 360 − ${ks} = ?`, answer: last, traps: { [ks]: 'That is the total you know: take it from 360.' }, hint: `360 − ${ks} = ${last}.`, why: 'They must make 360° altogether.', longWay: `exterior angles add up to 360°\n${known.join(' + ')} = ${ks}\n360 − ${ks} = ${last}°`, resultText: `${last}°`, expr: `360 − ${ks}`, isAnswer: true }),
        ],
      };
    }
    if (Math.random() < 0.6) {
      return {
        subject: 'y7shape', sig: `pr:${n}`, given: `Find the size of each inside angle of a regular ${POLY[n]}.`, diagram: polySVG(n, false, [{ i: 0, t: 'x', kind: 'unknown' }]), answer: `${int}°`,
        steps: [
          oStep({ key: 'reg', prompt: '“Regular” means…', options: ['all sides equal AND all angles equal', 'all sides equal only', 'it has right angles'], answer: 'all sides equal AND all angles equal', wrong: { 'all sides equal only': 'Both: equal sides and equal angles (a rhombus has equal sides but is not regular).', 'it has right angles': 'Only the square, among regular polygons, has right angles.' }, hint: 'Equal sides and equal angles.', why: 'A regular polygon has every side the same and every angle the same.', resultText: 'all angles equal' }),
          nStep({ key: 'extsum', prompt: 'Walk round the outside: the outside (exterior) angles of ANY polygon add up to?', answer: 360, traps: { 180: 'You turn all the way round once: a full turn, 360°.' }, hint: 'One full turn.', why: 'Walking round a polygon you turn through one full turn in total.', resultText: 'exterior angles add up to 360°', expr: 'a full turn' }),
          nStep({ key: 'ext', prompt: `So each exterior angle = 360 ÷ ${n} = ?`, answer: ext, hint: `360 ÷ ${n} = ${ext}.`, why: 'They are all equal, so share 360 between them.', resultText: `exterior = ${ext}°`, expr: `360 ÷ ${n}` }),
          nStep({ key: 'int', prompt: `Inside + outside angle make a straight line. So x = 180 − ${ext} = ?`, answer: int, traps: { [ext]: 'That is the OUTSIDE angle. x is inside: 180 − it.' }, hint: `180 − ${ext} = ${int}.`, why: RS.line + '.', longWay: `exterior = 360 ÷ ${n} = ${ext}°\ninterior = 180 − ${ext} = ${int}°`, resultText: `x = ${int}°`, expr: `180 − ${ext}`, isAnswer: true }),
        ],
      };
    }
    return {
      subject: 'y7shape', sig: `prb:${n}`, given: `Each inside angle of a regular polygon is ${int}°. How many sides does it have?`, answer: `${n}`,
      steps: [
        nStep({ key: 'ext', prompt: `First the outside angle: 180 − ${int} = ?`, answer: ext, hint: `180 − ${int} = ${ext}.`, why: 'Inside and outside angles make a straight line.', resultText: `exterior = ${ext}°`, expr: `180 − ${int}` }),
        nStep({ key: 'n', prompt: `The outside angles make 360° and they are all ${ext}°. How many? 360 ÷ ${ext} = ?`, answer: n, traps: { [Math.round(360 / int) || 2]: `Divide by the OUTSIDE angle (${ext}), not the inside one.` }, hint: `360 ÷ ${ext} = ${n}.`, why: 'Number of sides = 360 ÷ exterior angle.', longWay: `exterior = 180 − ${int} = ${ext}°\nsides = 360 ÷ ${ext} = ${n}`, resultText: `${n} sides (${POLY[n]})`, expr: `360 ÷ ${ext}`, isAnswer: true }),
      ],
    };
  }
  function polyMissing() {
    const n = pick([5, 6]), sum = (n - 2) * 180;
    let ang;
    for (;;) { ang = []; let left = sum; for (let i = 0; i < n - 1; i++) { const v = rand(85, 155); ang.push(v); left -= v; } ang.push(left); if (left >= 80 && left <= 170) break; }
    const xi = rand(0, n - 1), known = ang.filter((_, i) => i !== xi), ks = known.reduce((a, b) => a + b, 0);
    return {
      subject: 'y7shape', sig: `pm:${ang.join(',')}:${xi}`, given: `Find the missing angle x in this ${POLY[n]}.`, diagram: polySVG(n, true, ang.map((v, i) => ({ i, t: i === xi ? 'x' : `${v}°`, kind: i === xi ? 'unknown' : 'given' }))), answer: `${ang[xi]}°`,
      steps: [
        nStep({ key: 'tri', prompt: `A ${POLY[n]} has ${n} sides. How many triangles from one corner?`, answer: n - 2, traps: { [n]: 'Sides − 2.' }, hint: `${n} − 2 = ${n - 2}.`, why: 'Always sides − 2.', resultText: `${n - 2} triangles`, expr: `${n} − 2` }),
        nStep({ key: 'sum', prompt: `So the angles add up to ${n - 2} × 180 = ?`, answer: sum, traps: { [n * 180]: `Use ${n - 2} triangles, not ${n}.` }, hint: `${n - 2} × 180 = ${sum}.`, why: 'Interior angle sum = (n − 2) × 180°.', resultText: `${sum}°`, expr: `${n - 2} × 180` }),
        nStep({ key: 'known', prompt: `Add the ${n - 1} you know: ${known.join(' + ')} = ?`, answer: ks, hint: `= ${ks}.`, why: 'Total what you know.', resultText: `${ks}°`, expr: known.join(' + ') }),
        nStep({ key: 'x', prompt: `x = ${sum} − ${ks} = ?`, answer: ang[xi], traps: { [ks]: 'That is the total you know. x is what is left.' }, hint: `${sum} − ${ks} = ${ang[xi]}.`, why: 'Whatever is left of the total is x.', longWay: `(${n} − 2) × 180 = ${sum}\n${known.join(' + ')} = ${ks}\nx = ${sum} − ${ks} = ${ang[xi]}°`, resultText: `x = ${ang[xi]}°`, expr: `${sum} − ${ks}`, isAnswer: true }),
      ],
    };
  }


  /* ---- angle facts with algebra: form an equation, solve it (CGP 15.1 example 2, 15.2 example 2) ---- */
  const term = (k, c) => `${k === 1 ? '' : k}x${c > 0 ? ' + ' + c : c < 0 ? ' − ' + (-c) : ''}`;
  function angAlgebra() {
    const kind = pick(['line', 'point', 'tri']);
    const total = kind === 'point' ? 360 : 180;
    let parts, x0;
    for (;;) {
      x0 = rand(10, 40);
      const n = kind === 'point' ? pick([3, 4]) : 3;
      parts = [];
      for (let i = 0; i < n; i++) parts.push([rand(1, 3), pick([0, 0, rand(5, 40), -rand(5, 15)])]);
      if (kind === 'tri' && Math.random() < 0.5) parts = [[1, 0], [2, 0], [3, 0]];
      const known = rand(0, 1) && kind !== 'tri' ? rand(30, 90) : 0;
      if (known) parts.push([0, known]);
      const sum = parts.reduce((s2, p) => s2 + p[0] * x0 + p[1], 0);
      const vals = parts.map((p) => p[0] * x0 + p[1]);
      if (sum !== total || vals.some((v) => v < 15)) continue;
      break;
    }
    const k = parts.reduce((s2, p) => s2 + p[0], 0), c = parts.reduce((s2, p) => s2 + p[1], 0);
    const labels = parts.map((p) => (p[0] ? term(p[0], p[1]) + '°' : `${p[1]}°`));
    const vals = parts.map((p) => p[0] * x0 + p[1]);
    let svg;
    if (kind === 'tri') {
      const A = vals[0], B = vals[1];
      const t = triPts(A, B), K = new Kit(320, 220);
      K.poly([t.A, t.B, t.C]);
      K.angle(t.A, t.B, t.C, { label: labels[0] }); K.angle(t.B, t.A, t.C, { label: labels[1] }); K.angle(t.C, t.A, t.B, { label: labels[2] });
      svg = K.svg('Not drawn accurately');
    } else {
      const K = new Kit(320, kind === 'line' ? 190 : 230), O = kind === 'line' ? [160, 150] : [160, 115];
      if (kind === 'line') K.line([20, 150], [300, 150]);
      let dd = kind === 'line' ? 0 : rand(0, 30);
      vals.forEach((v, i) => { if (kind === 'point' || i > 0) K.line(O, rayAt(O, dd, kind === 'line' ? 120 : 100)); K.arc(O, dd, v, { label: labels[i], r: v < 40 ? 34 : 24 }); dd += v; });
      svg = K.svg('Not drawn accurately');
    }
    const fact = kind === 'tri' ? 'tri' : kind === 'line' ? 'line' : 'point';
    const lhs = labels.map((l) => l.replace('°', '')).join(' + ');
    return {
      subject: 'y7ang', sig: `aa:${kind}:${labels.join('|')}`, given: `Find the value of x. (${kind === 'tri' ? 'A triangle' : kind === 'line' ? 'Angles on a straight line' : 'Angles around a point'}.)`, diagram: svg, answer: `x = ${x0}`,
      steps: [
        reasonStep('fact', fact, 'Which fact gives you the equation?', ['line', 'point', 'tri', 'quad']),
        oStep({ key: 'eq', prompt: 'Write the equation:', options: [`${lhs} = ${total}`, `${lhs} = ${total === 180 ? 360 : 180}`, `${lhs} = 90`], answer: `${lhs} = ${total}`,
          wrong: { [`${lhs} = ${total === 180 ? 360 : 180}`]: `${RS[fact]}: use ${total}.`, [`${lhs} = 90`]: '90 is a right angle.' }, hint: `All the angles together make ${total}°.`, why: 'CGP’s method: use the angle fact to form an equation, then solve it.', resultText: `${lhs} = ${total}` }),
        nStep({ key: 'k', prompt: 'Collect the x terms: how many x altogether?', answer: k, traps: { [parts.length]: 'Add the NUMBERS IN FRONT of each x, not the number of angles.' }, hint: `${parts.filter((p) => p[0]).map((p) => p[0]).join(' + ')} = ${k}.`, why: 'Like terms add up.', resultText: `${k}x`, expr: parts.filter((p) => p[0]).map((p) => p[0]).join(' + ') }),
        nStep({ key: 'kx', prompt: c ? `Simplify: ${term(k, c)} = ${total}. So ${k}x = ${total} ${c > 0 ? '− ' + c : '+ ' + (-c)} = ?` : `So ${k}x = ${total}. Nothing to move: ${k}x = ?`, answer: total - c, traps: c ? { [total + c]: `Do the opposite of ${c > 0 ? '+' + c : '−' + (-c)}.` } : {}, hint: `${total} ${c > 0 ? '− ' + c : c < 0 ? '+ ' + (-c) : ''} = ${total - c}.`, why: 'Move the numbers to the other side with the opposite operation.', resultText: `${k}x = ${total - c}`, expr: c ? `${total} ${c > 0 ? '− ' + c : '+ ' + (-c)}` : `${total}` }),
        nStep({ key: 'x', prompt: `x = ${total - c} ÷ ${k} = ?`, answer: x0, hint: `${total - c} ÷ ${k} = ${x0}.`, why: 'Divide by the number in front of x.', longWay: `${lhs} = ${total}\n${term(k, c)} = ${total}\n${k}x = ${total - c}\nx = ${x0}\nCheck: the angles are ${vals.join('°, ')}°`, resultText: `x = ${x0}`, expr: `${total - c} ÷ ${k}`, isAnswer: true }),
      ],
      algebra: { parts, x0, total },
    };
  }

  /* ---- which quadrilaterals have this property? (CGP 15.4 Exercise 6 Q2) ---- */
  const QPROPS = [
    ['4 equal sides', ['square', 'rhombus']], ['4 angles of 90°', ['square', 'rectangle']],
    ['2 pairs of parallel sides', ['square', 'rectangle', 'rhombus', 'parallelogram']], ['at least 1 pair of parallel sides', ['square', 'rectangle', 'rhombus', 'parallelogram', 'trapezium']],
    ['exactly 1 pair of parallel sides', ['trapezium']], ['no parallel sides at all', ['kite']], ['opposite angles equal', ['square', 'rectangle', 'rhombus', 'parallelogram']],
    ['diagonals that cross at 90°', ['square', 'rhombus', 'kite']], ['rotational symmetry of order 2 or more', ['square', 'rectangle', 'rhombus', 'parallelogram']],
  ];
  const QPOOL = ['square', 'rectangle', 'rhombus', 'parallelogram', 'kite', 'trapezium'];
  function shapeHave(lessonOnly) {
    const PROPS_ = lessonOnly ? QPROPS.filter((q) => !/diagonals|rotational/.test(q[0])) : QPROPS;
    let a, b;
    do { a = pick(PROPS_); b = pick(PROPS_); } while (a === b || !b[1].some((x) => a[1].includes(x)) || b[1].filter((x) => a[1].includes(x)).length === a[1].length);
    const both = a[1].filter((x) => b[1].includes(x));
    const ch = (key, prompt, expected, pool, last) => chooseStep({ key, prompt, expected, pool, isAnswer: last,
      hint: `${expected.join(', ')}.`, why: 'Test each shape against the property, one at a time. (A square counts as a rectangle and a rhombus too: it has all their properties.)',
      resultText: expected.join(', '), longWay: last ? `${a[0]}: ${a[1].join(', ')}\nand ${b[0]}: ${both.join(', ')}` : undefined,
      diagnose: (sel) => { const bad = sel.filter((s2) => !expected.includes(s2)); const miss = expected.filter((s2) => !sel.includes(s2)); return say(bad.length ? `A ${bad[0]} does not have that property. Untap it.` : `A ${miss[0]} has it too. Tap it.`); } });
    return {
      subject: 'y7shape', sig: `qh:${a[0]}|${b[0]}`, given: `Which quadrilaterals have ${a[0]} AND ${b[0]}?`, answer: both.join(', '),
      steps: [
        ch('a', `Step 1: tap ALL the quadrilaterals with ${a[0]}.`, a[1], QPOOL, false),
        ch('b', `Step 2: of those, tap the ones that ALSO have ${b[0]}.`, both, a[1].length > 1 ? a[1] : QPOOL, true),
      ],
    };
  }


  /* ================================================================== REVISION: the lesson
     Built only from the class lesson (exercise book notes of 17 and 19 November, the
     corresponding / alternate / co-interior card, and the two class worksheets). */
  const LESSON = {
    parallelogram: ['Opposite sides are equal', 'Opposite angles are equal', '2 pairs of parallel sides'],
    rectangle: ['Opposite sides are equal', 'All four angles are 90°', '2 pairs of parallel sides'],
    square: ['All four sides are equal', 'All four angles are 90°', '2 pairs of parallel sides'],
    rhombus: ['All four sides are equal', 'Opposite angles are equal', '2 pairs of parallel sides'],
    trapezium: ['No sides have to be equal', 'No angles have to be equal', 'Exactly 1 pair of parallel sides'],
    'isosceles trapezium': ['The two sloping sides are equal', 'Angles on the same base are equal', 'Exactly 1 pair of parallel sides'],
    kite: ['2 pairs of equal sides, side by side', '1 pair of equal angles', 'No pairs of parallel sides'],
  };
  G7.LESSON = LESSON;
  const LTYPE = { parallelogram: 'parallelogram', rectangle: 'rectangle', square: 'square', rhombus: 'rhombus', trapezium: 'trapezium', 'isosceles trapezium': 'isotrap', kite: 'kite' };
  function lessonQuad() {
    const names = Object.keys(LESSON), nm = pick(names), f = LESSON[nm];
    const P = onScreen(LTYPE[nm], pick([0, 0, 90]));
    const pool = (i) => shuffle([...new Set(names.map((n) => LESSON[n][i]))]);
    if (Math.random() < 0.5) {
      const kinds = ['sides', 'angles', 'parallel sides'];
      const steps = [0, 1, 2].map((i) => oStep({ key: 'f' + i, prompt: `From your notes: what about the ${kinds[i]} of a ${nm}?`, options: pool(i), answer: f[i],
        wrong: Object.fromEntries(pool(i).filter((o) => o !== f[i]).map((o) => [o, `That one belongs to a different shape. For a ${nm}, your notes say: “${f[i]}”.`])),
        hint: f[i] + '.', why: `Your notes for the ${nm}: ${f.join('; ')}.`, resultText: f[i], isAnswer: i === 2, longWay: i === 2 ? `${nm}:\n${f.join('\n')}` : undefined }));
      return { subject: 'y7shape', sig: `lq:${nm}:facts`, given: `This is a${/^[aeiou]/.test(nm) ? 'n' : ''} ${nm}. What do your notes say about it?`, diagram: quadSVG(P).svg, answer: f[2], steps };
    }
    const opts = names.slice();
    return { subject: 'y7shape', sig: `lq:${nm}:name`, given: `Which shape is this? ${f.join('. ')}.`, answer: nm,
      steps: [
        oStep({ key: 'par', prompt: `Start with the parallel sides: “${f[2]}”. Which shapes does that leave?`, options: ['parallelogram, rectangle, square, rhombus', 'trapezium, isosceles trapezium', 'kite'],
          answer: /2 pairs/.test(f[2]) ? 'parallelogram, rectangle, square, rhombus' : /Exactly 1/.test(f[2]) ? 'trapezium, isosceles trapezium' : 'kite',
          wrong: { 'parallelogram, rectangle, square, rhombus': 'Those four have 2 pairs of parallel sides.', 'trapezium, isosceles trapezium': 'Those two have exactly 1 pair of parallel sides.', kite: 'The kite has no pairs of parallel sides.' },
          hint: '2 pairs: parallelogram family. Exactly 1: trapeziums. None: kite.', why: 'Sorting by parallel sides first narrows it down fast.', resultText: f[2] }),
        oStep({ key: 'name', prompt: `Now use the other two facts: “${f[0]}” and “${f[1]}”. Which shape?`, options: opts, answer: nm,
          wrong: Object.fromEntries(opts.filter((o) => o !== nm).map((o) => [o, `A ${o}: ${LESSON[o].join('; ')}. That doesn't match all three facts.`])),
          hint: `${f[0]}; ${f[1]}: ${nm}.`, why: `${nm}: ${f.join('; ')}.`, longWay: f.join('\n') + `\nso it is a ${nm}`, resultText: nm, isAnswer: true }),
      ] };
  }

  function lessonNotation() {
    const kind = pick(['parallel', 'length', 'angle', 'angle', 'para-notation', 'order']);
    if (kind === 'angle') return angNotation();
    if (kind === 'parallel') {
      const truths = ['They never meet', 'They are always the same distance apart', 'They are marked with matching arrows'];
      const lie = pick(['They meet at a right angle', 'They always have the same length', 'They must be horizontal', 'They are marked with tick marks']);
      return { subject: 'y7ang', sig: `ln:par:${lie}`, given: 'Parallel lines: which statement is NOT true?', answer: lie,
        steps: [
          oStep({ key: 'not', prompt: 'Your notes give three facts about parallel lines. Which statement is NOT one of them (and is false)?', options: shuffle([...truths, lie]), answer: lie,
            wrong: Object.fromEntries(truths.map((t) => [t, `That one is true: it is in your notes. Parallel lines never meet, are always the same distance apart, and are marked with matching arrows.`])),
            hint: 'Never meet, same distance apart, matching arrows. The other one is false.', why: lie === 'They are marked with tick marks' ? 'Tick marks show equal LENGTHS. Matching arrows show parallel lines.' : 'Parallel lines go in the same direction for ever and never meet.', longWay: truths.join('\n'), resultText: `false: ${lie}`, isAnswer: true }),
        ] };
    }
    if (kind === 'length') {
      const a = pick(['A', 'P', 'K']), b = String.fromCharCode(a.charCodeAt(0) + 1), cm = rand(3, 12);
      const K = new Kit(300, 90); K.line([40, 50], [260, 50]); K.text([40, 72], a); K.text([260, 72], b); K.text([150, 34], `${cm} cm`, '#0a7d34');
      return { subject: 'y7ang', sig: `ln:len:${a}${cm}`, given: `How do we write the length of this line?`, diagram: K.svg(), answer: `${a}${b} = ${cm} cm`,
        steps: [
          oStep({ key: 'means', prompt: `What does “${a}${b}” mean?`, options: [`The length of the line from ${a} to ${b}`, `The angle at ${a}`, `${a} is parallel to ${b}`], answer: `The length of the line from ${a} to ${b}`,
            wrong: { [`The angle at ${a}`]: 'An angle needs THREE letters and the ∠ sign, like ∠ABC.', [`${a} is parallel to ${b}`]: 'Parallel uses the ∥ sign between two LINES, like AB ∥ DC.' }, hint: `Two letters = the line between them.`, why: `In your notes: “${a}${b} means the length of the line from ${a} to ${b}”.`, resultText: `${a}${b} = the line from ${a} to ${b}` }),
          oStep({ key: 'write', prompt: 'So how do we write its length?', options: [`${a}${b} = ${cm} cm`, `∠${a}${b} = ${cm} cm`, `${a}${b} ∥ ${cm} cm`, `${a} = ${cm} cm`], answer: `${a}${b} = ${cm} cm`,
            wrong: { [`∠${a}${b} = ${cm} cm`]: '∠ is for angles, not lengths.', [`${a}${b} ∥ ${cm} cm`]: '∥ means “is parallel to”.', [`${a} = ${cm} cm`]: 'A single letter is a corner (a point). A length needs both ends.' }, hint: `${a}${b} = ${cm} cm.`, why: `Your notes: “how we write it: ab = 5cm”.`, longWay: `${a}${b} = ${cm} cm`, resultText: `${a}${b} = ${cm} cm`, isAnswer: true }),
        ] };
    }
    if (kind === 'para-notation') {
      const K = new Kit(300, 130);
      K.line([50, 40], [250, 40]); K.line([50, 95], [250, 95]); K.chevron([150, 40], [1, 0], 1); K.chevron([150, 95], [1, 0], 1);
      K.text([34, 40], 'A'); K.text([266, 40], 'B'); K.text([34, 95], 'D'); K.text([266, 95], 'C');
      return { subject: 'y7ang', sig: 'ln:pn', given: 'How do we write that these two lines are parallel?', diagram: K.svg(), answer: 'AB ∥ DC',
        steps: [
          oStep({ key: 'arrows', prompt: 'How can you tell from the picture that the lines are parallel?', options: ['Matching arrows on both lines', 'They are the same length', 'Both lines are labelled with letters'], answer: 'Matching arrows on both lines',
            wrong: { 'They are the same length': 'Same length does not make lines parallel. The matching arrows do.', 'Both lines are labelled with letters': 'Letters only name the lines. The arrows show they are parallel.' }, hint: 'Look for the arrow marks.', why: 'Matching arrows show parallel lines on a diagram.', resultText: 'matching arrows' }),
          oStep({ key: 'write', prompt: 'So we write…', options: ['AB ∥ DC', 'AB = DC', '∠ABDC', 'AB ⊥ DC'], answer: 'AB ∥ DC',
            wrong: { 'AB = DC': '= means the same LENGTH, not parallel.', '∠ABDC': '∠ is for angles, with exactly three letters.', 'AB ⊥ DC': '⊥ means perpendicular (meeting at 90°). These never meet.' }, hint: '∥ means “is parallel to”.', why: 'Your notes: “Parallel lines AB ∥ DC: AB is parallel to DC. Matching arrows show this on a diagram.”', longWay: 'AB ∥ DC\nAB is parallel to DC', resultText: 'AB ∥ DC', isAnswer: true }),
        ] };
    }
    const good = ['A', 'B', 'C', 'D'], P = [[60, 160], [60, 40], [260, 40], [260, 160]];
    const K = new Kit(320, 200); K.poly(P);
    const wrongs = [['A', 'C', 'B', 'D'], ['A', 'B', 'D', 'C'], ['A', 'D', 'B', 'C']];
    const variant = pick([0, 1, 2]);
    const shown = Math.random() < 0.5 ? good : wrongs[variant];
    shown.forEach((l, i) => K.text(add(P[i], [i < 2 ? -14 : 14, i % 3 === 0 ? 12 : -12]), l));
    const ok_ = shown === good;
    return { subject: 'y7ang', sig: `ln:order:${shown.join('')}`, given: 'Are the corners of this rectangle labelled correctly?', diagram: K.svg(), answer: ok_ ? 'Yes' : 'No',
      steps: [
        oStep({ key: 'rule', prompt: 'How must the corners (vertices) of a shape be labelled?', options: ['Capital letters, going round the shape in order', 'Any letters, in any order', 'Small letters, left to right'], answer: 'Capital letters, going round the shape in order',
          wrong: { 'Any letters, in any order': 'The order matters: you go round the shape, A, B, C, D.', 'Small letters, left to right': 'Corners use CAPITAL letters, going round in order.' }, hint: 'Capital letters, round the shape in order.', why: 'Your notes: “corners are named with capital letters going around the shape in order”.', resultText: 'capitals, round in order' }),
        oStep({ key: 'check', prompt: `Walk round the shape: ${shown.join(' → ')}. Is it correct?`, options: ['Yes', 'No'], answer: ok_ ? 'Yes' : 'No',
          wrong: { Yes: 'Walking round the corners in turn, the letters jump across the shape: not in order.', No: 'Going round the shape corner by corner, the letters are A, B, C, D in order. It is correct.' }, hint: ok_ ? 'A, B, C, D round the shape: correct.' : 'The letters jump across a diagonal: wrong.', why: 'Neighbouring corners get neighbouring letters.', longWay: `going round: ${shown.join(', ')}`, resultText: ok_ ? 'correct' : 'not in order', isAnswer: true }),
      ] };
  }

  /* ================================================================== HOMEWORK: like Q7 (letters) */
  function parLetters() {
    const th = niceTheta(), letters = { '0TL': 'a', '0TR': 'b', '0BL': 'c', '0BR': 'd', '1TL': 'e', '1TR': 'f', '1BL': 'g', '1BR': 'h' };
    const rel = pick(['vertical', 'corresponding', 'corresponding', 'alternate', 'alternate', 'cointerior']);
    const from = pick(KEYS.filter((k) => (rel === 'alternate' || rel === 'cointerior' ? isInside(k) : true)));
    const to = KEYS.filter((k) => relation(from, k) === rel)[0];
    const labels = {}; KEYS.forEach((k) => { labels[k] = { t: letters[k], kind: 'letter' }; });
    const d = parallel({ theta: th, labels, names: ['R', 'S', 'T', 'U'] });
    const opts = KEYS.filter((k) => k !== from).map((k) => letters[k]);
    const nameR = { vertical: 'vertically opposite', corresponding: 'corresponding', alternate: 'alternate', cointerior: 'co-interior' }[rel];
    const rk = REL2[rel];
    return { subject: 'y7ang', sig: `pl:${from}:${rel}:${th}`, given: `RS is parallel to TU. Which angle is ${nameR} to angle ${letters[from]}?`, diagram: d.svg, answer: letters[to],
      steps: [
        shapeStep('shape', rk, `${cap(nameR)} angles make which shape?`, `angle ${letters[from]}`),
        oStep({ key: 'letter', prompt: `So which angle is ${nameR} to ${letters[from]}?`, options: opts, answer: letters[to],
          wrong: Object.fromEntries(KEYS.filter((k) => k !== from && k !== to).map((k) => { const r = relation(from, k); return [letters[k], `${letters[from]} and ${letters[k]} are ${r === 'twostep' ? 'not a simple pair' : { vertical: 'vertically opposite', corresponding: 'corresponding', alternate: 'alternate', cointerior: 'co-interior', straight: 'on a straight line' }[r]}. ${cap(nameR)} angles are ${WHERE[rk]}.`]; })),
          hint: `${letters[to]}: ${WHERE[rk]}.`, why: RS[rk] + '.', longWay: `${letters[from]} and ${letters[to]} are ${nameR}`, resultText: `${nameR} to ${letters[from]}: ${letters[to]}`, isAnswer: true }),
      ] };
  }

  /* ================================================================== HOMEWORK: like Q7, Q13 (true / may be true / false) */
  const TFQ = {
    rectangle: [['has four right angles', 'True', 'Every corner of a rectangle is 90°.'], ['has one pair of parallel lines', 'False', 'It has TWO pairs of parallel sides.'], ['has four lines of symmetry', 'False', 'Only two: folding corner to corner does not work.'], ['has rotational symmetry of order 2', 'True', 'It fits after a half turn and after a full turn.']],
    trapezium: [['has one pair of parallel lines', 'True', 'Exactly one pair: that is a trapezium.'], ['has one line of symmetry', 'May be true', 'Only an isosceles trapezium has one.'], ['has rotational symmetry of order 2', 'False', 'That needs two pairs of parallel sides.'], ['has all sides of different lengths', 'May be true', 'Some do; an isosceles one has two equal sides.']],
    parallelogram: [['has two pairs of parallel sides', 'True', 'That is what a parallelogram is.'], ['has opposite angles equal', 'True', 'In your notes: opposite angles are equal.'], ['has two lines of symmetry', 'False', 'A parallelogram has none.'], ['has four right angles', 'May be true', 'Only when it is a rectangle (a special parallelogram).']],
    kite: [['has no pairs of parallel sides', 'True', 'In your notes: no pairs of parallel sides.'], ['has exactly one line of symmetry', 'True', 'Down the middle, through the top and bottom corners.'], ['has rotational symmetry of order 2', 'False', 'Turned upside down it looks different: order 1.'], ['has 1 pair of equal angles', 'True', 'In your notes: 1 pair of equal angles.']],
    rhombus: [['has all four sides equal', 'True', 'In your notes: all four sides are equal.'], ['has diagonals always equal in length', 'False', 'One diagonal is long, one is short (unless it is a square).'], ['has 2 pairs of parallel sides', 'True', 'In your notes: 2 pairs of parallel sides.'], ['has four right angles', 'May be true', 'Only when it is a square.']],
  };
  function shapeTF() {
    const nm = pick(Object.keys(TFQ)), rows = shuffle(TFQ[nm]).slice(0, 3);
    const P = onScreen(nm === 'trapezium' ? pick(['trapezium', 'isotrap', 'righttrap']) : nm, 0);
    const three = rows.some((r) => r[1] === 'May be true') || nm === 'trapezium';
    const opts = three ? ['True', 'May be true', 'False'] : ['True', 'False'];
    return { subject: 'y7shape', sig: `tf:${nm}:${rows.map((r) => r[0]).join('|')}`, given: `True${three ? ', may be true' : ''} or false? These are about a${/^[aeiou]/.test(nm) ? 'n' : ''} ${nm}.`, diagram: quadSVG(P).svg, answer: rows[2][1],
      steps: rows.map((r, i) => oStep({ key: 'r' + i, prompt: `“A ${nm} ${r[0]}.”`, options: opts, answer: r[1],
        wrong: Object.fromEntries(opts.filter((o) => o !== r[1]).map((o) => [o, r[2] + (r[1] === 'May be true' ? ' Some do, some don’t: “may be true”.' : '')])),
        hint: r[2], why: '“May be true” means it depends WHICH one you draw: true for some, false for others.', resultText: `${r[1]}: ${r[0]}`, isAnswer: i === rows.length - 1, longWay: i === rows.length - 1 ? rows.map((x) => `${x[0]}: ${x[1]}`).join('\n') : undefined })) };
  }

  /* ================================================================== HOMEWORK: the real sheets, in order
     Corbettmaths "Angles: Parallel Lines" (16 questions) and "Quadrilaterals" (14), each cut
     into steps. Two levels per sheet, ten questions each (part 2 overlaps part 1). */
  const RP = ['corr', 'alt', 'coint', 'vert', 'line', 'tri', 'iso'];
  const NA = 'Not drawn accurately';
  function v(key, prompt, answer, rule, given, hint, last, longWay) {
    return nStep({ key, prompt, answer, traps: rule && given != null ? trapsFor(rule, given, answer) : {}, hint, why: rule ? RS[rule] + '.' : hint, resultText: `${prompt.replace(/ = \?$/, '').replace(/^Work out |^So /, '')} = ${answer}${/x = \?$|^x$/.test(prompt) ? '' : '°'}`.replace('°°', '°'), expr: hint.replace(/\.$/, ''), isAnswer: !!last, longWay });
  }
  function rsn(key, rule, prompt) { return reasonStep(key, rule, prompt, RP); }
  function hq(n, given, svg, steps, answer) { return { subject: 'y7ang', sig: `hwB:${n}`, given: `Homework Q${n}: ${given}`, diagram: svg, answer, steps }; }
  function sheetB() {
    const L7 = { '0TL': 'a', '0TR': 'b', '0BL': 'c', '0BR': 'd', '1TL': 'e', '1TR': 'f', '1BL': 'g', '1BR': 'h' };
    const lab7 = {}; KEYS.forEach((k) => { lab7[k] = { t: L7[k], kind: 'letter' }; });
    const letterStep = (key, q, from, ans, last) => { const opts = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].filter((l) => l !== from); return oStep({ key, prompt: q, options: opts, answer: ans, wrong: Object.fromEntries(opts.filter((o) => o !== ans).map((o) => [o, 'Vertically opposite: across the X. Corresponding: same position at the other crossing (F). Alternate: between the lines, opposite sides (Z).'])), hint: `${ans}.`, why: 'Use the F, Z and X shapes.', resultText: `${q.replace(/\?$/, '')}: ${ans}`, isAnswer: !!last }); };
    return [
      hq(1, 'AB is parallel to CD. Find x and give a reason.', parallel({ theta: 72, labels: { '0TR': { t: 'x', kind: 'unknown' }, '1TR': '72°' }, names: ['A', 'B', 'C', 'D'] }).svg,
        [shapeStep('s', 'corr', 'x and 72°: which shape?', '72°'), rsn('r', 'corr', 'Give a reason.'), v('x', 'So x = ?', 72, 'corr', 72, 'x = 72.', true, 'x = 72° (corresponding angles are equal)')], '72°'),
      hq(2, 'AB is parallel to CD. Find y and give a reason.', parallel({ phi: -65, gap: 110, theta: 60, labels: { '0BL': '60°', '1TR': { t: 'y', kind: 'unknown' } }, names: ['C', 'D', 'A', 'B'] }).svg,
        [shapeStep('s', 'alt', 'y and 60°: which shape?', '60°'), rsn('r', 'alt', 'Give a reason.'), v('y', 'So y = ?', 60, 'alt', 60, 'y = 60.', true, 'y = 60° (alternate angles are equal)')], '60°'),
      hq(3, 'The arrowed lines are parallel. Find x and give a reason.', parallel({ phi: 90, gap: 120, theta: 111, labels: { '0BR': { t: 'x', kind: 'unknown' }, '1TR': '111°' } }).svg,
        [shapeStep('s', 'coint', 'x and 111°: which shape?', '111°'), rsn('r', 'coint', 'Give a reason.'), v('x', 'So x = 180 − 111 = ?', 69, 'coint', 111, '180 − 111 = 69.', true, 'x = 180 − 111 = 69° (co-interior angles add up to 180°)')], '69°'),
      hq(4, 'KL is parallel to MN. ABC is a straight line. Find x, giving reasons.', parallel({ theta: 121, labels: { '0TR': { t: 'x', kind: 'unknown' }, '1TL': '59°', '1TR': { t: '∠BCN', kind: 'step' } }, ends: ['A', ''], pts: ['B', 'C'], names: ['K', 'L', 'M', 'N'] }).svg,
        [rsn('r1', 'line', '∠BCN sits next to 59°. Which fact finds it?'), v('bcn', 'So ∠BCN = 180 − 59 = ?', 121, 'line', 59, '180 − 59 = 121.'), rsn('r2', 'corr', 'x and ∠BCN: which fact?'), v('x', 'So x = ?', 121, 'corr', 121, 'x = ∠BCN = 121.', true, '∠BCN = 121° (straight line)\nx = 121° (corresponding)')], '121°'),
      hq(5, 'AB is parallel to CD. Find x and y, with reasons.', parallel({ phi: -22, gap: 100, theta: 135, labels: { '0BL': '135°', '1TL': { t: 'x', kind: 'unknown' }, '1BR': { t: 'y', kind: 'unknown' } }, ends: ['H', 'G'], pts: ['E', 'F'], names: ['A', 'B', 'C', 'D'], note: NA }).svg,
        [rsn('r1', 'coint', 'x and 135°: which fact?'), v('x', 'So x = 180 − 135 = ?', 45, 'coint', 135, '180 − 135 = 45.'), rsn('r2', 'vert', 'y and x: which fact?'), v('y', 'So y = ?', 45, 'vert', 45, 'y = x = 45.', true, 'x = 45° (co-interior)\ny = 45° (vertically opposite)')], '45°'),
      hq(6, 'AB is parallel to CD. Find x and y.', free({ pts: { A: [20, 100], B: [340, 100], C: [20, 220], D: [340, 220], E: [85, 40], F: [110, 100], G: [160, 220], H: [180, 268], J: [262, 40], K: [253, 100], L: [235, 220], M: [228, 262] },
        lines: [['A', 'B'], ['C', 'D'], ['E', 'H'], ['J', 'M']], arrows: [['A', 'B', 1, 0.8], ['C', 'D', 1, 0.8]],
        angles: [{ at: 'F', from: 'A', to: 'E', t: '65°' }, { at: 'G', from: 'D', to: 'F', t: 'y', kind: 'unknown' }, { at: 'K', from: 'A', to: 'J', t: '105°' }, { at: 'L', from: 'C', to: 'K', t: 'x', kind: 'unknown' }],
        labels: { A: [-1, 0], B: [1, 0], C: [-1, 0], D: [1, 0], F: [0.6, -0.8], G: [-0.8, 0.6], K: [0.7, -0.7], L: [0.8, 0.6] }, note: NA }).svg,
        [rsn('r1', 'corr', 'x and 105°: which fact?'), v('x', 'So x = ?', 105, 'corr', 105, 'x = 105.'), rsn('r2', 'corr', 'Slide the 65° down to G. Which fact allows that?'), v('y', 'y sits next to that 65° on line CD. So y = 180 − 65 = ?', 115, 'line', 65, '180 − 65 = 115.', true, 'x = 105° (corresponding)\ny = 180 − 65 = 115° (corresponding, then straight line)')], 'y = 115°'),
      hq(7, 'RS is parallel to TU. Name the angles.', parallel({ theta: 62, labels: lab7, names: ['R', 'S', 'T', 'U'] }).svg,
        [letterStep('a', '(a) Which angle is vertically opposite to g?', 'g', 'f'), letterStep('b', '(b) Which angle is corresponding to a?', 'a', 'e'), letterStep('c', '(c) Which angle is alternate to c?', 'c', 'f'), letterStep('d', '(d) Which angle is corresponding to h?', 'h', 'd'), letterStep('e', '(e) Which angle is alternate to d?', 'd', 'e', true)], 'e'),
      hq(8, 'AB ∥ CD and QT = QR. Find y, giving reasons.', free({ pts: { P: [400, 150], Q: [378, 197], R: [323, 318], S: [295, 380], A: [235, 197], B: [655, 197], C: [235, 318], D: [665, 318], T: [518, 197] },
        lines: [['P', 'S'], ['A', 'B'], ['C', 'D'], ['R', 'T']], arrows: [['A', 'B', 1, 0.84], ['C', 'D', 1, 0.82]], ticks: [['Q', 'T', 1], ['Q', 'R', 1]],
        angles: [{ at: 'R', from: 'C', to: 'Q', t: '154°' }, { at: 'T', from: 'B', to: 'R', t: 'y', kind: 'unknown' }], labels: { Q: [-0.2, -1], T: [0, -1], R: [0.3, 1], A: [-1, 0], B: [1, 0], C: [-1, 0], D: [1, 0] }, note: NA }).svg,
        [rsn('r1', 'alt', '∠RQT and ∠QRC: which fact?'), v('rqt', 'So ∠RQT = ?', 154, 'alt', 154, '∠RQT = 154.'), v('qtr', 'QT = QR, so triangle QTR is isosceles. ∠QTR = (180 − 154) ÷ 2 = ?', 13, null, null, '26 ÷ 2 = 13.'), rsn('r3', 'line', 'y and ∠QTR: which fact?'), v('y', 'So y = 180 − 13 = ?', 167, 'line', 13, '180 − 13 = 167.', true, '∠RQT = 154° (alternate)\n∠QTR = 13° (isosceles)\ny = 167° (straight line)')], '167°'),
      hq(9, 'Nigel says CD and EF are parallel. Tim says they are not. Who is right?', free({ pts: { C: [385, 165], D: [345, 335], E: [553, 335], F: [583, 172] }, lines: [['D', 'C'], ['D', 'E'], ['E', 'F']], angles: [{ at: 'D', from: 'C', to: 'E', t: '83°' }, { at: 'E', from: 'D', to: 'F', t: '97°' }], labels: { D: [-0.6, 0.8], E: [0.6, 0.8] }, note: NA }).svg,
        [shapeStep('s', 'coint', 'If CD ∥ EF, what pair would 83° and 97° be?', '83°'), v('sum', 'Add them: 83 + 97 = ?', 180, null, null, '83 + 97 = 180.'),
          oStep({ key: 'who', prompt: 'So who is right?', options: ['Nigel: co-interior angles add to 180°, so the lines are parallel', 'Tim: the angles are different, so not parallel'], answer: 'Nigel: co-interior angles add to 180°, so the lines are parallel', wrong: { 'Tim: the angles are different, so not parallel': 'Co-interior angles are supposed to be different: what matters is that they make 180°. They do.' }, hint: '83 + 97 = 180.', why: 'If co-interior angles add up to 180°, the lines are parallel.', longWay: '83 + 97 = 180\nso CD ∥ EF: Nigel is right', resultText: 'Nigel', isAnswer: true })], 'Nigel'),
      hq(10, 'PQ is parallel to RS. Find x.', free({ pts: { R: [398, 140], Q: [422, 385], P: [187, 238], S: [600, 268], T: intersect([187, 238], [413, 30], [398, 140], [24, 245]) }, hide: ['T'], lines: [['P', 'S'], ['R', 'Q'], ['P', 'Q'], ['R', 'S']], arrows: [['P', 'Q', 1, 0.5], ['R', 'S', 1, 0.5]],
        angles: [{ at: 'T', from: 'P', to: 'Q', t: '105°' }, { at: 'Q', from: 'P', to: 'R', t: '54°' }, { at: 'S', from: 'R', to: 'P', t: 'x', kind: 'unknown' }], note: NA }).svg,
        [rsn('r1', 'alt', '∠SRQ and ∠RQP: which fact?'), v('srq', 'So ∠SRQ = ?', 54, 'alt', 54, '∠SRQ = 54.'), rsn('r2', 'vert', 'The angle at the crossing in the top triangle: which fact?'), v('t', 'So it is ?', 105, 'vert', 105, '105.'), v('x', 'x = 180 − 54 − 105 = ?', 21, null, null, '180 − 159 = 21.', true, '∠SRQ = 54° (alternate)\ncrossing angle = 105° (vertically opposite)\nx = 21° (triangle)')], '21°'),
    ].concat(sheetB2());
  }
  function sheetB2() {
    return [
      hq(11, 'Triangle CDE is isosceles, CD ∥ FE, ∠CED = 30°. Find x.', free({ pts: { C: [452, 120], D: [645, 180], E: [487, 340], F: [185, 248] }, lines: [['C', 'D'], ['D', 'E'], ['E', 'C'], ['F', 'E']], arrows: [['C', 'D', 1, 0.55], ['F', 'E', 1, 0.45]], ticks: [['C', 'E', 1], ['D', 'E', 1]],
        angles: [{ at: 'E', from: 'C', to: 'D', t: '30°' }, { at: 'E', from: 'F', to: 'C', t: 'x', kind: 'unknown' }], note: NA }).svg,
        [v('base', 'The two base angles share 180 − 30 = 150. ∠DCE = 150 ÷ 2 = ?', 75, null, null, '150 ÷ 2 = 75.'), rsn('r', 'alt', 'x and ∠DCE: which fact?'), v('x', 'So x = ?', 75, 'alt', 75, 'x = 75.', true, '∠DCE = 75° (isosceles)\nx = 75° (alternate)')], '75°'),
      hq(12, 'AB is parallel to CD. Find x. Show your working.', free({ pts: { V: [460, 172], C: [285, 490], D: [690, 490], A: [118, 355], X: intersect([460, 172], [-175, 318], [0, 355], [1, 0]), B: intersect([460, 172], [230, 318], [0, 355], [1, 0]) }, hide: ['V', 'X'], lines: [['V', 'C'], ['V', 'D'], ['C', 'D'], ['A', 'B']], arrows: [['A', 'B', 1, 0.75], ['C', 'D', 1, 0.45]],
        angles: [{ at: 'V', from: 'C', to: 'D', t: '51°' }, { at: 'X', from: 'A', to: 'V', t: '116°' }, { at: 'D', from: 'C', to: 'V', t: 'x', kind: 'unknown' }], labels: { A: [-1, 0], B: [1, 0], C: [-1, 0.4], D: [1, 0.4] }, note: NA }).svg,
        [rsn('r1', 'line', 'The angle next to 116° inside the small triangle: which fact?'), v('a', 'So it is 180 − 116 = ?', 64, 'line', 116, '180 − 116 = 64.'), v('b', 'Third angle of the small triangle: 180 − 51 − 64 = ?', 65, null, null, '180 − 115 = 65.'), rsn('r3', 'corr', 'That angle and x: which fact?'), v('x', 'So x = ?', 65, 'corr', 65, 'x = 65.', true, '64° (straight line)\n65° (triangle)\nx = 65° (corresponding)')], '65°'),
      hq(13, 'CE ∥ FI, ∠EDH = 50°, ∠DGF = 100°. Show triangle DGH is isosceles.', free({ pts: { C: [135, 267], E: [685, 267], D: [333, 267], F: [130, 425], I: [690, 425], G: [265, 425], H: [430, 425] }, lines: [['C', 'E'], ['F', 'I'], ['D', 'G'], ['D', 'H']], arrows: [['C', 'E', 1, 0.86], ['F', 'I', 1, 0.86]],
        angles: [{ at: 'D', from: 'E', to: 'H', t: '50°' }, { at: 'G', from: 'F', to: 'D', t: '100°' }], labels: { C: [-1, 0], E: [1, 0], F: [-1, 0], I: [1, 0], D: [0, -1], G: [0, 1], H: [0, 1] } }).svg,
        [v('dgh', '∠DGH = 180 − 100 = ?', 80, 'line', 100, '180 − 100 = 80.'), v('dhg', '∠DHG = ? (alternate to ∠EDH)', 50, 'alt', 50, '∠DHG = 50.'), v('gdh', '∠GDH = 180 − 80 − 50 = ?', 50, null, null, '180 − 130 = 50.'),
          oStep({ key: 'iso', prompt: 'So why is DGH isosceles?', options: ['Two of its angles are equal (50° and 50°)', 'Its angles add up to 180°', 'It has a 100° angle'], answer: 'Two of its angles are equal (50° and 50°)', wrong: { 'Its angles add up to 180°': 'Every triangle does that. Isosceles needs two EQUAL angles.', 'It has a 100° angle': 'The 100° is outside the triangle.' }, hint: '∠DHG = ∠GDH = 50°.', why: 'A triangle with two equal angles is isosceles.', longWay: '∠DGH = 80°, ∠DHG = 50°, ∠GDH = 50°\ntwo equal angles: isosceles', resultText: 'two equal angles: isosceles', isAnswer: true })], 'isosceles'),
      hq(14, 'DEF ∥ GHI. Find angle IHP, with a reason for each stage.', free({ pts: { D: [343, 183], E: [462, 258], F: [630, 362], G: [205, 307], H: [252, 337], I: [485, 480], P: [538, 410] }, lines: [['D', 'F'], ['G', 'I'], ['E', 'H'], ['E', 'P'], ['H', 'P']], arrows: [['D', 'F', 1, 0.94], ['G', 'I', 1, 0.94]],
        angles: [{ at: 'E', from: 'D', to: 'H', t: '58°' }, { at: 'E', from: 'F', to: 'P', t: '30°' }, { at: 'P', from: 'E', to: 'H', t: '37°' }, { at: 'H', from: 'I', to: 'P', t: 'x', kind: 'unknown' }], labels: { E: [0.2, -1], H: [-0.4, 1], P: [0.6, 0.8] }, note: NA }).svg,
        [v('hep', '∠HEP = 180 − 58 − 30 = ?', 92, null, null, '180 − 88 = 92.'), v('ehp', '∠EHP = 180 − 92 − 37 = ?', 51, null, null, '180 − 129 = 51.'), v('ehg', '∠EHG = 180 − 58 = ? (co-interior with ∠DEH)', 122, 'coint', 58, '180 − 58 = 122.'), v('x', 'x = 180 − 122 − 51 = ?', 7, null, null, '180 − 173 = 7.', true, '∠HEP = 92° (straight line)\n∠EHP = 51° (triangle)\n∠EHG = 122° (co-interior)\nx = 7° (straight line)')], '7°'),
      hq(15, 'QS ∥ RT, ∠PQS = 46°, ∠RTS : ∠RTU = 7 : 5. Find angle RPU.', free({ pts: { P: [215, 357], Q: [445, 225], R: [567, 158], S: [420, 335], T: [525, 326], U: [628, 316] }, lines: [['P', 'R'], ['P', 'U'], ['Q', 'S'], ['R', 'T']], arrows: [['S', 'Q', 1, 0.6], ['T', 'R', 1, 0.6]],
        angles: [{ at: 'Q', from: 'P', to: 'S', t: '46°' }, { at: 'P', from: 'R', to: 'U', t: 'x', kind: 'unknown' }], labels: { S: [0, 1], T: [0, 1], U: [1, 0.3] }, note: NA }).svg,
        [v('part', '∠RTS + ∠RTU = 180 and the ratio has 7 + 5 = 12 parts. One part = 180 ÷ 12 = ?', 15, null, null, '180 ÷ 12 = 15.'), v('rts', '∠RTS = 7 × 15 = ?', 105, null, null, '7 × 15 = 105.'), v('prt', '∠PRT = ? (corresponding to ∠PQS)', 46, 'corr', 46, '∠PRT = 46.'), v('x', 'x = 180 − 46 − 105 = ?', 29, null, null, '180 − 151 = 29.', true, 'one part = 15°, ∠RTS = 105°\n∠PRT = 46° (corresponding)\nx = 29° (triangle PRT)')], '29°'),
      hq(16, 'AB and CD are parallel. Work out x.', parallel({ phi: -63, gap: 110, theta: 45, labels: { '0TL': '5x + 10°', '1BR': '7x − 40°' }, names: ['C', 'D', 'A', 'B'] }).svg,
        [oStep({ key: 'eq', prompt: 'The two angles are equal (across the X, then an F). Which equation?', options: ['7x − 40 = 5x + 10', '7x − 40 + 5x + 10 = 180', '7x − 40 + 5x + 10 = 360'], answer: '7x − 40 = 5x + 10', wrong: { '7x − 40 + 5x + 10 = 180': 'They are equal, not adding to 180°.', '7x − 40 + 5x + 10 = 360': '360 is round a point.' }, hint: 'Equal angles: one = the other.', why: 'Vertically opposite, then corresponding: the two angles are equal.', resultText: '7x − 40 = 5x + 10' }),
          nStep({ key: 'two', prompt: 'Take 5x from both sides, then add 40: 2x = ?', answer: 50, traps: { 30: 'Add the 40 to the 10: 2x = 50.' }, hint: '10 + 40 = 50.', why: 'Get the x terms on one side and the numbers on the other.', resultText: '2x = 50', expr: '10 + 40' }),
          nStep({ key: 'x', prompt: 'x = 50 ÷ 2 = ?', answer: 25, hint: '50 ÷ 2 = 25.', why: 'Divide by 2.', longWay: '7x − 40 = 5x + 10\n2x = 50\nx = 25 (both angles are 135°)', resultText: 'x = 25', expr: '50 ÷ 2', isAnswer: true })], 'x = 25'),
    ];
  }
  function multiShapes(types) {
    const K = new Kit(340, 150), labels = ['A', 'B', 'C', 'D'];
    types.forEach((t, i) => {
      let p = makeShape(t); const fl = p.map((q) => [q[0], -q[1]]); const f = fitter(fl, 80, 100, 8);
      const P = fl.map(f).map((q) => [q[0] + 4 + i * 84, q[1] + 10]);
      K.poly(P); K.text([44 + i * 84, 132], labels[i]);
    });
    return K.svg();
  }
  function hqA(n, given, svg, steps, answer) { return { subject: 'y7shape', sig: `hwA:${n}`, given: `Homework Q${n}: ${given}`, diagram: svg || undefined, answer, steps }; }
  const nm5 = ['square', 'rhombus', 'rectangle', 'kite', 'trapezium'];
  function pickName(key, q, list, ans, last, why) {
    return oStep({ key, prompt: q, options: list, answer: ans, wrong: Object.fromEntries(list.filter((o) => o !== ans).map((o) => [o, `A ${o} has ${PROPS[o] || 'different properties'}. This is a ${ans}: ${PROPS[ans] || ''}.`])), hint: `${ans}.`, why: why || `${ans}: ${PROPS[ans] || ''}.`, resultText: ans, isAnswer: !!last });
  }
  function yn(key, q, ans, why, last, opts) {
    const o = opts || ['True', 'False'];
    return oStep({ key, prompt: q, options: o, answer: ans, wrong: Object.fromEntries(o.filter((x) => x !== ans).map((x) => [x, why])), hint: why, why, resultText: `${ans}`, isAnswer: !!last });
  }
  function sheetA() {
    const K1 = new Kit(340, 150);
    K1.poly([[30, 30], [100, 30], [100, 100], [30, 100]]); K1.poly([[150, 100], [180, 30], [240, 30], [270, 100]]); K1.poly([[310, 22], [335, 40], [310, 112], [285, 40]]);
    K1.text([65, 128], 'A'); K1.text([210, 128], 'B'); K1.text([310, 132], 'C');
    const K6 = new Kit(340, 130); K6.poly([[25, 30], [150, 30], [150, 100], [25, 100]]); K6.poly([[200, 100], [240, 30], [330, 30], [290, 100]]); K6.text([88, 118], 'first'); K6.text([265, 118], 'second');
    const grid = new Kit(300, 260);
    for (let c = 0; c < 9; c++) grid.line([20 + c * 30, 15], [20 + c * 30, 225], { col: '#c9d6df', w: 1 });
    for (let r = 0; r < 8; r++) grid.line([20, 15 + r * 30], [260, 15 + r * 30], { col: '#c9d6df', w: 1 });
    grid.line([50, 45], [50, 165]); grid.text([36, 38], 'C'); grid.text([36, 172], 'D');
    const PA = onScreen('parallelogram', 0);
    return [
      hqA(1, 'The three shapes are a square, rhombus, rectangle, kite or trapezium. Name each.', K1.svg(), [pickName('a', 'Shape A is called a…', nm5, 'square'), pickName('b', 'Shape B is called a…', nm5, 'trapezium'), pickName('c', 'Shape C is called a…', nm5, 'kite', true)], 'kite'),
      hqA(2, 'A quadrilateral is drawn below.', quadSVG([[160, 20], [205, 75], [160, 195], [115, 75]], { marks: false }).svg, [pickName('n', '(a) Its name?', ['square', 'rhombus', 'kite', 'trapezium', 'parallelogram'], 'kite'), nStep({ key: 'l', prompt: '(b) How many lines of symmetry does it have?', answer: 1, pool: [0, 1, 2, 4], hint: 'One: down the middle, top to bottom.', why: 'A kite has exactly one line of symmetry.', resultText: '1 line of symmetry', expr: 'the vertical fold', isAnswer: true })], '1'),
      hqA(3, 'Write down the mathematical name of the shape.', quadSVG([[110, 30], [200, 30], [270, 150], [110, 150]], { marks: false, h: 180 }).svg, [nStep({ key: 'p', prompt: 'How many pairs of parallel sides does it have?', answer: 1, pool: [0, 1, 2], hint: 'Top and bottom are parallel; the slanted side is not.', why: 'Exactly 1 pair of parallel sides makes a trapezium.', resultText: '1 pair', expr: 'top and bottom only' }), pickName('n', 'So its name is…', ['rectangle', 'parallelogram', 'trapezium', 'kite'], 'trapezium', true, 'One pair of parallel sides: trapezium (a right-angled one).')], 'trapezium'),
      hqA(4, 'Which drawing is which?', multiShapes(['rectangle', 'kite', 'parallelogram', 'isotrap']), [oStep({ key: 'k', prompt: '(a) Which one is a kite?', options: ['A', 'B', 'C', 'D'], answer: 'B', wrong: { A: 'A is a rectangle.', C: 'C is a parallelogram.', D: 'D is a trapezium.' }, hint: 'B: two short sides on top, two long below.', why: 'A kite: 2 pairs of equal sides side by side.', resultText: 'kite: B' }), oStep({ key: 'p', prompt: '(b) Which one is a parallelogram?', options: ['A', 'B', 'C', 'D'], answer: 'C', wrong: { A: 'A has right angles: a rectangle.', B: 'B is a kite.', D: 'D has only one pair of parallel sides: a trapezium.' }, hint: 'C: slanted, 2 pairs of parallel sides.', why: 'A parallelogram: 2 pairs of parallel sides, no right angles.', resultText: 'parallelogram: C', isAnswer: true })], 'C'),
      hqA(5, 'A quadrilateral with two pairs of parallel sides.', quadSVG(PA, { marks: true }).svg, [pickName('n', '(a) Its name?', ['rectangle', 'rhombus', 'parallelogram', 'trapezium', 'kite'], 'parallelogram'), nStep({ key: 'l', prompt: '(b) How many lines of symmetry?', answer: 0, pool: [0, 1, 2, 4], hint: 'None: no fold makes the halves match.', why: 'A parallelogram has no lines of symmetry.', resultText: '0', expr: 'no matching fold' }), pickName('t', '(c) Which of these has exactly two lines of symmetry?', ['rectangle', 'square', 'kite', 'trapezium'], 'rectangle', true, 'A rectangle has 2 (a square has 4, a kite 1).')], 'rectangle'),
      hqA(6, 'Two quadrilaterals, then a rhombus.', K6.svg(), [pickName('a', 'Name the first.', ['square', 'rectangle', 'rhombus', 'parallelogram'], 'rectangle'), pickName('b', 'Name the second.', ['square', 'rectangle', 'rhombus', 'parallelogram'], 'parallelogram'), oStep({ key: 'r', prompt: 'A rhombus has…', options: ['all four sides equal, opposite angles equal', 'four right angles', 'exactly one pair of parallel sides'], answer: 'all four sides equal, opposite angles equal', wrong: { 'four right angles': 'That is a square or rectangle.', 'exactly one pair of parallel sides': 'That is a trapezium.' }, hint: 'Your notes: all four sides equal, opposite angles equal.', why: 'Rhombus: all four sides equal, opposite angles equal, 2 pairs of parallel sides.', resultText: 'all sides equal', isAnswer: true })], 'rhombus'),
      hqA(7, 'True or false? About a rectangle.', quadSVG([[100, 30], [260, 30], [260, 130], [100, 130]], { marks: false, h: 160 }).svg, [yn('a', 'A rectangle has four right angles.', 'True', 'Every corner is 90°.'), yn('b', 'A rectangle has one pair of parallel lines.', 'False', 'It has TWO pairs.'), yn('c', 'A rectangle has four lines of symmetry.', 'False', 'Only two.'), yn('d', 'A rectangle has rotational symmetry of order 2.', 'True', 'It fits after a half turn.', true)], 'True'),
      hqA(8, 'Choose from: kite, rectangle, rhombus, square, parallelogram.', '', [pickName('a', '(a) All four sides the same length. All four angles equal.', ['kite', 'rectangle', 'rhombus', 'square', 'parallelogram'], 'square'), pickName('b', '(b) Two pairs of parallel sides. Opposite angles equal. No lines of symmetry.', ['kite', 'rectangle', 'rhombus', 'square', 'parallelogram'], 'parallelogram'), pickName('c', '(c) All four sides the same length. No right angles.', ['kite', 'rectangle', 'rhombus', 'square', 'parallelogram'], 'rhombus', true)], 'rhombus'),
      hqA(9, 'Put square, kite and parallelogram in the table (parallel lines × line symmetry).', '', [
        oStep({ key: 's', prompt: 'Square goes in…', options: ['Two pairs of parallel lines + line symmetry', 'Two pairs of parallel lines + no line symmetry', 'No parallel lines + line symmetry'], answer: 'Two pairs of parallel lines + line symmetry', wrong: { 'Two pairs of parallel lines + no line symmetry': 'A square has 4 lines of symmetry.', 'No parallel lines + line symmetry': 'A square has 2 pairs of parallel sides.' }, hint: '2 pairs of parallel sides, 4 lines of symmetry.', why: 'Square: 2 pairs parallel, symmetrical.', resultText: 'square: parallel + symmetry' }),
        oStep({ key: 'k', prompt: 'Kite goes in…', options: ['Two pairs of parallel lines + line symmetry', 'No parallel lines + line symmetry', 'No parallel lines + no line symmetry'], answer: 'No parallel lines + line symmetry', wrong: { 'Two pairs of parallel lines + line symmetry': 'A kite has no pairs of parallel sides.', 'No parallel lines + no line symmetry': 'A kite has 1 line of symmetry.' }, hint: 'No parallel sides, 1 line of symmetry.', why: 'Kite: no parallel sides, one mirror line.', resultText: 'kite: no parallel, symmetry' }),
        oStep({ key: 'p', prompt: 'Parallelogram goes in…', options: ['Two pairs of parallel lines + line symmetry', 'Two pairs of parallel lines + no line symmetry', 'No parallel lines + line symmetry'], answer: 'Two pairs of parallel lines + no line symmetry', wrong: { 'Two pairs of parallel lines + line symmetry': 'A parallelogram has NO lines of symmetry.', 'No parallel lines + line symmetry': 'It has 2 pairs of parallel sides.' }, hint: '2 pairs parallel, no line symmetry.', why: 'Parallelogram: 2 pairs parallel, no mirror lines.', resultText: 'parallelogram: parallel, no symmetry', isAnswer: true })], 'two pairs, no symmetry'),
      hqA(10, 'Complete the table: pairs of parallel sides, and are the diagonals always equal?', '', [nStep({ key: 'rp', prompt: 'Rhombus: pairs of parallel sides?', answer: 2, pool: [0, 1, 2], hint: '2.', why: 'Rhombus: 2 pairs of parallel sides (your notes).', resultText: 'rhombus: 2', expr: '2 pairs' }), nStep({ key: 'tp', prompt: 'Trapezium: pairs of parallel sides?', answer: 1, pool: [0, 1, 2], hint: '1.', why: 'Trapezium: exactly 1 pair (your notes).', resultText: 'trapezium: 1', expr: 'exactly 1 pair' }), yn('sd', 'Square: diagonals always equal?', 'Yes', 'A square’s diagonals are the same length.', false, ['Yes', 'No']), yn('rd', 'Rhombus: diagonals always equal?', 'No', 'One is long and one is short (unless it is a square).', true, ['Yes', 'No'])], 'No'),
      hqA(11, 'Which quadrilateral has rotational symmetry of order 2?', '', [pickName('n', 'Choose one:', ['parallelogram', 'square', 'kite', 'trapezium'], 'parallelogram', true, 'A parallelogram fits after a half turn: order 2. A square is order 4, a kite and a trapezium order 1.')], 'parallelogram'),
      hqA(12, 'James: “two pairs of equal sides means it must be a rectangle or a parallelogram.” Why is he wrong?', '', [oStep({ key: 'k', prompt: 'Which shape proves James wrong?', options: ['a kite', 'a square', 'a trapezium'], answer: 'a kite', wrong: { 'a square': 'A square is a special rectangle, so it does not prove him wrong.', 'a trapezium': 'A trapezium does not have two pairs of equal sides.' }, hint: 'Kite: 2 pairs of equal sides, side by side.', why: 'A kite has 2 pairs of equal sides (side by side) and is not a rectangle or a parallelogram. One counter-example is enough.', longWay: 'a kite: 2 pairs of equal sides, side by side', resultText: 'a kite', isAnswer: true })], 'kite'),
      hqA(13, 'Maisie draws a trapezium. True, may be true, or false?', quadSVG(onScreen('trapezium', 0), { marks: true }).svg, TFQ.trapezium.map((r, i) => yn('r' + i, `The trapezium ${r[0]}.`, r[1], r[2], i === 3, ['True', 'May be true', 'False'])), 'May be true'),
      hqA(14, 'Draw CDEF: CD = 4 cm, ∠CDE = 90°, CD is twice DE, CF ∥ DE, CF = 5 cm.', grid.svg(), [nStep({ key: 'de', prompt: 'CD = 4 cm and CD is twice DE. So DE = ? cm', answer: 2, pool: [2, 4, 8, 5], hint: '4 ÷ 2 = 2.', why: 'Twice DE is 4, so DE is half of 4.', resultText: 'DE = 2 cm', expr: '4 ÷ 2' }), oStep({ key: 'dir', prompt: '∠CDE = 90°. Which way does DE go from D?', options: ['Straight across (along a grid line)', 'Straight up', 'Diagonally'], answer: 'Straight across (along a grid line)', wrong: { 'Straight up': 'Up is along CD. 90° to it is across.', Diagonally: 'A diagonal is not at 90° to CD.' }, hint: 'CD goes up and down, so 90° is across.', why: 'Perpendicular to an up-and-down line is across.', resultText: 'DE goes across' }), nStep({ key: 'cf', prompt: 'CF ∥ DE (also across) and CF = 5 cm. How many squares from C is F?', answer: 5, pool: [2, 4, 5, 6], hint: '5 cm = 5 squares.', why: 'Each square is 1 cm.', resultText: 'F is 5 squares across from C', expr: '5 cm' }), pickName('n', 'Join E to F. What shape is CDEF?', ['rectangle', 'trapezium', 'kite', 'parallelogram'], 'trapezium', true, 'CF ∥ DE but CD is not parallel to EF: exactly 1 pair of parallel sides, a (right-angled) trapezium.')], 'trapezium'),
    ];
  }
  function inOrder(list, from) { let i = 0; return () => { const q = list()[from + (i % 10)]; i++; return q; }; }
  const sheetB1 = inOrder(sheetB, 0), sheetB2gen = inOrder(sheetB, 6), sheetA1 = inOrder(sheetA, 0), sheetA2 = inOrder(sheetA, 4);

  /* ---- no steps: the same questions with the scaffolding removed ---- */
  function soloFrom(gens) {
    const U = () => ((root.WAC && root.WAC.unaidedFrom) ? root.WAC : require('./unaided.js'));
    return function solo() {
      const out = U().unaidedFrom(pick(gens)());
      return U().unaidedIsSelfContained(out.steps[0]) ? out : solo();
    };
  }
  const angSolo = soloFrom([() => parOne(), parChain, () => parTriangle(['between', 'cut', 'bow']), angFacts]);
  const shapeSolo = soloFrom([() => shapeTree(true), quadSpecial, lessonQuad]);

  const api = {
    angNotation, angFacts, angAlgebra, angTriangle, lessonNotation, lessonQuad, parLetters, shapeTF, sheetB1, sheetB2gen, sheetA1, sheetA2, sheetA, sheetB, parSpot, parOne, parChain, parTriangle, parConverse, parAlgebra, angSolo,
    parReflex,
    shapeTree, triTypes, shapeHave, shapeDiag, shapeSym, polySym, shapeClues, shapeASN, quadAngles, quadSpecial, polySum, polyRegular, polyMissing, shapeSolo,
    _g7: { LESSON: G7.LESSON, relation, valueOf, isInside, measure, facts, classify, makeShape, onScreen, KEYS, DATA, CLUES, ASN, parallel },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
