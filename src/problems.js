/* problems.js — build problems for each World Cup round, plus worksheet samples
   and football story problems. Every problem carries its own vertical steps. */
(function (root) {
  const W = root.WAC || require('./steps.js');
  const { Fraction, fmtN, side, typeASteps, typeBSteps, warmupSteps, bracketSteps } = W;

  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const nz = (min, max) => { let v = 0; while (v === 0) v = rand(min, max); return v; };
  const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  // ---- problem constructors ----
  function problemWarm(b, c, story) {
    return { subject: 'algebra', type: 'warmup', given: `${side(1, b)} = ${fmtN(c)}`,
      answer: new Fraction(c - b, 1), steps: warmupSteps(b, c), story: story || null };
  }
  function problemA(a, b, c, story) {
    return { subject: 'algebra', type: 'A', given: `${side(a, b)} = ${fmtN(c)}`,
      answer: new Fraction(c - b, a), steps: typeASteps(a, b, c), story: story || null };
  }
  function problemB(a, b, c, d, story) {
    return { subject: 'algebra', type: 'B', given: `${side(a, b)} = ${side(c, d)}`,
      answer: new Fraction(d - b, a - c), steps: typeBSteps(a, b, c, d), story: story || null };
  }
  // a(x + b) = c — the bracket has to be expanded before anything else moves.
  function problemC(a, b, c, story) {
    return { subject: 'algebra', type: 'C', given: `${a}(${side(1, b)}) = ${fmtN(c)}`,
      answer: new Fraction(c - a * b, a), steps: bracketSteps(a, b, c), story: story || null };
  }

  // ---- worksheet samples (so the app shows the real ones too) ----
  const SAMPLE_A = [[5, 3, 7], [9, 6, 10], [72, -32, 144], [63, -12, 22]];
  const SAMPLE_B = [[10, -2, 3, 5], [60, 12, 22, -3], [33, -10, 2, 3], [32, 3, -2, 7]];

  // ---- football story problems (whole-number answers only) ----
  const STORY_BANK = [
    () => problemA(3, 2, 14, 'A striker scores x goals in each of 3 group matches, then 2 more in a friendly — 14 goals in total. Goals per group match?'),
    () => problemA(2, 2, 12, 'A player runs x km each half plus 2 km in extra time, 12 km total. How far per half?'),
    () => problemB(4, 1, 2, 7, "Team A has scored 4x + 1 goals this tournament; Team B has scored 2x + 7. They're level. Find x."),
    () => problemWarm(5, 50, 'A stadium has x rows of seats. Add 5 VIP seats and it holds 50. How many rows?'),
  ];
  function randomStory() {
    // build a fresh whole-answer story
    if (Math.random() < 0.5) {
      const w = rand(2, 9), m = rand(2, 5), p = rand(1, 6), c = m * w + p;
      const kits = ['group match', 'training drill', 'penalty round'];
      return problemA(m, p, c, `A player scores x goals in each of ${m} ${pick(kits)}s, then ${p} more, ${c} in total. Goals each time?`);
    }
    const w = rand(2, 8), a = rand(3, 6), cc = rand(1, a - 1), b = rand(1, 6), d = b + (a - cc) * w;
    return problemB(a, b, cc, d, `Team A has ${side(a, b)} points; Team B has ${side(cc, d)}. They're level. Find x.`);
  }

  // ---- per-round random generators ----
  // Type A from a chosen numerator N = c - b so we control the answer exactly.
  function genA(Nmin, Nmax, allowNegConst) {
    const a = rand(2, 9);
    const N = nz(Nmin, Nmax);
    const b = allowNegConst ? nz(-12, 12) : rand(1, 12);
    return problemA(a, b, b + N);
  }
  function genWarm() {
    const answer = rand(1, 12), b = nz(-10, 10);
    return problemWarm(b, answer + b);
  }
  function genB(negs) {
    const k = negs ? nz(-8, 8) : rand(2, 9);
    const c = negs ? nz(-6, 6) : rand(1, 8);
    const a = c + k;
    if (a === 0) return genB(negs);        // avoid 0x on the left
    const R = nz(-15, 15);
    const b = negs ? nz(-12, 12) : rand(1, 12);
    const d = b + R;
    if (d === 0) return genB(negs);        // keep a real number on the right
    return problemB(a, b, c, d);
  }

  // a(x + b) = c with a whole-number answer.
  function genBracket(hard) {
    const a = rand(2, hard ? 8 : 5);
    const b = hard ? nz(-9, 9) : nz(-6, 6);
    const ans = hard ? nz(-8, 12) : rand(1, 12);
    return problemC(a, b, a * (ans + b));
  }
  const ROUNDS = [
    { id: 'warmup', name: 'Friendly (Warm-up)', badge: '🤝',
      generate: () => Math.random() < 0.35 ? problemWarm(...pickWarmSample()) : genWarm() },
    { id: 'group', name: 'Group Stage', badge: '⚽',
      generate: () => Math.random() < 0.4 ? problemA(...pick(SAMPLE_A)) : genA(1, 20, false) },
    { id: 'r16', name: 'Round of 16', badge: '🥅',
      generate: () => genA(-20, -1, true) },
    { id: 'qf', name: 'Quarter-final', badge: '🏟️',
      generate: () => Math.random() < 0.4 ? problemB(...pick(SAMPLE_B)) : genB(false) },
    { id: 'sf', name: 'Semi-final', badge: '🥈',
      generate: () => Math.random() < 0.5 ? genA(-20, 20, true) : genB(true) },
    // Brackets — the first thing Y7 meets that the earlier rounds don't prepare you for.
    { id: 'final', name: 'The Final', badge: '⭐', stretch: true,
      generate: () => Math.random() < 0.55 ? genBracket(true) : genB(true) },
  ];
  function pickWarmSample() {
    const answer = rand(2, 9), b = nz(-8, 8);
    return [b, answer + b];
  }

  function roundById(id) { return ROUNDS.find(r => r.id === id) || ROUNDS[1]; }

  // ===================== other subjects =====================
  const T = W; // topics live on the same WAC object

  // ---- HCF ----
  const HCF_WARM = [[10, 15], [12, 18], [14, 21], [9, 15], [8, 12], [6, 9]];
  const HCF_MAIN = [[4, 14], [6, 9], [9, 21], [8, 12], [30, 45], [40, 60], [28, 63], [24, 36], [16, 28], [18, 45]];
  const HCF_BIG = [[48, 72], [36, 60], [24, 64], [45, 60], [42, 56], [40, 72], [39, 65]];
  const genPair = (lo, hi) => { let a = rand(lo, hi), b = rand(lo, hi); while (a === b) b = rand(lo, hi); return [a, b]; };
  function hcfStory() {
    const bank = [
      () => T.hcfProblem(36, 45, 'Alannah has ribbons 36 cm and 45 cm long. She cuts them into equal shorter lengths with none left over. What is the longest each piece can be?'),
      () => T.hcfProblem(24, 40, 'A baker has 24 muffins and 40 cookies. She makes identical treat bags using them all. What is the greatest number of bags?'),
    ];
    return pick(bank)();
  }

  // ---- LCM ----
  const LCM_WARM = [[2, 3], [4, 5], [2, 5], [3, 4], [6, 8], [4, 6]];
  const LCM_MAIN = [[5, 6], [3, 8], [4, 10], [5, 8], [6, 8], [9, 12], [12, 20], [8, 12], [10, 15], [6, 15]];
  const okLcm = (a, b) => { const L = W.lcm(a, b); return L / a <= 8 && L / b <= 8; };
  function genLcmPair(lo, hi) { let p; let g = 0; do { p = genPair(lo, hi); g++; } while (!okLcm(p[0], p[1]) && g < 40); return p; }
  function lcmStory() {
    const bank = [
      () => T.lcmProblem(8, 6, 'A toad croaks every 8 seconds and a frog every 6 seconds. They croak together now — after how many seconds will they next croak together?'),
      () => T.lcmProblem(12, 18, 'A bus leaves every 12 minutes and a train every 18 minutes. They leave together at 8am — after how many minutes do they next leave together?'),
      () => T.lcmProblem(6, 15, 'A red light flashes every 6 seconds and a green light every 15 seconds. They flash together now — after how many seconds do they next flash together?'),
    ];
    return pick(bank)();
  }

  // ---- Primes ----
  const genComposite = (lo, hi) => { let n; do { n = rand(lo, hi); } while (W.isPrime(n)); return n; };
  function primeHuntSet() {
    const nums = new Set();
    while (nums.size < 6) nums.add(rand(2, 30));
    return T.primeHuntProblem([...nums].sort((a, b) => a - b));
  }

  // ---- Ratio ----
  function genRatioSimplify() {
    const h = rand(2, 6);
    let sa = rand(1, 6), sb = rand(1, 6), g = 0;
    while ((sa === sb || W.gcd(sa, sb) !== 1) && g++ < 30) { sa = rand(1, 6); sb = rand(1, 6); }
    return T.ratioSimplifyProblem(h * sa, h * sb);
  }
  function genRatioShare() {
    const a = rand(1, 5), b = rand(1, 5), per = rand(2, 9), unit = Math.random() < 0.5 ? '£' : '';
    return T.ratioShareProblem((a + b) * per, a, b, unit);
  }

  // ---- Decimals ----
  function genDecPower() {
    const dp = Math.random() < 0.5 ? 1 : 2;
    const dec = T._randDec(dp, 1, 60);
    const mult = pick([10, 100, 1000]);
    const op = Math.random() < 0.5 ? 'x' : '/';
    return T.decPowerProblem(dec, mult, op);
  }
  function genDecAddSub() {
    const sub = Math.random() < 0.5;
    let a = T._randDec(Math.random() < 0.5 ? 1 : 2, 2, 40);
    let b = T._randDec(Math.random() < 0.5 ? 1 : 2, 1, 20);
    if (sub && Number(a) < Number(b)) { const t = a; a = b; b = t; }
    return T.decAddSubProblem(a, b, sub);
  }

  // ---- Percentages ----
  function genPercent() {
    const p = pick([5, 10, 15, 20, 25, 30, 40, 50, 75]);
    const A = 20 * rand(2, 12);          // multiple of 20 so 5% is whole
    const unit = Math.random() < 0.5 ? '£' : '';
    return T.percentOfProblem(p, A, unit);
  }

  // ---- Fractions ----
  function genFracSimplify() { const h = rand(2, 6); let sn = rand(1, 5), sd = rand(2, 6), g = 0; while ((sn >= sd || W.gcd(sn, sd) !== 1) && g++ < 40) { sn = rand(1, 5); sd = rand(2, 6); } return T.fracSimplify(h * sn, h * sd); }
  function genFracOfAmount() { const den = rand(2, 6), num = rand(1, den - 1), per = rand(2, 9); return T.fracOfAmount(num, den, den * per); }
  function genFracAddSame() { const d = rand(3, 8); let a = rand(1, d - 1), b = rand(1, d - 1); const sub = Math.random() < 0.5; if (sub && a < b) { const t = a; a = b; b = t; } if (sub && a === b) a = Math.min(d - 1, a + 1); return T.fracAdd(a, d, b, d, sub); }
  function genFracAddDiff() { let d1, d2, g = 0; do { d1 = rand(2, 6); d2 = rand(2, 6); } while ((d1 === d2 || W.lcm(d1, d2) > 24) && g++ < 40); let a = rand(1, d1 - 1), b = rand(1, d2 - 1); const sub = Math.random() < 0.55; if (sub) { const L = W.lcm(d1, d2); if (a * (L / d1) < b * (L / d2)) { const ta = a, td = d1; a = b; d1 = d2; b = ta; d2 = td; } } return T.fracAdd(a, d1, b, d2, sub); }

  // ---- Statistics ----
  function genData(nmin, nmax, lo, hi) { const n = rand(nmin, nmax), out = []; for (let i = 0; i < n; i++) out.push(rand(lo, hi)); return out; }
  function genStatMode() { const mode = rand(2, 12), k = rand(3, 4), out = [mode, mode, mode], used = new Set([mode]); while (out.length < 3 + k) { const v = rand(1, 14); if (!used.has(v)) { used.add(v); out.push(v); } } return T.statMode(shuffle(out)); }
  function genStatRange() { return T.statRange(genData(5, 6, 1, 20)); }
  function genStatMean() { const n = rand(3, 5), mean = rand(3, 9); let vals, g = 0; do { vals = []; let s = 0; for (let i = 0; i < n - 1; i++) { const v = rand(1, 2 * mean); vals.push(v); s += v; } vals.push(mean * n - s); } while ((vals[vals.length - 1] < 1 || vals[vals.length - 1] > 2 * mean + 3) && g++ < 80); return T.statMean(vals); }
  function genStatMedian() { const out = [], used = new Set(); while (out.length < 5) { const v = rand(1, 20); if (!used.has(v)) { used.add(v); out.push(v); } } return T.statMedian(out); }

  // ---- Rounding ----
  function genRoundNearest() { const place = pick([10, 100, 1000]); let n; if (place === 10) n = rand(11, 999); else if (place === 100) n = rand(150, 9990); else n = rand(1200, 79000); return T.roundNearest(n, place); }
  function genRoundDP() { const dp = Math.random() < 0.5 ? 1 : 2; const whole = rand(0, 30); let f = ''; for (let i = 0; i <= dp; i++) f += rand(0, 9); return T.roundDP(`${whole}.${f}`, dp); }

  // ---- Integers ----
  function genNegAddSub() { const r = rand(1, 4); if (r === 1) return T.negAddSub(rand(-9, -1), rand(2, 9), false); if (r === 2) return T.negAddSub(rand(1, 9), rand(3, 12), true); if (r === 3) return T.negAddSub(rand(-9, -1), rand(2, 9), true); return T.negAddSub(rand(1, 9), -rand(2, 9), true); }
  function genNegMulDiv() { if (Math.random() < 0.5) { let a = nz(-9, 9), b = nz(-9, 9); if (a > 0 && b > 0 && Math.random() < 0.7) a = -a; return T.negMulDiv(a, b, false); } const b = nz(2, 9) * (Math.random() < 0.5 ? -1 : 1), q = nz(-9, 9); return T.negMulDiv(b * q, b, true); }

  // ---- FDP ----
  function genFdpFromFraction() { const den = pick([2, 4, 5, 10, 20, 25]); const num = rand(1, den - 1); return T.fdpFromFraction(num, den); }
  function genFdpPercentToFraction() { return T.fdpPercentToFraction(pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80])); }

  // ---- Numeracy ----
  function genPlaceValue() { return T.placeValue(rand(1000, 99999)); }
  function genOrdering() { const k = rand(4, 5), base = pick([100, 1000]), out = [], used = new Set(); while (out.length < k) { const v = rand(base, base * 10 - 1); if (!used.has(v)) { used.add(v); out.push(v); } } return T.ordering(out, Math.random() < 0.4); }

  // ---- Angles ----
  function genAngleMissing() { return Math.random() < 0.5 ? T.angleOnLine() : T.angleAroundPoint(); }

  // ---- Perimeter & Area ----
  function genRect() { let L = rand(3, 12), Wd = rand(2, 10); if (L === Wd) Wd = Wd === 10 ? 9 : Wd + 1; return Math.random() < 0.5 ? T.rectArea(L, Wd) : T.rectPerimeter(L, Wd); }
  function genTri() { let b = rand(3, 12), h = rand(2, 10); if ((b * h) % 2 !== 0) h += 1; return T.triArea(b, h); }

  // ---- Volume ----
  function genCuboid() { return T.cuboidVolume(rand(2, 6), rand(2, 5), rand(2, 6)); }
  function genSolidCount() { return T.solidCount(pick(T.SOLIDS), pick(['faces', 'edges', 'vertices'])); }

  // ---- Coordinates (upgraded: brackets mandated, negatives, complete-the-figure) ----
  function genReadCoord() { return T.readCoordinate(rand(1, 6), rand(1, 6), 0, 6); }
  function genReadCoordNeg() { let x = nz(-4, 4), y = nz(-4, 4); return T.readCoordinate(x, y, -5, 5); }
  function genReflect() { return T.reflectPoint(nz(-4, 4), nz(-4, 4), Math.random() < 0.5 ? 'x' : 'y'); }
  function genComplete() {
    const square = Math.random() < 0.5;
    const x1 = rand(0, 3), y1 = rand(0, 3), side = rand(2, 3);
    const x2 = x1 + side, y2 = square ? y1 + side : y1 + rand(2, 4);
    return T.completeFigure(x1, y1, x2, Math.min(y2, 7), rand(0, 3), square);
  }

  // ---- Geometry facts ----
  function genGeomFact() { return T.geometryFact(pick(T.FACTS)); }

  // ---- Data & graphs ----
  const BAR_CATS = [['Mon', 'Tue', 'Wed', 'Thu'], ['Red', 'Blue', 'Green', 'Gold'], ['Cats', 'Dogs', 'Fish', 'Birds'], ['A', 'B', 'C', 'D']];
  // Bars must differ: "how many more?" needs a gap of at least 2, and equal bars
  // collapse the option cards down to a single choice.
  function genBarVals(k) {
    let out, guard = 0;
    do { out = []; for (let i = 0; i < k; i++) out.push(rand(1, 9)); guard++; }
    while (guard < 60 && (new Set(out).size < 3 || Math.max(...out) - Math.min(...out) < 2));
    return out;
  }
  function genBar() { const cats = pick(BAR_CATS), vals = genBarVals(cats.length); return Math.random() < 0.5 ? T.barRead(cats, vals) : T.barDiff(cats, vals); }

  // ---- Primes (rebuilt, Foundation-aligned) ----
  const TWO_BANK = [[3, 5], [3, 7], [2, 11], [5, 7], [3, 13], [3, 11], [2, 13], [2, 7], [2, 5], [5, 11], [5, 13], [2, 17]];
  const INDEX_BANK = [12, 18, 20, 24, 28, 36, 40, 44, 45, 48, 50, 63, 72, 98];
  const HL_BANK = [[12, 18], [12, 8], [20, 30], [24, 36], [18, 24], [16, 24], [45, 75], [30, 45], [28, 42], [36, 60]];
  // A random six-number set can happen to contain no primes at all, which leaves the
  // child with nothing to tap and an empty answer. Seed two primes, then fill up.
  function genPrimeHunt() {
    if (Math.random() < 0.5) {
      // ...and an all-prime set makes "tap them all" correct, so there must be
      // non-primes in there too or the question teaches nothing.
      const primes = W.primesUpTo(30), s = new Set();
      while (s.size < 2) s.add(pick(primes));
      while (s.size < 4) { const v = rand(4, 30); if (!W.isPrime(v)) s.add(v); }
      while (s.size < 6) s.add(rand(2, 30));
      return T.primeHunt([...s].sort((a, b) => a - b));
    }
    const lo = pick([10, 20, 30, 40, 50, 60, 80]);
    return T.primeHuntRange(lo, lo + 14);
  }
  function genTwoPrimes() { const pr = pick(TWO_BANK); return T.twoPrimes(pr[0], pr[1]); }

  // ===================== CHALLENGE generators (level 3 of each ladder) =====================
  // These are the Y7-and-beyond rungs. The old levels stay as levels 1 and 2.

  // ---- HCF / LCM with three numbers ----
  const HCF3_BANK = [[12, 18, 24], [16, 24, 40], [18, 27, 45], [20, 30, 50], [24, 36, 60],
    [15, 25, 40], [28, 42, 70], [36, 54, 72], [30, 45, 75], [32, 48, 80], [21, 35, 56], [44, 66, 88]];
  const LCM3_BANK = [[2, 3, 4], [3, 4, 6], [2, 4, 5], [4, 6, 8], [2, 3, 5], [3, 5, 6], [4, 5, 10],
    [6, 8, 12], [2, 5, 6], [3, 4, 8], [5, 6, 10], [4, 9, 12], [6, 9, 12], [3, 8, 12], [2, 6, 9], [6, 10, 15]];
  const HCF3_STORIES = [
    () => T.hcf3(24, 36, 60, 'A caterer has 24 samosas, 36 spring rolls and 60 falafels. She makes identical platters using every single item. What is the greatest number of platters she can make?'),
    () => T.hcf3(18, 27, 45, 'Three ribbons are 18 cm, 27 cm and 45 cm long. They are cut into equal pieces with none left over. What is the longest each piece can be?'),
  ];
  const LCM3_STORIES = [
    () => T.lcm3(4, 6, 8, 'Three lighthouses flash every 4, 6 and 8 seconds. They flash together now — after how many seconds do all three flash together again?'),
    () => T.lcm3(3, 5, 6, 'Buses to three towns leave every 3, 5 and 6 minutes. They all leave at 9:00 — after how many minutes do all three leave together again?'),
  ];
  function genHcf3() { return Math.random() < 0.3 ? pick(HCF3_STORIES)() : T.hcf3(...pick(HCF3_BANK)); }
  function genLcm3() { return Math.random() < 0.3 ? pick(LCM3_STORIES)() : T.lcm3(...pick(LCM3_BANK)); }

  // ---- Ratio ----
  const RATIO3_BANK = [[1, 2, 3], [2, 3, 5], [1, 3, 4], [2, 2, 3], [1, 2, 4], [3, 4, 5], [1, 1, 2], [2, 3, 4], [1, 4, 5], [2, 5, 8]];
  const THINGS = ['Sweets', 'Stickers', 'Marbles', 'The prize money', 'The tokens'];
  const PAIRS = [['Red counters', 'Blue counters'], ['Boys', 'Girls'], ['Cats', 'Dogs'], ['Apples', 'Oranges'], ['Wins', 'Losses']];
  function genRatioHard() {
    const r = rand(1, 3);
    if (r === 1) {
      const p = pick(RATIO3_BANK), one = rand(3, 15) * (Math.random() < 0.5 ? 1 : 2);
      const total = (p[0] + p[1] + p[2]) * one;
      return T.ratio3(total, p[0], p[1], p[2], Math.random() < 0.5 ? '£' : '');
    }
    if (r === 2) {
      let a = rand(1, 6), b = rand(1, 8);
      if (a === b) b = a + 1;
      return T.ratioDifference(a, b, rand(3, 15), Math.random() < 0.5 ? '£' : '', pick(THINGS));
    }
    let a = rand(2, 7), b = rand(2, 9);
    if (a === b) b = a + 1;
    return T.ratioOnePart(a, b, rand(3, 12), pick(PAIRS));
  }

  // ---- Decimals: × and ÷ a decimal ----
  function genDecMulDiv() {
    if (Math.random() < 0.55) {
      // The method strips the points and multiplies the whole numbers, so THAT product
      // is what the child actually has to do by hand. 4.1 × 5.5 becomes 41 × 55, which
      // is a calculator job — keep one factor small and the product modest.
      const x = T._randDec(1, 0, 9);                       // 0.1 – 9.9
      const y = Math.random() < 0.4 ? String(rand(2, 12)) : T._randDec(1, 0, 9);
      const sx = Math.round(Number(x) * 10), sy = Number(y) % 1 === 0 ? Number(y) : Math.round(Number(y) * 10);
      if (!sx || !sy) return genDecMulDiv();
      if (Math.min(sx, sy) > 12 || sx * sy > 400) return genDecMulDiv();
      return T.decMul(x, y);
    }
    // build a clean division: quotient × divisor = dividend, divisor is a decimal
    const q = rand(2, 30), dv = pick(['0.2', '0.4', '0.5', '0.8', '1.5', '2.5', '0.25']);
    const prodScaled = Math.round(q * Number(dv) * 100);
    const x = T._fromScaled(prodScaled, 2);
    return T.decDiv(x, dv);
  }

  // ---- Percentages ----
  const PC_ITEMS = [['jacket', '£'], ['bike', '£'], ['phone', '£'], ['pair of boots', '£'], ['season ticket', '£']];
  // The fraction/percentage equivalents Topic 11 asks them to recall — halves, quarters,
  // fifths, tenths (and 1/20 = 5%). Anything outside this needs a calculator.
  const PC_FRACTIONS = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60],
    [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90], [1, 20, 5], [3, 20, 15]];
  function genPercentHard() {
    const r = rand(1, 4);
    const A100 = 100 * rand(2, 15);
    if (r === 1) {                                    // increase / decrease
      const p = pick([5, 10, 12, 15, 20, 25, 30, 35, 40]);
      const up = Math.random() < 0.45;
      const item = pick(PC_ITEMS), A = 20 * rand(3, 30);
      const story = up
        ? `A ${item[0]} costs £${A}. The price goes UP by ${p}%. What does it cost now?`
        : `A ${item[0]} costs £${A}. In a sale it is reduced by ${p}%. What is the sale price?`;
      return T.percentChange(p, A, up, '£', story);
    }
    if (r === 2) {                                    // find the percentage change
      // The change over the original MUST simplify to a fraction they already know as a
      // percentage (Topic 11), or this stops being a non-calculator question.
      const f = pick(PC_FRACTIONS);                   // [numerator, denominator, percentage]
      const k = rand(2, 20);
      const oldV = f[1] * k, change = f[0] * k;
      const up = Math.random() < 0.5;
      const newV = up ? oldV + change : oldV - change;
      if (newV <= 0 || oldV > 600) return genPercentHard();
      const story = up
        ? `A season ticket cost £${oldV} last year and costs £${newV} this year. What is the percentage increase?`
        : `A coat was £${oldV} and is now £${newV} in the sale. What is the percentage decrease?`;
      return T.percentChangeFind(oldV, newV, '£', story);
    }
    if (r === 3) {                                    // REVERSE percentage
      const p = pick([10, 20, 25, 40, 50]);
      const orig = 20 * rand(2, 25);
      const up = Math.random() < 0.4;
      const now = (orig * (up ? 100 + p : 100 - p)) / 100;
      if (!Number.isInteger(now) || !Number.isInteger(orig / 100 * 1) ) { /* 1% may be a decimal — that's fine */ }
      if (!Number.isInteger(now)) return genPercentHard();
      const item = pick(PC_ITEMS);
      const story = up
        ? `After a ${p}% price rise a ${item[0]} costs £${now}. What did it cost BEFORE the rise?`
        : `In a ${p}% off sale a ${item[0]} costs £${now}. What was its ORIGINAL price?`;
      return T.percentReverse(p, orig, up, '£', story);
    }
    const p = rand(11, 89);                           // awkward percentage of an amount
    if (p % 10 === 0) return genPercentHard();
    return T.percentAny(p, A100, Math.random() < 0.5 ? '£' : '');
  }
  function genPercentMain() {                          // level 2: any whole %, built from 10% and 1%
    const p = pick([12, 15, 18, 22, 24, 35, 45, 55, 60, 65, 70, 80, 90, 95]);
    return T.percentAny(p, 100 * rand(2, 12), Math.random() < 0.5 ? '£' : '');
  }

  // ---- Fractions: × and ÷ ----
  function genFracMulDiv() {
    const r = rand(1, 3);
    const smallFrac = () => { const d = rand(2, 9); return [rand(1, d - 1), d]; };
    if (r === 1) { const [a, b] = smallFrac(), [c, d] = smallFrac(); return T.fracMul(a, b, c, d); }
    if (r === 2) { const [a, b] = smallFrac(), [c, d] = smallFrac(); return T.fracDiv(a, b, c, d); }
    const den = pick([4, 5, 6, 8, 10, 12]), num = rand(1, den - 1);
    const amount = den * rand(6, 25);
    return T.fracOfBig(num, den, amount);
  }

  // ---- Integers: two operations, signs everywhere ----
  function genNegHard() { return T.negTwoStep(); }

  // ---- Rounding: significant figures & estimating ----
  function genRoundHard() {
    if (Math.random() < 0.55) {
      const sf = Math.random() < 0.5 ? 1 : 2;
      const n = Math.random() < 0.5 ? rand(120, 98000) : Number(T._randDec(rand(2, 3), 0, 40));
      if (!n) return genRoundHard();
      return T.roundSF(n, sf);
    }
    const op = pick(['×', '+', '−']);
    let a = rand(18, 890), b = rand(18, 890);
    if (op === '−' && b > a) { const t = a; a = b; b = t; }
    return T.estimate(a, b, op);
  }

  // ---- Statistics: reverse mean, even median, negatives ----
  function genStatHard() {
    const r = rand(1, 3);
    if (r === 1) {
      const n = rand(4, 6), mean = rand(4, 14);
      const vals = []; let s = 0;
      for (let i = 0; i < n - 1; i++) { const v = rand(1, 2 * mean); vals.push(v); s += v; }
      const missing = mean * n - s;
      if (missing < 1 || missing > 2 * mean + 6) return genStatHard();
      return T.meanMissing(vals, missing);
    }
    if (r === 2) {
      const out = [], used = new Set();
      while (out.length < 6) { const v = rand(1, 30); if (!used.has(v)) { used.add(v); out.push(v); } }
      return T.medianEven(out);
    }
    const out = [], used = new Set();
    while (out.length < 5) { const v = rand(-9, 12); if (!used.has(v)) { used.add(v); out.push(v); } }
    if (Math.min(...out) >= 0) return genStatHard();
    return T.rangeNegative(out);
  }

  // ---- FDP: compare and order mixed forms ----
  const FDP_ITEMS = [
    { label: '1/2', pct: 50 }, { label: '1/4', pct: 25 }, { label: '3/4', pct: 75 }, { label: '1/5', pct: 20 },
    { label: '2/5', pct: 40 }, { label: '3/5', pct: 60 }, { label: '4/5', pct: 80 }, { label: '1/10', pct: 10 },
    { label: '3/10', pct: 30 }, { label: '7/10', pct: 70 }, { label: '1/20', pct: 5 }, { label: '3/8', pct: 37.5 },
    { label: '0.15', pct: 15 }, { label: '0.35', pct: 35 }, { label: '0.6', pct: 60 }, { label: '0.9', pct: 90 },
    { label: '0.45', pct: 45 }, { label: '0.05', pct: 5 }, { label: '0.72', pct: 72 }, { label: '0.28', pct: 28 },
    { label: '55%', pct: 55 }, { label: '85%', pct: 85 }, { label: '12%', pct: 12 }, { label: '65%', pct: 65 },
    { label: '48%', pct: 48 }, { label: '33%', pct: 33 },
  ];
  function genFdpOrder() {
    const k = rand(3, 4), chosen = [], usedPct = new Set(), usedForm = {};
    let guard = 0;
    while (chosen.length < k && guard++ < 200) {
      const it = pick(FDP_ITEMS);
      const form = it.label.includes('/') ? 'f' : it.label.includes('%') ? 'p' : 'd';
      if (usedPct.has(it.pct)) continue;
      if ((usedForm[form] || 0) >= 2) continue;
      if (!Number.isInteger(it.pct)) continue;
      usedPct.add(it.pct); usedForm[form] = (usedForm[form] || 0) + 1;
      chosen.push(it);
    }
    if (chosen.length < 3) return genFdpOrder();
    const forms = new Set(chosen.map((c) => (c.label.includes('/') ? 'f' : c.label.includes('%') ? 'p' : 'd')));
    if (forms.size < 2) return genFdpOrder();          // must be a genuinely MIXED set
    return T.fdpOrder(chosen, Math.random() < 0.5);
  }

  // ---- Numeracy: decimal place value, ordering with negatives ----
  function genNumHard() {
    if (Math.random() < 0.5) {
      const whole = rand(0, 40), dp = rand(2, 3);
      let f = ''; for (let i = 0; i < dp; i++) f += rand(0, 9);
      if (!/[1-9]/.test(f)) return genNumHard();
      return T.placeValueDecimal(`${whole}.${f}`);
    }
    const out = [], used = new Set();
    const k = rand(4, 5);
    const withDec = Math.random() < 0.5;
    let g = 0;
    while (out.length < k && g++ < 200) {
      const v = withDec ? Math.round(rand(-40, 40) * 10) / 10 : rand(-30, 30);
      if (used.has(v)) continue;
      used.add(v); out.push(v);
    }
    if (out.length < k || Math.min(...out) >= 0) return genNumHard();
    return T.orderMixed(out, Math.random() < 0.5);
  }

  // ---- Angles, area, volume, coordinates ----
  function genAngleHard() {
    const r = rand(1, 4);
    if (r === 1) return T.angleQuadrilateral();
    if (r === 2) return T.angleIsosceles();
    if (r === 3) return T.angleParallel();
    return T.anglePolygon();
  }
  function genAreaHard() {
    const r = rand(1, 4);
    if (r === 1) return T.compoundArea();
    if (r === 2) return T.parallelogramArea(rand(4, 14), rand(3, 11));
    if (r === 3) { let a = rand(3, 10), b = rand(4, 14); if (a === b) b += 1; let h = rand(3, 10); if (((a + b) * h) % 2 !== 0) h += 1; return T.trapeziumArea(a, b, h); }
    return T.missingSide(rand(4, 12), rand(3, 11));
  }
  function genVolumeHard() {
    const r = rand(1, 3);
    if (r === 1) return T.surfaceArea(rand(3, 9), rand(2, 7), rand(2, 8));
    // The last step is volume ÷ (l × w), so the base is the DIVISOR. Keep it inside the
    // times tables — dividing 252 by 28 is a written-method slog, not a volume question.
    if (r === 2) {
      let l, w, g = 0;
      do { l = rand(2, 8); w = rand(2, 6); g++; } while (l * w > 24 && g < 40);
      return T.missingDimension(l, w, rand(2, 9));
    }
    let b = rand(3, 10), h = rand(2, 9); if ((b * h) % 2 !== 0) h += 1;
    return T.prismVolume(b, h, rand(3, 12));
  }
  function genMidpoint() {
    // keep both coordinates whole: the two x's (and y's) must share parity
    const x1 = rand(0, 10), x2 = x1 + 2 * rand(1, Math.max(1, Math.floor((10 - x1) / 2)));
    const y1 = rand(0, 10), y2 = y1 + 2 * rand(1, Math.max(1, Math.floor((10 - y1) / 2)));
    if (x2 > 10 || y2 > 10) return genMidpoint();
    return T.midpoint(x1, y1, x2, y2);
  }

  // ---- Geometry: properties then symmetry ----
  function genShapeProp() { return T.shapeProperty(pick(T.PROPS)); }
  function genSymmetry() { return T.symmetry(pick(T.SYMS), Math.random() < 0.5); }

  // ---- Graphs: scaled charts, tables, pictograms ----
  const BAR_CATS2 = [['Mon', 'Tue', 'Wed', 'Thu'], ['Red', 'Blue', 'Green', 'Gold'], ['Ali', 'Ben', 'Cara', 'Dan'], ['W1', 'W2', 'W3', 'W4']];
  function genBarScaled() {
    const step = pick([2, 5, 10]);
    const cats = pick(BAR_CATS2);
    const vals = cats.map(() => (Math.random() < 0.4 ? step * rand(1, 6) + step / 2 : step * rand(1, 7)));
    return T.barScaled(cats, vals.map((v) => Math.round(v * 2) / 2), step);
  }
  function genGraphHard() {
    const r = rand(1, 3);
    if (r === 1) return T.twoWayTable();
    if (r === 2) return T.pictogram();
    const step = pick([2, 5]);
    const cats = pick(BAR_CATS2);
    const n = cats.length;
    // make the mean come out whole
    let vals, g = 0;
    do { vals = cats.map(() => step * rand(1, 8)); g++; } while (vals.reduce((a, b) => a + b, 0) % n !== 0 && g < 200);
    if (vals.reduce((a, b) => a + b, 0) % n !== 0) return genGraphHard();
    return T.barMean(cats, vals, step);
  }

  // ---- the split-out halves of the old combined challenge levels ----
  function genPercentChange() {                       // T15 objective 3 — core
    if (Math.random() < 0.5) {
      const p = pick([5, 10, 12, 15, 20, 25, 30, 35, 40]);
      const up = Math.random() < 0.45, item = pick(PC_ITEMS), A = 20 * rand(3, 30);
      return T.percentChange(p, A, up, '£', up
        ? `A ${item[0]} costs £${A}. The price goes UP by ${p}%. What does it cost now?`
        : `A ${item[0]} costs £${A}. In a sale it is reduced by ${p}%. What is the sale price?`);
    }
    const f = pick(PC_FRACTIONS), k = rand(2, 20);
    const oldV = f[1] * k, change = f[0] * k, up = Math.random() < 0.5;
    const newV = up ? oldV + change : oldV - change;
    if (newV <= 0 || oldV > 600) return genPercentChange();
    return T.percentChangeFind(oldV, newV, '£', up
      ? `A season ticket cost £${oldV} last year and costs £${newV} this year. What is the percentage increase?`
      : `A coat was £${oldV} and is now £${newV} in the sale. What is the percentage decrease?`);
  }
  function genPercentReverse() {                      // beyond Y6 — stretch
    const p = pick([10, 20, 25, 40, 50]), orig = 20 * rand(2, 25), up = Math.random() < 0.4;
    const now = (orig * (up ? 100 + p : 100 - p)) / 100;
    if (!Number.isInteger(now)) return genPercentReverse();
    const item = pick(PC_ITEMS);
    return T.percentReverse(p, orig, up, '£', up
      ? `After a ${p}% price rise a ${item[0]} costs £${now}. What did it cost BEFORE the rise?`
      : `In a ${p}% off sale a ${item[0]} costs £${now}. What was its ORIGINAL price?`);
  }
  function genPrismOrMissing() {                      // T17 objective 5 — core
    if (Math.random() < 0.5) {
      let b = rand(3, 10), h = rand(2, 9); if ((b * h) % 2 !== 0) h += 1;
      return T.prismVolume(b, h, rand(3, 12));
    }
    let l, w, g = 0;
    do { l = rand(2, 8); w = rand(2, 6); g++; } while (l * w > 24 && g < 40);
    return T.missingDimension(l, w, rand(2, 9));
  }
  function genBarMean() {
    const step = pick([2, 5]), cats = pick(BAR_CATS2), n = cats.length;
    let vals, g = 0;
    do { vals = cats.map(() => step * rand(1, 8)); g++; } while (vals.reduce((a, b) => a + b, 0) % n !== 0 && g < 200);
    if (vals.reduce((a, b) => a + b, 0) % n !== 0) return genBarMean();
    return T.barMean(cats, vals, step);
  }

  // ---- Toddle objectives that had no question at all (see curriculum1/2.js, algebra1.js) ----
  function genPowers() { return Math.random() < 0.65 ? T.powerRoot() : T.spotSquares(); }
  function genMixedNumbers() { return Math.random() < 0.5 ? T.mixedToImproper() : T.improperToMixed(); }
  function genFractionOf() { return T.partOfWhole(false); }
  function genPercentOf() { return T.partOfWhole(true); }
  function genConvertBasic() { return T.convert(Math.random() < 0.5 ? 'length' : 'mass'); }
  function genConvertHard() { return T.convert(Math.random() < 0.5 ? 'area' : 'volume'); }
  function genAngleClassify() { return Math.random() < 0.6 ? T.classifyAngle() : T.verticallyOpposite(); }
  function genCircleShapes() { return Math.random() < 0.5 ? T.circlePart() : T.namePolygon(); }
  function genSolidsNets() { return Math.random() < 0.5 ? T.nameSolid() : T.netOfSolid(); }
  function genCharts2() {
    const r = rand(1, 3);
    return r === 1 ? T.pieChart() : r === 2 ? T.lineGraph() : T.frequencyTable();
  }
  function genVennCompare() { return Math.random() < 0.6 ? T.vennDiagram() : T.compareSets(); }
  // Topic 5 — Introduction to Algebra
  function genAlgNotation() { return Math.random() < 0.55 ? T.notation() : T.writeExpression(); }
  function genAlgSub() { return Math.random() < 0.75 ? T.substitute(false) : T.substituteHarder(); }
  function genAlgSubNeg() { return T.substitute(true); }
  // graded the way the CGP Foundation exercises are (one letter → negatives → two
  // letters → with plain numbers → with a squared term)
  function genAlgCollect(easy) { return T.collectLikeTerms(easy ? pick([1, 1, 2, 2, 3]) : pick([3, 4, 4, 5])); }
  function genAlgPerimeter() { return T.perimeterExpression(); }

  // ===================== subject menu =====================
  const FRAC_EQ_LEVEL = { id: 'eq-frac', name: 'One-step with fractions', badge: '½', generate: () => T.fractionEquation() };
  const ALG_LEVELS = ROUNDS.map((r) => ({
    id: r.id, name: r.name, badge: r.badge, stretch: r.stretch,
    generate() {
      const useStory = (r.id === 'warmup' || r.id === 'group' || r.id === 'qf') && Math.random() < 0.25;
      if (useStory) return Math.random() < 0.5 ? pick(STORY_BANK)() : randomStory();
      return r.generate();
    },
  }));

  // ---------------- "No steps" levels ----------------
  // One per topic. It draws a question from that topic's OWN levels and removes the
  // scaffolding (see unaided.js), so what is being tested is whether he can choose the
  // method himself — not whether he can follow one. Stretch levels are left out: this
  // asks whether the COURSE stuck. Levels that are already a single step are skipped
  // too, because there is nothing to strip from them.
  function soloProblem(subjectId) {
    const subj = subjectById(subjectId);
    const levels = subj.levels.filter((l) => !/-solo$/.test(l.id) && !l.stretch);
    if (!levels.length) return null;
    let fallback = null;
    // Sweep the levels in order rather than only sampling at random. Linear Equations is
    // the reason: most of its levels are typed-LINE questions that cannot stand alone, so
    // random draws could miss the two that can and come back with nothing — which then
    // reached buildMatchFor as null and threw on p.sig. Rare, so it showed up as a test
    // that failed about once in forty runs rather than as an obvious break.
    const order = levels.slice();
    for (let pass = 0; pass < 6; pass++) {
      for (const l of order) {
        for (let k = 0; k < 3; k++) {
          let p;
          try { p = l.generate(); } catch (e) { continue; }
          if (!p || !p.steps || !p.steps.length) continue;
          if (!T.unaidedIsSelfContained(p.steps[p.steps.length - 1])) continue;
          fallback = fallback || p;
          if (p.steps.length >= 2) return T.unaidedFrom(p);
        }
      }
    }
    return fallback ? T.unaidedFrom(fallback) : null;
  }
  const SOLO = (id) => ({ id: `${id}-solo`, name: 'Exam Practice: no steps, just the answer', badge: '🔥',
    generate: () => soloProblem(id) });

  // Year 7 fractions, Exam Practice: every guided level of the tile, as a source.
  const Y7X_BASICS = [() => T.equivMissing(), () => T.cancelDown(), () => T.y7OrderFractions(), () => T.oddOneOut(),
    () => T.mixedToImproper(), () => T.improperToMixed(), () => T.improperLowestTerms()];
  const Y7X_ADDSUB = [() => T.sameDenTopHeavy(), () => T.sameDenMixed(), () => T.carryMixed(), () => T.borrowFromWhole(),
    () => T.borrowMixedPair(Math.random() < 0.5), () => T.borrowOrNot(), () => T.mixedPlusFraction(), () => T.restFraction()];
  const Y7X_MULDIV = [() => T.timesFraction(), () => T.multMixed(), () => T.divideFractions(), () => T.fracDecimal()];
  const Y7X_SHEET = [() => T.mixedPM(), () => T.advMulDiv(), () => T.fracProblems1(), () => T.fracProblems2()];
  const Y7X_ALL = [...Y7X_BASICS, ...Y7X_ADDSUB, ...Y7X_MULDIV, ...Y7X_SHEET];
  // One exam paper as a level. len tells the app the match is 22 long; build(n) hands
  // back the paper (or its first n questions, which is what the test suites ask for).
  // A lesson: ten questions that climb through its sub-skills in order. build() keeps
  // the order even when a duplicate has to be drawn again, which a counter would not.
  const LES = 'Lessons · ten questions, easy to hard';
  const LESSON = (id, group, name, badge, gens) => ({ id, group, name, badge,
    build: (n) => {
      const out = [], seen = new Set(), count = n || 10;
      for (let i = 0; i < count; i++) {
        let p, tries = 0;
        do { p = gens[i % gens.length](); tries++; } while (p && seen.has(p.sig || p.given) && tries < 60);
        if (p) { seen.add(p.sig || p.given); out.push(p); }
      }
      return out;
    },
    generate: () => gens[Math.floor(Math.random() * gens.length)]() });
  // a generator that mixes + and −, held to one of them
  const ONLY = (op, gen) => () => { for (let i = 0; i < 200; i++) { const p = gen(); if (p.given.includes(` ${op} `)) return p; } return gen(); };
  // Year 7 angles on the exam format. Every question type here has a guided level in the
  // tile. The two bonus questions are the multi-step ones: there are no word problems in
  // this topic, so "problem solving" means a chain of facts or an equation.
  const A7 = { not: () => T.lessonNotation(), facts: () => T.angFacts(), spot: () => T.parSpot(), let: () => T.parLetters(),
    F: () => T.parOne('corresponding'), Z: () => T.parOne('alternate'), C: () => T.parOne('cointerior'), any: () => T.parOne(), reflex: () => T.parReflex(),
    conv: () => T.parConverse(), chain: () => T.parChain(), tri: () => T.parTriangle(['between', 'cut', 'bow']), triH: () => T.parTriangle(), alg: () => T.parAlgebra() };
  const y7AngExam = (k) => T.examPaper({ typed: true,
    main: [A7.not, A7.not, A7.facts, A7.facts, A7.facts, A7.spot, A7.spot, A7.let, A7.F, A7.Z, A7.C, A7.any, A7.any, A7.conv, A7.chain, A7.reflex, A7.tri, k % 2 ? A7.conv : A7.chain, A7.tri, A7.alg],
    bonus: k % 3 === 0 ? [A7.chain, A7.triH] : k % 3 === 1 ? [A7.triH, A7.alg] : [A7.alg, A7.triH] });
  // Quadrilaterals on the exam format. Names, properties and symmetry come first, the angle
  // work after, and the two bonus questions are the two-angle ones.
  // Some guided questions keep their real question in a step ("So how many lines of symmetry?",
  // the statement to judge, the clues). With the steps gone the exam must say it in the question.
  const rightOf = (st) => st.pool.find((v) => { try { return st.check(v).correct; } catch (e) { return st.check([v]).correct; } });
  const NAMED = (p) => Object.assign({}, p, { typeWord: true });
  const S7 = { tree: () => NAMED(Object.assign(T.shapeTree(true), { given: 'Name this quadrilateral from its marks.' })), asn: () => T.shapeASN(true),
    notes: () => { for (;;) { const p = T.lessonQuad(); if (/^Which shape is this\?/.test(p.given)) return NAMED(p); } },
    sym: () => { const p = T.shapeSym(true); return Object.assign({}, p, { sig: `${p.sig}:turn`, given: `${p.given.split('.')[0]}. What is its order of rotational symmetry?`, answer: String(p.answer).replace(/\D/g, '') }); },
    lines: () => { const p = T.shapeSym(true), steps = p.steps.slice(0, -1), last = steps[steps.length - 1]; return Object.assign({}, p, { sig: `${p.sig}:lines`, steps, given: `${p.given.split('.')[0]}. How many lines of symmetry does it have?`, answer: String(rightOf(last)) }); },
    tf: () => { const p = T.shapeTF(), last = p.steps[p.steps.length - 1]; return Object.assign({}, p, { sig: `${p.sig}:${last.prompt}`, given: `${p.given} ${last.prompt}` }); },
    clue: () => { const p = T.shapeClues(), last = p.steps[p.steps.length - 1], clues = p.steps.map((s) => (String(s.prompt).match(/“[^”]+”/) || [''])[0]).filter(Boolean);
      last.pool = p.steps[0].pool.slice(); return Object.assign({}, p, { typeWord: true, given: `Which quadrilateral am I? ${clues.join(' ')}` }); },
    qa: () => T.quadAngles(), par: () => T.quadSpecial('parallelogram'), rh: () => T.quadSpecial('rhombus'), kite: () => T.quadSpecial('kite'), kite2: () => T.quadSpecial('kite2'), iso: () => T.quadSpecial('isotrap'), trap: () => T.quadSpecial('trap'), rtrap: () => T.quadSpecial('righttrap') };
  const y7ShapeExam = (k) => T.examPaper({ typed: true,
    main: [S7.notes, S7.notes, S7.tree, S7.tree, S7.lines, S7.sym, S7.tf, S7.tf, S7.asn, S7.asn, S7.clue, S7.clue, S7.qa, S7.par, S7.iso, S7.rtrap, S7.kite, S7.qa, k % 2 ? S7.par : S7.iso, k % 2 ? S7.kite : S7.rtrap],
    bonus: k % 3 === 0 ? [S7.trap, S7.kite2] : k % 3 === 1 ? [S7.rh, S7.trap] : [S7.kite2, S7.rh] });
  // THE MIXED PAPER (build 69). A school exam does not announce its topic: the child has to
  // recognise the method first. Each mixed paper takes whole questions out of freshly built
  // topic exams, so every question is already bare, typed where it can be, and tested there.
  // A topic exam climbs from slot 1 to slot 20, so the slot a question came from is its
  // difficulty, and the mixed paper is sorted by it: easy questions of every topic first.
  const MIX_TOPICS = [
    { id: 'y7frac', n: 3, paper: (k) => T.y7ExamPaper(k) }, { id: 'y7alg', n: 4, paper: (k) => T.algExamPaper(k) }, { id: 'y7est', n: 2, paper: (k) => T.estExamPaper(k) },
    { id: 'y7seq', n: 3, paper: (k) => T.seqExamPaper(k) }, { id: 'y7ang', n: 2, paper: (k) => y7AngExam(k) }, { id: 'y7shape', n: 1, paper: (k) => y7ShapeExam(k) },
    { id: 'y7num', n: 2, paper: (k) => T.numExamPaper(k) }, { id: 'y7eq', n: 3, paper: (k) => T.eqExamPaper(k) }];
  function y7MixExam(k) {
    const rnd = (n) => Math.floor(Math.random() * n), picks = [], bonus = [];
    MIX_TOPICS.forEach((tp, ti) => {
      const src = tp.paper(1 + rnd(6)), band = 20 / tp.n;
      for (let j = 0; j < tp.n; j++) { const slot = Math.min(19, Math.floor(j * band + ((k * 3 + ti * 2 + j) % Math.max(1, Math.floor(band))))); picks.push({ q: src[slot], slot, ti }); }
      bonus.push(src[20 + ((k + ti) % 2)]);
    });
    picks.sort((a, b) => a.slot - b.slot || ((a.ti + k) % 8) - ((b.ti + k) % 8));
    // no two neighbours from one topic where it can be avoided
    for (let i = 1; i < picks.length - 1; i++) if (picks[i].ti === picks[i - 1].ti) { const j = picks.findIndex((p, x) => x > i && p.ti !== picks[i].ti); if (j > 0) { const t = picks[i]; picks[i] = picks[j]; picks[j] = t; } }
    const b1 = (k * 3) % 8, b2 = (b1 + 3 + (k % 2)) % 8;
    return [...picks.map((p, i) => Object.assign({}, p.q, { examNo: i + 1, bonus: false, topic: MIX_TOPICS[p.ti].id })),
      ...[b1, b2].map((ti, i) => Object.assign({}, bonus[ti], { examNo: 21 + i, bonus: true, topic: MIX_TOPICS[ti].id }))];
  }
  const EXAM = (key, k, paper, group) => ({ id: `${key}-exam${k}`, group, name: `Exam ${k}`, badge: '🎓', len: 22, exam: { main: 20, bonus: 2 },
    build: (n) => { const all = paper(k); return n ? all.slice(0, n) : all; },
    generate: () => { const all = paper(k); return all[Math.floor(Math.random() * all.length)]; } });
  function examPaper(sources) {
    return function paper() {
      for (let i = 0; i < 40; i++) {
        const q = T.examFrom(sources[Math.floor(Math.random() * sources.length)]());
        if (q) return q;
      }
      return T.unaided();
    };
  }

  const SUBJECTS = [
    { id: 'numeracy', year: 6, topic: 1, name: 'Numeracy', icon: '#️⃣', blurb: 'Times tables, adding and subtracting big numbers, multiplying, and short division.', levels: [
      { id: 'num-tables', name: 'Times tables', badge: '✖️', generate: () => T.timesTable() },
      { id: 'num-addsub', name: 'Add & subtract large numbers', badge: '➕', generate: () => T.addSubLarge(Math.random() < 0.5) },
      { id: 'num-multiply', name: 'Multiply integers', badge: '✳️', generate: () => T.multiplyIntegers() },
      { id: 'num-divide', name: 'Short division', badge: '➗', generate: () => T.shortDivision(false) },
      { id: 'num-divdec', name: 'Short division with decimals', badge: '📍', generate: () => T.shortDivision(true) },
      SOLO('numeracy'),
    ] },
    { id: 'integers', year: 6, topic: 2, name: 'Integers', icon: '±', blurb: 'Place value, ordering, negatives in real life, then calculating with them.', levels: [
      { id: 'num-pv', name: 'Place value', badge: '🔢', generate: () => genPlaceValue() },
      { id: 'num-order', name: 'Ordering integers', badge: '🔽', generate: () => genOrdering() },
      { id: 'num-hard', name: 'Ordering decimals & negatives', badge: '🔀', generate: () => genNumHard() },
      { id: 'int-context', name: 'Negatives in real life', badge: '🌡️', generate: () => T.directedContext() },
      { id: 'int-addsub', name: 'Add & subtract', badge: '±', generate: () => genNegAddSub() },
      { id: 'int-muldiv', name: 'Multiply & divide', badge: '✖️', generate: () => genNegMulDiv() },
      { id: 'int-hard', name: 'Two steps with negatives', badge: '🏆', generate: () => genNegHard() },
      SOLO('integers'),
    ] },
    // Order of operations used to be one thin level under Integers (a + b × c, and
    // nothing else). It's the hard part of school Topic 2, so it's its own ladder now.
    { id: 'bidmas', year: 6, topic: 2, name: 'Order of Operations (BIDMAS)', icon: '🧮', blurb: 'Topic 2\u2019s last objective, on its own tile. Which part of the sum comes first?', levels: [
      { id: 'bid-spot', name: 'Which part first?', badge: '🔍', generate: () => T.bidmasSpot() },
      { id: 'bid-md', name: '× and ÷ before + and −', badge: '✖️', generate: () => T.bidmasMD() },
      { id: 'bid-brackets', name: 'Brackets first', badge: '🔵', generate: () => T.bidmasBrackets() },
      { id: 'bid-lr', name: 'Left to right', badge: '➡️', generate: () => T.bidmasLR() },
      { id: 'bid-indices', name: 'Powers (indices)', badge: '²', generate: () => T.bidmasIndices() },
      { id: 'bid-mix', name: 'Full BIDMAS 🏆', badge: '🏆', generate: () => T.bidmasMix() },
      SOLO('bidmas'),
    ] },
    { id: 'primes', year: 6, topic: 3, name: 'Number Properties · Primes', icon: '🔢', blurb: 'Spot primes, factor trees, index form, squares and roots.', levels: [
      { id: 'prime-spot', name: 'Is it prime?', badge: '🕵️', generate: () => T.isItPrime(rand(2, 40)) },
      { id: 'prime-hunt', name: 'Prime hunt', badge: '🎯', generate: () => genPrimeHunt() },
      { id: 'prime-two', name: 'Two prime factors', badge: '✖️', generate: () => genTwoPrimes() },
      { id: 'prime-index', name: 'Factor tree (index form)', badge: '🌳', generate: () => T.factorIndex(pick(INDEX_BANK)) },
      { id: 'prime-powers', name: 'Squares, cubes & roots', badge: '²', generate: () => genPowers() },
      { id: 'prime-square', name: 'Make a square', badge: '⭐', stretch: true, generate: () => T.makeSquare(pick(T.SQUARE_BANK)) },
      { id: 'prime-hcflcm', name: 'HCF & LCM by primes', badge: '⭐', stretch: true, generate: () => { const p = pick(HL_BANK); return T.hcfLcmByPrimes(p[0], p[1]); } },
      SOLO('primes'),
    ] },
    { id: 'hcf', year: 6, topic: 3, name: 'Number Properties · HCF', icon: '🔵', blurb: 'List factors, find the biggest shared one.', levels: [
      { id: 'hcf-warm', name: 'Warm-up', badge: '🤝', generate: () => T.hcfProblem(...pick(HCF_WARM)) },
      { id: 'hcf-main', name: 'Main', badge: '🔵', generate: () => Math.random() < 0.5 ? T.hcfProblem(...pick(HCF_MAIN)) : T.hcfProblem(...genPair(10, 40)) },
      { id: 'hcf-big', name: 'Bigger numbers', badge: '🔴', generate: () => Math.random() < 0.3 ? hcfStory() : T.hcfProblem(...pick(HCF_BIG)) },
      { id: 'hcf-pro', name: 'Three numbers', badge: '⭐', stretch: true, generate: () => genHcf3() },
      SOLO('hcf'),
    ] },
    { id: 'lcm', year: 6, topic: 3, name: 'Number Properties · LCM', icon: '🟢', blurb: 'List multiples, find the smallest shared one.', levels: [
      { id: 'lcm-warm', name: 'Warm-up', badge: '🤝', generate: () => T.lcmProblem(...pick(LCM_WARM)) },
      { id: 'lcm-main', name: 'Main', badge: '🟢', generate: () => Math.random() < 0.5 ? T.lcmProblem(...pick(LCM_MAIN)) : T.lcmProblem(...genLcmPair(3, 12)) },
      { id: 'lcm-big', name: 'Bigger numbers', badge: '🟡', generate: () => Math.random() < 0.4 ? lcmStory() : T.lcmProblem(...genLcmPair(4, 15)) },
      { id: 'lcm-pro', name: 'Three numbers', badge: '⭐', stretch: true, generate: () => genLcm3() },
      SOLO('lcm'),
    ] },
    { id: 'fractions', year: 6, topic: 4, name: 'Fractions', icon: '½', blurb: 'Simplify, of an amount, add & subtract, mixed numbers, multiply & divide.', levels: [
      { id: 'frac-simplify', name: 'Simplify', badge: '➗', generate: () => genFracSimplify() },
      { id: 'frac-of', name: 'Fraction of an amount', badge: '½', generate: () => genFracOfAmount() },
      { id: 'frac-add', name: 'Add & subtract', badge: '➕', generate: () => Math.random() < 0.4 ? genFracAddSame() : genFracAddDiff() },
      { id: 'frac-mixed', name: 'Mixed & improper', badge: '🔄', generate: () => genMixedNumbers() },
      { id: 'frac-order', name: 'Order & compare fractions', badge: '🔽', generate: () => T.orderFractions() },
      { id: 'frac-ofwhat', name: 'What fraction of…?', badge: '❓', generate: () => genFractionOf() },
      { id: 'frac-muldiv', name: 'Multiply & divide', badge: '🏆', generate: () => genFracMulDiv() },
      // Ratio isn't a topic on the Year 6 course, so it has no tile of its own.
      // It lives here because it is the same skill: simplifying a ratio divides
      // both sides by the HCF exactly as simplifying a fraction does, and sharing
      // in a ratio is finding fractions of an amount. Still flagged stretch.
      { id: 'ratio-simplify', name: 'Simplify a ratio', badge: '⚖️', stretch: true, generate: () => genRatioSimplify() },
      { id: 'ratio-share', name: 'Share in a ratio', badge: '🤝', stretch: true, generate: () => genRatioShare() },
      { id: 'ratio-hard', name: 'Ratio: three-way & backwards', badge: '⭐', stretch: true, generate: () => genRatioHard() },
      SOLO('fractions'),
    ] },
    { id: 'algebra1', year: 6, topic: 5, name: 'Introduction to Algebra', icon: '🔤', blurb: 'What the letters mean, writing expressions, substituting and simplifying.', levels: [
      { id: 'alg1-notation', name: 'Notation & writing expressions', badge: '🔤', generate: () => genAlgNotation() },
      { id: 'alg1-sub', name: 'Substituting numbers in', badge: '🔢', generate: () => genAlgSub() },
      { id: 'alg1-subneg', name: 'Substituting negatives', badge: '±', generate: () => genAlgSubNeg() },
      { id: 'alg1-collect', name: 'Collecting like terms', badge: '🧲', generate: () => genAlgCollect(true) },
      { id: 'alg1-collect2', name: 'Like terms with numbers & squares', badge: '🧮', generate: () => genAlgCollect(false) },
      { id: 'alg1-perim', name: 'Expressions for perimeter', badge: '🟩', generate: () => genAlgPerimeter() },
      SOLO('algebra1'),
    ] },
    { id: 'coords', year: 6, topic: 6, name: 'Symmetry & Co-ordinates', icon: '📍', blurb: 'Lines of symmetry and rotational order, then reading, plotting and completing shapes.', levels: [
      { id: 'geo-sym', name: 'Lines of symmetry & rotation', badge: '🪞', generate: () => genSymmetry() },
      { id: 'co-read', name: 'Read coordinates', badge: '📍', generate: () => genReadCoord() },
      { id: 'co-read-neg', name: 'Read (with negatives)', badge: '➖', generate: () => genReadCoordNeg() },
      { id: 'co-reflect', name: 'Reflect a point', badge: '🪞', generate: () => genReflect() },
      { id: 'co-complete', name: 'Complete the figure', badge: '⬜', generate: () => genComplete() },
      { id: 'co-mid', name: 'Midpoint of a line', badge: '⭐', stretch: true, generate: () => genMidpoint() },
      SOLO('coords'),
    ] },
    { id: 'rounding', year: 6, topic: 7, name: 'Degrees of Accuracy', icon: '≈', blurb: 'Round to the nearest 10, 100, 1000 and to decimal places.', levels: [
      { id: 'round-nearest', name: 'Nearest 10 / 100 / 1000', badge: '🎯', generate: () => genRoundNearest() },
      { id: 'round-dp', name: 'Decimal places', badge: '📍', generate: () => genRoundDP() },
      { id: 'round-sf', name: 'Significant figures & estimating', badge: '⭐', stretch: true, generate: () => genRoundHard() },
      SOLO('rounding'),
    ] },
    { id: 'decimals', year: 6, topic: 8, name: 'Calculating with Decimals', icon: '🔟', blurb: '× and ÷ by powers of ten, add, subtract, then × and ÷ decimals.', levels: [
      { id: 'dec-power', name: '× and ÷ by 10, 100, 1000', badge: '📍', generate: () => genDecPower() },
      { id: 'dec-addsub', name: 'Add & subtract', badge: '➕', generate: () => genDecAddSub() },
      { id: 'dec-muldiv', name: '× and ÷ decimals', badge: '🏆', generate: () => genDecMulDiv() },
      SOLO('decimals'),
    ] },
    { id: 'algebra', year: 6, topic: 9, name: 'Linear Equations', icon: '⚽', blurb: 'One-step, one-step with fractions, then two-step and x on both sides.', levels: [ALG_LEVELS[0], FRAC_EQ_LEVEL].concat(ALG_LEVELS.slice(1), [SOLO('algebra')]) },
    { id: 'angles', year: 6, topic: 10, name: 'Angles', icon: '📐', blurb: 'Name and estimate them, then missing angles in lines, triangles and quadrilaterals.', levels: [
      { id: 'ang-classify', name: 'Name & estimate angles', badge: '🔍', generate: () => genAngleClassify() },
      { id: 'ang-missing', name: 'On a line / around a point', badge: '📏', generate: () => genAngleMissing() },
      { id: 'ang-tri', name: 'Triangles', badge: '🔺', generate: () => T.angleTriangle() },
      { id: 'ang-quad', name: 'Quadrilaterals & isosceles', badge: '🔷', generate: () => Math.random() < 0.5 ? T.angleQuadrilateral() : T.angleIsosceles() },
      { id: 'ang-hard', name: 'Parallel lines & polygons', badge: '⭐', stretch: true, generate: () => Math.random() < 0.5 ? T.angleParallel() : T.anglePolygon() },
      SOLO('angles'),
    ] },
    { id: 'fdp', year: 6, topic: 11, name: 'Fractions, Decimals & Percentages', icon: '🔗', blurb: 'Convert between them, then compare and order a mixed set.', levels: [
      { id: 'fdp-fd', name: 'Fraction → decimal → %', badge: '➡️', generate: () => genFdpFromFraction() },
      { id: 'fdp-pf', name: '% → fraction', badge: '½', generate: () => genFdpPercentToFraction() },
      { id: 'fdp-order', name: 'Order a mixed set', badge: '🏆', generate: () => genFdpOrder() },
      SOLO('fdp'),
    ] },
    { id: 'measures', year: 6, topic: 12, name: 'Units & Measures', icon: '📏', blurb: 'Convert between metric units — length, mass, then area and volume.', levels: [
      { id: 'meas-length', name: 'Length & mass', badge: '📏', generate: () => genConvertBasic() },
      { id: 'meas-mixed', name: 'Mixed conversions', badge: '🔄', generate: () => T.convert(pick(['length', 'mass', 'length'])) },
      { id: 'meas-areavol', name: 'Area & volume units 🏆', badge: '🏆', generate: () => genConvertHard() },
      SOLO('measures'),
    ] },
    { id: 'area', year: 6, topic: 12, name: 'Mensuration of 2D Shapes', icon: '🟩', blurb: 'Perimeter and area of rectangles, triangles and composite shapes.', levels: [
      { id: 'area-rect', name: 'Rectangles', badge: '🟩', generate: () => genRect() },
      { id: 'area-tri', name: 'Triangle area', badge: '🔺', generate: () => genTri() },
      { id: 'area-comp', name: 'Composite shapes & backwards', badge: '🧩', generate: () => { const r = rand(1, 3); return r === 1 ? T.compoundArea() : r === 2 ? T.parallelogramArea(rand(4, 14), rand(3, 11)) : T.missingSide(rand(4, 12), rand(3, 11)); } },
      { id: 'area-trap', name: 'Trapezium area', badge: '⭐', stretch: true, generate: () => { let a = rand(3, 10), b = rand(4, 14); if (a === b) b += 1; let h = rand(3, 10); if (((a + b) * h) % 2 !== 0) h += 1; return T.trapeziumArea(a, b, h); } },
      SOLO('area'),
    ] },
    { id: 'stats', year: 6, topic: 13, name: 'Statistical Measures', icon: '📊', blurb: 'Mode, range, mean and median, then comparing two sets.', levels: [
      { id: 'stat-modrange', name: 'Mode & range', badge: '📊', generate: () => Math.random() < 0.5 ? genStatMode() : genStatRange() },
      { id: 'stat-mean', name: 'Mean', badge: '➗', generate: () => genStatMean() },
      { id: 'stat-median', name: 'Median', badge: '🔽', generate: () => genStatMedian() },
      { id: 'stat-which', name: 'Which average? (outliers)', badge: '🤔', generate: () => T.whichAverage() },
      { id: 'stat-graphs', name: 'Reading graphs', badge: '📉', generate: () => T.lineGraph() },
      { id: 'stat-compare', name: 'Compare two sets', badge: '⚖️', generate: () => T.compareSets() },
      { id: 'stat-hard', name: 'Missing values & negatives', badge: '⭐', stretch: true, generate: () => genStatHard() },
      SOLO('stats'),
    ] },
    { id: 'graphs', year: 6, topic: 14, name: 'Graphical Representation of Data', icon: '📈', blurb: 'Bar charts, pictograms, pie charts, line graphs, tables and Venn diagrams.', levels: [
      { id: 'gr-bar', name: 'Bar charts', badge: '📊', generate: () => genBar() },
      { id: 'gr-scale', name: 'Mind the scale', badge: '📏', generate: () => genBarScaled() },
      { id: 'gr-pict', name: 'Pictograms & means', badge: '🖼️', generate: () => Math.random() < 0.5 ? T.pictogram() : genBarMean() },
      { id: 'gr-charts', name: 'Pie charts, line graphs & tables', badge: '🥧', generate: () => genCharts2() },
      { id: 'gr-venn', name: 'Venn diagrams', badge: '🔵', generate: () => T.vennDiagram() },
      { id: 'gr-hard', name: 'Two-way tables', badge: '⭐', stretch: true, generate: () => T.twoWayTable() },
      SOLO('graphs'),
    ] },
    { id: 'percent', year: 6, topic: 15, name: 'Percentages', icon: '％', blurb: 'Of an amount, one number as a % of another, and increase/decrease.', levels: [
      { id: 'pc-of', name: '% of an amount', badge: '％', generate: () => genPercent() },
      { id: 'pc-any', name: 'Any percentage (10% + 1%)', badge: '🔢', generate: () => genPercentMain() },
      { id: 'pc-ofwhat', name: 'What percentage of…?', badge: '❓', generate: () => genPercentOf() },
      { id: 'pc-change', name: 'Increase & decrease', badge: '📈', generate: () => genPercentChange() },
      { id: 'pc-hard', name: 'Reverse percentages', badge: '⭐', stretch: true, generate: () => genPercentReverse() },
      SOLO('percent'),
    ] },
    { id: 'geometry', year: 6, topic: 16, name: 'Geometric Properties', icon: '🔷', blurb: 'Naming polygons, regular vs irregular, and the parts of a circle.', levels: [
      { id: 'geo-poly', name: 'Naming polygons', badge: '🔷', generate: () => T.namePolygon() },
      { id: 'geo-circle', name: 'Parts of a circle', badge: '⭕', generate: () => T.circlePart() },
      { id: 'geo-facts', name: 'Shape facts', badge: '⭐', stretch: true, generate: () => genGeomFact() },
      { id: 'geo-props', name: 'Properties of quadrilaterals', badge: '⭐', stretch: true, generate: () => genShapeProp() },
    ] },
    { id: 'volume', year: 6, topic: 17, name: '3D Shape & Volume', icon: '🧊', blurb: 'Name solids and their nets; faces, edges and vertices; volume of cuboids and prisms.', levels: [
      { id: 'vol-name', name: 'Name the solid', badge: '🔺', generate: () => T.nameSolid() },
      { id: 'vol-nets', name: 'Nets of solids', badge: '📐', generate: () => T.netOfSolid() },
      { id: 'vol-cuboid', name: 'Volume of a cuboid', badge: '🧊', generate: () => genCuboid() },
      { id: 'vol-fev', name: 'Faces, edges & vertices', badge: '🔷', generate: () => genSolidCount() },
      { id: 'vol-prism', name: 'Prisms & missing sides', badge: '📦', generate: () => genPrismOrMissing() },
      { id: 'vol-hard', name: 'Surface area', badge: '⭐', stretch: true, generate: () => T.surfaceArea(rand(3, 9), rand(2, 7), rand(2, 8)) },
      SOLO('volume'),
    ] },
    { id: 'solve', year: 6, name: 'Problem Solving', icon: '🧩', blurb: '10 problems, easy → hard, in tiny steps.', levels: [
      { id: 'solve-easy', name: 'Warm-up (easier)', badge: '🌱', generate: () => T.solveRandom() },
      { id: 'solve-lesson', name: 'Lesson (easy → hard)', badge: '🧩', generate: () => T.solveRandom() },
      { id: 'solve-hard', name: 'Challenge (harder)', badge: '🔥', generate: () => T.solveRandom() },
      { id: 'solve-exam', name: 'Exam-style 🏆', badge: '🏆', generate: () => T.solveRandom() },
      SOLO('solve'),
    ] },
    // ---------------- YEAR 7 (KS3) ----------------
    // First Year 7 topic. Built from Section 5 of the CGP Foundation book while the
    // school's Year 7 Toddle unit plan is still to come — the objectives and the
    // wording here must be reconciled against that plan once it arrives.
    // Ordered by difficulty, measured not assumed. Step counts climb 1 → 6 across the
    // ladder with two deliberate exceptions: "A whole take a fraction" is shorter than
    // the carrying level before it but is the gateway to borrowing and has to sit with
    // it, and "No steps" is one step because removing the scaffolding IS the difficulty.
    // Ten levels, some carrying more than one thing: spotting the odd one out rides
    // inside the conversion level rather than taking a row of its own, and multiply and
    // divide share one. Borrowing keeps all three of its rows — it is the lesson he is
    // actually on, and the whole-take-a-fraction case is two of the six worked examples.
    { id: 'y7frac', year: 7, name: 'Fractions & Mixed Numbers', icon: '½', blurb: 'KS3: five lessons, problem solving, then six exams of 20 questions + 2 bonus. Single skills are in the drill drawer.', levels: [
      // FIVE LESSONS (build 58). The tile had grown to 28 buttons, one per sub-skill, and a
      // child was being asked to choose between them. The steps inside a question are still
      // one move each; it is the MENU that was cut too fine. Each lesson is a match of ten
      // that climbs through its sub-skills in order, the way the worksheet's levels do.
      // The single-skill levels are all still here, flagged `drill`, in a drawer that is
      // opened when an exam's "go back over" list points at one weakness.
      LESSON('y7-les1', LES, 'Lesson 1: equivalent, simplify, order, decimals', '🟰',
        [() => T.equivMissing(), () => T.equivMissing(), () => T.cancelDown(), () => T.cancelDown(), () => T.cancelDown(), () => T.y7OrderFractions(), () => T.y7OrderFractions(), () => T.y7OrderFractions(), () => T.fracDecimal(), () => T.fracDecimal()]),
      LESSON('y7-les2', LES, 'Lesson 2: mixed ↔ improper', '🔄',
        [() => T.mixedToImproper(), () => T.mixedToImproper(), () => T.mixedToImproper(), () => T.improperToMixed(), () => T.improperToMixed(), () => T.improperLowestTerms(), () => T.improperLowestTerms(), () => T.improperLowestTerms(), () => T.oddOneOut(), () => T.oddOneOut()]),
      LESSON('y7-les3', LES, 'Lesson 3: adding, with carrying', '➕',
        [ONLY('+', () => T.sameDenMixed()), ONLY('+', () => T.sameDenTopHeavy()), () => T.carryMixed(), () => T.carryMixed(), () => T.carryMixed(), ONLY('+', () => T.mixedPlusFraction()), ONLY('+', () => T.mixedPlusFraction()), () => T.mixedPM('+'), () => T.mixedPM('+'), () => T.mixedPM('+')]),
      LESSON('y7-les4', LES, 'Lesson 4: subtracting, with borrowing', '🔻',
        [ONLY('−', () => T.sameDenMixed()), () => T.borrowFromWhole(), () => T.borrowFromWhole(), () => T.borrowMixedPair(false), () => T.borrowMixedPair(true), () => T.borrowOrNot(), () => T.borrowOrNot(), () => T.mixedPM('−'), () => T.mixedPM('−'), () => T.mixedPM('−')]),
      LESSON('y7-les5', LES, 'Lesson 5: multiplying and dividing', '✖️',
        [() => T.timesFraction(), () => T.timesFraction(), () => T.multMixed(), () => T.recip(), () => T.divideFractions(), () => T.advMulDiv('mf'), () => T.divWhole(), () => T.advMulDiv('mm'), () => T.advMulDiv('dm'), () => T.advMulDiv('dm')]),
      // The worksheet's Level 5: twenty problems, every one walked through. A word problem
      // is never met for the first time in an exam.
      { id: 'y7-ps1', group: 'Problem solving · step by step', name: 'Problems 1–10: one calculation', badge: '🧩', generate: () => T.fracProblems1() },
      { id: 'y7-ps2', group: 'Problem solving · step by step', name: 'Problems 11–20: two steps', badge: '🧠', generate: () => T.fracProblems2() },
      // Toddle Topic 1, LI4: the part is known and the whole is wanted.
      { id: 'y7-ps3', group: 'Problem solving · step by step', name: 'Problems 21–30: find the original', badge: '🔙', generate: () => T.fracProblems3() },
      { id: 'y7-solo', group: 'Exams · no steps, just the answer', name: 'Quick paper: 10 questions', badge: '🔥', generate: examPaper(Y7X_ALL) },
      // THE EXAM: 20 questions easy to hard + 2 bonus problems (see examPaper in unaided.js).
      ...[1, 2, 3, 4, 5, 6].map((k) => EXAM('y7', k, (n) => T.y7ExamPaper(n), 'Exams · no steps, just the answer')),
      { id: 'y7-equiv', group: 'Drill · fraction basics', drill: true, name: 'Equivalent fractions', badge: '🟰', generate: () => T.equivMissing() },
      { id: 'y7-cancel', group: 'Drill · fraction basics', drill: true, name: 'Lowest terms, step by step', badge: '✂️', generate: () => T.cancelDown() },
      { id: 'y7-order', group: 'Drill · fraction basics', drill: true, name: 'Ordering fractions', badge: '📶', generate: () => T.y7OrderFractions() },
      { id: 'y7-mixed', group: 'Drill · mixed numbers', drill: true, name: 'Mixed ↔ improper', badge: '🔄', generate: () => { const r = Math.random(); return r < 0.25 ? T.oddOneOut() : r < 0.62 ? T.mixedToImproper() : T.improperToMixed(); } },
      { id: 'y7-lowest', group: 'Drill · mixed numbers', drill: true, name: 'Improper → mixed, simplest form', badge: '➗', generate: () => T.improperLowestTerms() },
      { id: 'y7-mixed-same', group: 'Drill · adding & subtracting', drill: true, name: 'Mixed numbers, same denominator', badge: '➕', generate: () => (Math.random() < 0.25 ? T.sameDenTopHeavy() : T.sameDenMixed()) },
      { id: 'y7-carry', group: 'Drill · adding & subtracting', drill: true, name: 'Adding with carrying', badge: '🎒', generate: () => T.carryMixed() },
      { id: 'bor-whole', group: 'Drill · adding & subtracting', drill: true, name: 'A whole take a fraction', badge: '1️⃣', generate: () => T.borrowFromWhole() },
      { id: 'y7-borrow', group: 'Drill · adding & subtracting', drill: true, name: 'Subtracting with borrowing', badge: '🔻', generate: () => T.borrowMixedPair(Math.random() < 0.5) },
      { id: 'bor-decide', group: 'Drill · adding & subtracting', drill: true, name: 'Borrow or not? You decide', badge: '🤔', generate: () => T.borrowOrNot() },
      { id: 'y7-diffden', group: 'Drill · adding & subtracting', drill: true, name: 'Different denominators', badge: '🏆', generate: () => T.mixedPlusFraction() },
      { id: 'y7-mixpm', group: 'Drill · adding & subtracting', drill: true, name: 'Mixed ± mixed, different denominators', badge: '⚖️', generate: () => T.mixedPM() },
      { id: 'y7-rest', group: 'Drill · adding & subtracting', drill: true, name: 'What fraction is left?', badge: '🧁', generate: () => T.restFraction() },
      { id: 'y7-times', group: 'Drill · multiply, divide & decimals', drill: true, name: 'Multiplying fractions', badge: '✖️', generate: () => T.timesFraction() },
      { id: 'y7-muldiv', group: 'Drill · multiply, divide & decimals', drill: true, name: 'Mixed numbers: × and ÷, reciprocals', badge: '➗', generate: () => (Math.random() < 0.5 ? T.multMixed() : T.divideFractions()) },
      { id: 'y7-recip', group: 'Drill · multiply, divide & decimals', drill: true, name: 'Reciprocals, and ÷ with a whole number', badge: '🔃', generate: () => (Math.random() < 0.5 ? T.recip() : T.divWhole()) },
      { id: 'y7-adv-sheet', group: 'Drill · multiply, divide & decimals', drill: true, name: 'Advanced × and ÷: the worksheet, Q1–Q8 (+2)', badge: '📝', generate: () => T.advSheet() },
      { id: 'y7-adv', group: 'Drill · multiply, divide & decimals', drill: true, name: 'Advanced × and ÷: new numbers', badge: '🚀', generate: () => T.advMulDiv() },
      { id: 'y7-dec', group: 'Drill · multiply, divide & decimals', drill: true, name: 'Fractions ↔ decimals', badge: '🔟', generate: () => T.fracDecimal() },
    ] },
    // Year 7 Topic 2: Algebra. The school's three learning intentions are the three lessons.
    { id: 'y7alg', year: 7, name: 'Algebra: notation, like terms, brackets, substitution', icon: '🔤', blurb: 'Topic 2. Four lessons, ten guided problems, then six exams of 20 questions + 2 bonus. Single skills are in the drill drawer.', levels: [
      LESSON('alg7-les1', 'Lessons · ten questions, easy to hard', 'Lesson 1: notation and writing expressions', '🔤',
        [() => T.notation(), () => T.notation(), () => T.algProduct(1), () => T.algProduct(1), () => T.algProduct(1), () => T.algWords('more'), () => T.algWords('fewer'), () => T.algWords('times'), () => T.algProduct(2), () => T.algProduct(2)]),
      LESSON('alg7-les2', 'Lessons · ten questions, easy to hard', 'Lesson 2: collecting like terms', '🧲',
        [1, 1, 2, 2, 3, 3, 3, 4, 4, 5].map((t) => () => T.algCollect(t))),
      LESSON('alg7-les3', 'Lessons · ten questions, easy to hard', 'Lesson 3: substitution', '🔢',
        [() => T.subOne(), () => T.subOne(), () => T.substitute(false), () => T.subPowers(), () => T.substituteHarder(), () => T.substitute(true), () => T.algSubNeg('sq'), () => T.algSubNeg(pick(['ksq', 'axby2'])), () => T.algSubNeg('abc'), () => T.subFormula()]),
      LESSON('alg7-les4', 'Lessons · ten questions, easy to hard', 'Lesson 4: expanding brackets, then simplifying', '🪟',
        [() => T.algExpand('num'), () => T.algExpand('coef'), () => T.algExpand('neg'), () => T.algExpand('letter'), () => T.algExpand('term'), () => T.algExpandSimplify('plus'), () => T.algExpandSimplify('minus'), () => T.algExpandSimplify('lead'), () => T.algExpandSimplify('two'), () => T.algExpand(pick(['area', 'perim']))]),
      { id: 'alg7-ps', group: 'Problem solving · step by step', name: 'Problems 1–10: write it, then use it', badge: '🧩', generate: () => T.algProblems() },
      ...[1, 2, 3, 4, 5, 6].map((k) => EXAM('alg7', k, (n) => T.algExamPaper(n), 'Exams · no steps, just the answer')),
      { id: 'alg7-not', group: 'Drill · notation', drill: true, name: 'What the notation means', badge: '🔤', generate: () => T.notation() },
      { id: 'alg7-prod', group: 'Drill · notation', drill: true, name: 'Simplifying products: 3a × 4b', badge: '✖️', generate: () => T.algProduct() },
      { id: 'alg7-words', group: 'Drill · notation', drill: true, name: 'An expression from a sentence', badge: '✍️', generate: () => T.algWords() },
      { id: 'alg7-col1', group: 'Drill · like terms', drill: true, name: 'Like terms: one and two letters', badge: '🧲', generate: () => T.algCollect(pick([1, 2, 3, 3])) },
      { id: 'alg7-col2', group: 'Drill · like terms', drill: true, name: 'Like terms with numbers and squares', badge: '🧮', generate: () => T.algCollect(pick([4, 4, 5])) },
      { id: 'alg7-exp', group: 'Drill · brackets', drill: true, name: 'Expand one bracket: 3(x + 2), 3x(2x + 5)', badge: '🪟', generate: () => T.algExpand(pick(['num', 'coef', 'neg', 'letter', 'term'])) },
      { id: 'alg7-exps', group: 'Drill · brackets', drill: true, name: 'Expand and simplify: 5(x + 3) − 2(x + 1)', badge: '🧹', generate: () => T.algExpandSimplify() },
      { id: 'alg7-sub1', group: 'Drill · substitution', drill: true, name: 'One letter: y = 12 − x', badge: '1️⃣', generate: () => T.subOne() },
      { id: 'alg7-sub2', group: 'Drill · substitution', drill: true, name: 'Two letters: 3a + 2b', badge: '2️⃣', generate: () => (Math.random() < 0.7 ? T.substitute(false) : T.substituteHarder()) },
      { id: 'alg7-pow', group: 'Drill · substitution', drill: true, name: 'Powers: mn² and m − n²', badge: '²', generate: () => T.subPowers() },
      { id: 'alg7-neg', group: 'Drill · substitution', drill: true, name: 'Substituting negatives: 3a − 2b, (−4)², 2abc', badge: '±', generate: () => (Math.random() < 0.4 ? T.substitute(true) : T.algSubNeg()) },
      { id: 'alg7-frac', group: 'Drill · substitution', drill: true, name: 'The letter is a fraction: x = 3/4', badge: '¾', generate: () => T.algSubFrac() },
      { id: 'alg7-form', group: 'Drill · substitution', drill: true, name: 'Real formulas: v = u + at', badge: '🚀', generate: () => T.subFormula() },
    ] },
    // Year 7 Topic 4: Sequences, built from the class book and the two revision sheets.
    { id: 'y7seq', year: 7, name: 'Sequences: continue, nth term, is it in?', icon: '🔢', blurb: 'Topic 4. Five lessons, ten guided problems, then six exams of 20 questions + 2 bonus. Single skills are in the drill drawer.', levels: [
      LESSON('seq7-les1', 'Lessons · ten questions, easy to hard', 'Lesson 1: build a sequence from its rule, continue it, missing terms', '➡️',
        [() => T.seqGenerate('add'), () => T.seqGenerate('sub'), () => T.seqGenerate(pick(['cross', 'dec', 'mul'])), () => T.seqNext('up'), () => T.seqNext('down'), () => T.seqNext('neg'), () => T.seqNext('neg'), () => T.seqNext('dec'), () => T.seqMissing(), () => T.seqMissing()]),
      LESSON('seq7-les2', 'Lessons · ten questions, easy to hard', 'Lesson 2: special sequences and their types', '🌻',
        [() => T.seqNext('fib'), () => T.seqNext('fib'), () => T.seqNext('tri'), () => T.seqNext('sq'), () => T.seqNext('geo'), () => T.seqSpecial('sqn'), () => T.seqSpecial('cbn'), () => T.seqSpecial('trn'), () => T.seqType(pick(['lin', 'geo'])), () => T.seqType(pick(['fib', 'quad']))]),
      LESSON('seq7-les3', 'Lessons · ten questions, easy to hard', 'Lesson 3: using the nth term', '🧮',
        [() => T.seqFirst('lin'), () => T.seqFirst('lin'), () => T.seqFirst('neg'), () => T.seqTerm('lin'), () => T.seqTerm('lin'), () => T.seqTerm('neg'), () => T.seqTerm('neg'), () => T.seqFirst('sq'), () => T.seqFirst('sq'), () => T.seqTerm('sq')]),
      LESSON('seq7-les4', 'Lessons · ten questions, easy to hard', 'Lesson 4: finding the nth term', '🔎',
        ['mult', 'up', 'up', 'upneg', 'upneg', 'neg', 'one', 'down', 'down', 'downneg'].map((kd) => () => T.seqNth(kd))),
      LESSON('seq7-les5', 'Lessons · ten questions, easy to hard', 'Lesson 5: which term, is it in, stick patterns', '🧱',
        [() => T.seqPosition(), () => T.seqPosition(), () => T.seqPosition(), () => T.seqIsIn(true), () => T.seqIsIn(false), () => T.seqIsIn(), () => T.seqPicture('count'), () => T.seqPicture('nth'), () => T.seqPicture('big'), () => T.pWhich()]),
      { id: 'seq7-ps', group: 'Problem solving · step by step', name: 'Problems 1–10: patterns, savings, first term over 100', badge: '🧩', generate: () => T.seqProblems() },
      ...[1, 2, 3, 4, 5, 6].map((k) => EXAM('seq7', k, (n) => T.seqExamPaper(n), 'Exams · no steps, just the answer')),
      { id: 'seq7-gen', group: 'Drill · continuing', drill: true, name: 'First five terms from a first term and a rule', badge: '🌱', generate: () => T.seqGenerate() },
      { id: 'seq7-next', group: 'Drill · continuing', drill: true, name: 'Next term: up, down, below zero, decimals', badge: '➡️', generate: () => T.seqNext(pick(['up', 'down', 'neg', 'dec'])) },
      { id: 'seq7-miss', group: 'Drill · continuing', drill: true, name: 'Missing terms', badge: '▢', generate: () => T.seqMissing() },
      { id: 'seq7-fib', group: 'Drill · special sequences', drill: true, name: 'Fibonacci-type, triangular, geometric', badge: '🌻', generate: () => T.seqNext(pick(['fib', 'fib', 'tri', 'geo', 'sq'])) },
      { id: 'seq7-spec', group: 'Drill · special sequences', drill: true, name: 'Square, cube and triangular numbers', badge: '🔺', generate: () => T.seqSpecial() },
      { id: 'seq7-type', group: 'Drill · special sequences', drill: true, name: 'Linear, geometric, quadratic or Fibonacci?', badge: '🏷️', generate: () => T.seqType() },
      { id: 'seq7-first', group: 'Drill · using the nth term', drill: true, name: 'The first five terms', badge: '5️⃣', generate: () => T.seqFirst(pick(['lin', 'lin', 'neg'])) },
      { id: 'seq7-term', group: 'Drill · using the nth term', drill: true, name: 'The 20th term, the 100th term', badge: '💯', generate: () => T.seqTerm(pick(['lin', 'lin', 'neg'])) },
      { id: 'seq7-sq', group: 'Drill · using the nth term', drill: true, name: 'Rules with n²', badge: '²', generate: () => (Math.random() < 0.5 ? T.seqFirst('sq') : T.seqTerm('sq')) },
      { id: 'seq7-nth1', group: 'Drill · finding the nth term', drill: true, name: 'Going up: 5n + 1', badge: '📈', generate: () => T.seqNth(pick(['up', 'up', 'mult', 'one'])) },
      { id: 'seq7-nth2', group: 'Drill · finding the nth term', drill: true, name: 'The minus ones: 5n − 3', badge: '➖', generate: () => T.seqNth(pick(['upneg', 'upneg', 'neg'])) },
      { id: 'seq7-nth3', group: 'Drill · finding the nth term', drill: true, name: 'Going down: −3n + 13', badge: '📉', generate: () => T.seqNth(pick(['down', 'down', 'downneg'])) },
      { id: 'seq7-nth4', group: 'Drill · finding the nth term', drill: true, name: 'Decimals: 0.5n + 1', badge: '🔟', generate: () => T.seqNth('dec') },
      { id: 'seq7-pos', group: 'Drill · is it in the sequence?', drill: true, name: 'Which term is 41?', badge: '📍', generate: () => T.seqPosition() },
      { id: 'seq7-isin', group: 'Drill · is it in the sequence?', drill: true, name: 'Is 97 a term?', badge: '❓', generate: () => T.seqIsIn() },
      { id: 'seq7-pic', group: 'Drill · is it in the sequence?', drill: true, name: 'Stick patterns', badge: '🧱', generate: () => T.seqPicture() },
    ] },
    // Year 7 Topic 3: Estimation. Significant figures by the class method (find the first
    // one, draw the line, look at the next digit), then estimating. See estimation7.js.
    { id: 'y7est', year: 7, name: 'Estimation: significant figures, estimating', icon: '🎯', blurb: 'Topic 3. Five lessons, ten guided problems, then six exams of 20 questions + 2 bonus. Single skills are in the drill drawer.', levels: [
      LESSON('est7-les1', 'Lessons · ten questions, easy to hard', 'Lesson 1: significant figures in whole numbers', '1️⃣',
        [() => T.estSigDigit('whole'), () => T.estRound('whole1'), () => T.estRound('whole1'), () => T.estRound('whole'), () => T.estRound('whole'), () => T.estRound('whole'), () => T.estRound('zerow'), () => T.estRound('zerow'), () => T.estRound('nine'), () => T.estContext('big')]),
      LESSON('est7-les2', 'Lessons · ten questions, easy to hard', 'Lesson 2: significant figures in decimals', '2️⃣',
        [() => T.estSigDigit('small'), () => T.estRound('dec'), () => T.estRound('dec'), () => T.estRound('dec'), () => T.estRound('small'), () => T.estRound('small'), () => T.estRound('small'), () => T.estRound('zerod'), () => T.estRound('zerod'), () => T.estContext('small')]),
      LESSON('est7-les3', 'Lessons · ten questions, easy to hard', 'Lesson 3: estimate a calculation', '≈',
        [() => T.estCalc('add'), () => T.estCalc('sub'), () => T.estCalc('mul'), () => T.estCalc('mul'), () => T.estCalc('muldec'), () => T.estCalc('muldec'), () => T.estCalc('div'), () => T.estCalc('div'), () => T.estCalc('frac'), () => T.estCalc('frac2')]),
      LESSON('est7-les4', 'Lessons · ten questions, easy to hard', 'Lesson 4: use an estimate to check', '✅',
        [() => T.estOver('add'), () => T.estOver('mul'), () => T.estOver('div'), () => T.estCheck('tf'), () => T.estCheck('tf'), () => T.estCheck('abc'), () => T.estCheck('abc'), () => T.estCheck('point'), () => T.estCheck('point'), () => T.estCheck('wrong')]),
      LESSON('est7-les5', 'Lessons · ten questions, easy to hard', 'Lesson 5: worded problems', '🗣️',
        [() => T.estWord('bags'), () => T.estWord('wage'), () => T.estWord('pens'), () => T.estWord('share'), () => T.estWord('runners'), () => T.estWord('three'), () => T.estWord('pens'), () => T.estWord('wage'), () => T.estWord('share'), () => T.estWord('three')]),
      { id: 'est7-ps', group: 'Problem solving · step by step', name: 'Problems 1–10: measurements, fractions, checks, costs', badge: '🧩', generate: () => T.estProblems() },
      ...[1, 2, 3, 4, 5, 6].map((k) => EXAM('est7', k, (n) => T.estExamPaper(n), 'Exams · no steps, just the answer')),
      { id: 'est7-sd', group: 'Drill · significant figures', drill: true, name: 'Which digit is the 2nd significant figure?', badge: '🔎', generate: () => T.estSigDigit() },
      { id: 'est7-w1', group: 'Drill · significant figures', drill: true, name: 'Whole numbers to 1 s.f.: 476 → 500', badge: '1️⃣', generate: () => T.estRound('whole1') },
      { id: 'est7-w2', group: 'Drill · significant figures', drill: true, name: 'Whole numbers to 2 or 3 s.f.', badge: '2️⃣', generate: () => T.estRound('whole') },
      { id: 'est7-dec', group: 'Drill · significant figures', drill: true, name: 'Decimals: 11.806, 674.81', badge: '🔟', generate: () => T.estRound('dec') },
      { id: 'est7-small', group: 'Drill · significant figures', drill: true, name: 'Small numbers: 0.0672, 0.000555', badge: '🐜', generate: () => T.estRound('small') },
      { id: 'est7-zero', group: 'Drill · significant figures', drill: true, name: 'A zero inside: 7036, 3.068, 2.06', badge: '0️⃣', generate: () => T.estRound(pick(['zerow', 'zerod'])) },
      { id: 'est7-nine', group: 'Drill · significant figures', drill: true, name: 'When a 9 rounds up: 993, 4.96', badge: '9️⃣', generate: () => T.estRound('nine') },
      { id: 'est7-ctx', group: 'Drill · significant figures', drill: true, name: 'Measurements in context', badge: '📏', generate: () => T.estContext() },
      { id: 'est7-add', group: 'Drill · estimating', drill: true, name: 'Estimate: 437 + 175, 784 − 279', badge: '➕', generate: () => T.estCalc(pick(['add', 'sub'])) },
      { id: 'est7-mul', group: 'Drill · estimating', drill: true, name: 'Estimate: 23 × 43, 59 × 5.7', badge: '✖️', generate: () => T.estCalc(pick(['mul', 'muldec'])) },
      { id: 'est7-div', group: 'Drill · estimating', drill: true, name: 'Estimate: 784 ÷ 19.6', badge: '➗', generate: () => T.estCalc('div') },
      { id: 'est7-frac', group: 'Drill · estimating', drill: true, name: 'Estimate: (78.43 × 6.24) ÷ 19.76', badge: '🧮', generate: () => T.estCalc(pick(['frac', 'frac2'])) },
      { id: 'est7-over', group: 'Drill · checking', drill: true, name: 'Overestimate or underestimate?', badge: '↕️', generate: () => T.estOver() },
      { id: 'est7-tf', group: 'Drill · checking', drill: true, name: 'True or false?', badge: '❓', generate: () => T.estCheck('tf') },
      { id: 'est7-abc', group: 'Drill · checking', drill: true, name: 'Pick the right answer, spot the wrong one', badge: '🕵️', generate: () => T.estCheck(pick(['abc', 'wrong', 'point'])) },
      { id: 'est7-word', group: 'Drill · worded problems', drill: true, name: 'Costs, wages and shares', badge: '🗣️', generate: () => T.estWord() },
    ] },
    // Year 7 Topic 7: Linear equations. The balance method from the class book, then forming
    // equations from angles on parallel lines, shapes and words. See equations7.js.
    { id: 'y7eq', year: 7, name: 'Linear equations: solve, both sides, form', icon: '⚖️', blurb: 'Topic 7. Five lessons, ten guided problems, then six exams of 20 questions + 2 bonus. Single skills are in the drill drawer.', levels: [
      LESSON('eq7-les1', 'Lessons · ten questions, easy to hard', 'Lesson 1: one-step equations', '1️⃣',
        [() => T.eqOne('add'), () => T.eqOne('sub'), () => T.eqOne('mul'), () => T.eqOne('mul'), () => T.eqOne('div'), () => T.eqOne('div'), () => T.eqOne('minusx'), () => T.eqOne('neg'), () => T.eqOne('flip'), () => T.eqOne('dec')]),
      LESSON('eq7-les2', 'Lessons · ten questions, easy to hard', 'Lesson 2: two-step equations', '2️⃣',
        [() => T.eqTwo('plus'), () => T.eqTwo('plus'), () => T.eqTwo('minus'), () => T.eqTwo('minus'), () => T.eqTwo('rev'), () => T.eqTwo('div'), () => T.eqTwo('fracx'), () => T.eqTwo('neg'), () => T.eqTwo('take'), () => T.eqTwo('half')]),
      LESSON('eq7-les3', 'Lessons · ten questions, easy to hard', 'Lesson 3: brackets, and checking a solution', '🧮',
        [() => T.eqBracket('pos'), () => T.eqBracket('pos'), () => T.eqBracket('pos'), () => T.eqBracket('neg'), () => T.eqBracket('neg'), () => T.eqBracket('neg'), () => T.eqCheck(), () => T.eqCheck(), () => T.eqCheck(), () => T.eqCheck()]),
      LESSON('eq7-les4', 'Lessons · ten questions, easy to hard', 'Lesson 4: unknowns on both sides', '⚖️',
        [() => T.eqBoth('pos'), () => T.eqBoth('pos'), () => T.eqBoth('mix'), () => T.eqBoth('mix'), () => T.eqBoth('small'), () => T.eqBoth('small'), () => T.eqBoth('negx'), () => T.eqBoth('br'), () => T.eqBoth('br2'), () => T.eqBoth('frac')]),
      LESSON('eq7-les5', 'Lessons · ten questions, easy to hard', 'Lesson 5: forming equations', '✍️',
        [() => T.eqThink('mul'), () => T.eqThink('mulsub'), () => T.eqThink('br'), () => T.eqThink('div'), () => T.eqAngle('corresponding'), () => T.eqAngle('alternate'), () => T.eqAngle('cointerior'), () => T.eqPerimeter('tri'), () => T.eqWord('taxi'), () => T.eqWord('ages')]),
      { id: 'eq7-ps', group: 'Problem solving · step by step', name: 'Problems 1–10: angles, perimeters, taxis, ages', badge: '🧩', generate: () => T.eqProblems() },
      ...[1, 2, 3, 4, 5, 6].map((k) => EXAM('eq7', k, (n) => T.eqExamPaper(n), 'Exams · no steps, just the answer')),
      { id: 'eq7-one', group: 'Drill · unknown on one side', drill: true, name: 'One step: x + 7 = 12, x − 4 = 9', badge: '➕', generate: () => T.eqOne(pick(['add', 'sub'])) },
      { id: 'eq7-one2', group: 'Drill · unknown on one side', drill: true, name: 'One step: 5x = 35, x/4 = 6', badge: '✖️', generate: () => T.eqOne(pick(['mul', 'div'])) },
      { id: 'eq7-one3', group: 'Drill · unknown on one side', drill: true, name: 'Negatives, decimals, 15 − x = 7, letter on the right', badge: '±', generate: () => T.eqOne(pick(['neg', 'flip', 'minusx', 'dec'])) },
      { id: 'eq7-two', group: 'Drill · unknown on one side', drill: true, name: 'Two steps: 3x + 5 = 20, 4x − 7 = 13', badge: '2️⃣', generate: () => T.eqTwo(pick(['plus', 'minus', 'rev'])) },
      { id: 'eq7-two2', group: 'Drill · unknown on one side', drill: true, name: 'Two steps: x/3 + 2 = 6, 3x/4 = 6', badge: '➗', generate: () => T.eqTwo(pick(['div', 'div', 'fracx'])) },
      { id: 'eq7-take', group: 'Drill · unknown on one side', drill: true, name: 'The minus ones: 20 − 3x = 8', badge: '➖', generate: () => T.eqTwo('take') },
      { id: 'eq7-hard', group: 'Drill · unknown on one side', drill: true, name: 'Negative and decimal answers', badge: '🔟', generate: () => T.eqTwo(pick(['neg', 'half'])) },
      { id: 'eq7-br', group: 'Drill · unknown on one side', drill: true, name: 'Brackets: 3(x + 4) = 27', badge: '🧮', generate: () => T.eqBracket() },
      { id: 'eq7-check', group: 'Drill · unknown on one side', drill: true, name: 'Check a solution by substituting', badge: '✅', generate: () => T.eqCheck() },
      { id: 'eq7-both', group: 'Drill · unknowns on both sides', drill: true, name: 'Both sides: 5x + 3 = 2x + 18', badge: '⚖️', generate: () => T.eqBoth(pick(['pos', 'pos', 'mix'])) },
      { id: 'eq7-both2', group: 'Drill · unknowns on both sides', drill: true, name: 'Both sides: 2x + 15 = 5x + 3, 4x + 1 = 22 − 3x', badge: '🔁', generate: () => T.eqBoth(pick(['small', 'negx', 'frac'])) },
      { id: 'eq7-both3', group: 'Drill · unknowns on both sides', drill: true, name: 'Both sides with brackets', badge: '🧱', generate: () => T.eqBoth(pick(['br', 'br2'])) },
      { id: 'eq7-think', group: 'Drill · forming equations', drill: true, name: 'I think of a number', badge: '💭', generate: () => T.eqThink() },
      { id: 'eq7-ang', group: 'Drill · forming equations', drill: true, name: 'Angles on parallel lines: (x + 25)° and 70°', badge: '📐', generate: () => { const r = Math.random(); return r < 0.5 ? T.eqAngle() : r < 0.75 ? T.eqAngleBoth() : T.eqAngleSize(); } },
      { id: 'eq7-shape', group: 'Drill · forming equations', drill: true, name: 'Perimeters, equal sides, angles in a triangle', badge: '🔺', generate: () => pick([() => T.eqPerimeter(), () => T.eqEqualSides(), () => T.eqShapeAngles()])() },
      { id: 'eq7-word', group: 'Drill · forming equations', drill: true, name: 'Word problems', badge: '🗣️', generate: () => T.eqWord() },
    ] },
    // Year 7 Topic 6: Number. Factors, multiples, primes, divisibility, prime factor trees,
    // then the HCF and LCM by Venn diagram and in real-world stories. See number7.js.
    { id: 'y7num', year: 7, name: 'Number: primes, factor trees, HCF and LCM', icon: '🌳', blurb: 'Topic 6. Five lessons, ten guided problems, then six exams of 20 questions + 2 bonus. Single skills are in the drill drawer.', levels: [
      LESSON('num7-les1', 'Lessons · ten questions, easy to hard', 'Lesson 1: factors, multiples and primes', '1️⃣',
        [() => T.numFactors('is'), () => T.numFactors('list'), () => T.numFactors('rows'), () => T.numMultiples('nth'), () => T.numMultiples('between'), () => T.numMultiples('shared'), () => T.numPrime('one'), () => T.numPrime('which'), () => T.numPrime('not'), () => T.numPrime('count')]),
      LESSON('num7-les2', 'Lessons · ten questions, easy to hard', 'Lesson 2: divisibility rules', '2️⃣',
        [() => T.numDivis('d5'), () => T.numDivis('d3'), () => T.numDivis('d3'), () => T.numDivis('d9'), () => T.numDivis('d4'), () => T.numDivis('d4'), () => T.numDivis('d6'), () => T.numDivis('d6'), () => T.numDivis('d9'), () => T.numDivis('digit')]),
      LESSON('num7-les3', 'Lessons · ten questions, easy to hard', 'Lesson 3: prime factor trees', '🌳',
        [() => T.numTree('small'), () => T.numTree('small'), () => T.numTree('small'), () => T.numTree('index'), () => T.numTree('index'), () => T.numTree('index'), () => T.numTree('value'), () => T.numTree('read'), () => T.numTree('big'), () => T.numTree('square')]),
      LESSON('num7-les4', 'Lessons · ten questions, easy to hard', 'Lesson 4: HCF and LCM, by lists and by Venn diagram', '⭕',
        [() => T.numList('hcf'), () => T.numList('lcm'), () => T.numList('coprime'), () => T.numList(pick(['hcf3', 'lcm3'])), () => T.numVenn('read-hcf'), () => T.numVenn('read-lcm'), () => T.numVenn('hcf'), () => T.numVenn('lcm'), () => T.numVenn('ihcf'), () => T.numVenn('ilcm')]),
      LESSON('num7-les5', 'Lessons · ten questions, easy to hard', 'Lesson 5: HCF or LCM? Real-world problems', '🚌',
        [() => T.numWord('buses'), () => T.numWord('bags'), () => T.numWord('visits'), () => T.numWord('ribbon'), () => T.numWord('packs'), () => T.numWord('teams'), () => T.numWord('piles'), () => T.numWord('tiles'), () => T.numWord(pick(['packs2', 'bags2', 'plates'])), () => T.numWord('range')]),
      { id: 'num7-ps', group: 'Problem solving · step by step', name: 'Problems 1–10: trees, Venn diagrams, buses, party bags', badge: '🧩', generate: () => T.numProblems() },
      ...[1, 2, 3, 4, 5, 6].map((k) => EXAM('num7', k, (n) => T.numExamPaper(n), 'Exams · no steps, just the answer')),
      { id: 'num7-fac', group: 'Drill · factors, multiples, primes', drill: true, name: 'Factors and factor pairs', badge: '➗', generate: () => T.numFactors() },
      { id: 'num7-mul', group: 'Drill · factors, multiples, primes', drill: true, name: 'Multiples and common multiples', badge: '✖️', generate: () => T.numMultiples() },
      { id: 'num7-pri', group: 'Drill · factors, multiples, primes', drill: true, name: 'Prime or not? 51, 57, 91 and the number 1', badge: '🔍', generate: () => T.numPrime() },
      { id: 'num7-div', group: 'Drill · divisibility rules', drill: true, name: 'Divisible by 2, 5 or 10', badge: '🔟', generate: () => T.numDivis('d5') },
      { id: 'num7-div3', group: 'Drill · divisibility rules', drill: true, name: 'Divisible by 3 or 9: add the digits', badge: '3️⃣', generate: () => T.numDivis(pick(['d3', 'd9', 'digit'])) },
      { id: 'num7-div4', group: 'Drill · divisibility rules', drill: true, name: 'Divisible by 4 or 6', badge: '6️⃣', generate: () => T.numDivis(pick(['d4', 'd6'])) },
      { id: 'num7-tree', group: 'Drill · prime factors', drill: true, name: 'Factor trees: 12, 30, 42', badge: '🌱', generate: () => T.numTree('small') },
      { id: 'num7-tree2', group: 'Drill · prime factors', drill: true, name: 'Factor trees with index form: 72 = 2³ × 3²', badge: '🌳', generate: () => T.numTree(pick(['index', 'index', 'big'])) },
      { id: 'num7-val', group: 'Drill · prime factors', drill: true, name: 'From prime factors back to the number', badge: '🔙', generate: () => T.numTree(pick(['value', 'read'])) },
      { id: 'num7-sq', group: 'Drill · prime factors', drill: true, name: 'Multiply to make a square number', badge: '⬜', generate: () => T.numTree('square') },
      { id: 'num7-hcf', group: 'Drill · HCF and LCM', drill: true, name: 'HCF by listing factors', badge: '⬇️', generate: () => T.numList(pick(['hcf', 'hcf', 'coprime', 'hcf3'])) },
      { id: 'num7-lcm', group: 'Drill · HCF and LCM', drill: true, name: 'LCM by listing multiples', badge: '⬆️', generate: () => T.numList(pick(['lcm', 'lcm', 'lcm3'])) },
      { id: 'num7-venn', group: 'Drill · HCF and LCM', drill: true, name: 'Read a Venn diagram of prime factors', badge: '⭕', generate: () => T.numVenn(pick(['read-hcf', 'read-lcm', 'read-num'])) },
      { id: 'num7-venn2', group: 'Drill · HCF and LCM', drill: true, name: 'Trees, then Venn, then HCF or LCM', badge: '🎯', generate: () => T.numVenn(pick(['hcf', 'lcm'])) },
      { id: 'num7-idx', group: 'Drill · HCF and LCM', drill: true, name: 'HCF and LCM from index form', badge: '🔢', generate: () => T.numVenn(pick(['ihcf', 'ilcm'])) },
      { id: 'num7-word', group: 'Drill · real-world problems', drill: true, name: 'HCF or LCM? Buses, bags, tiles, packs', badge: '🗣️', generate: () => T.numWord() },
    ] },
    // Year 7 Topic 5 geometry (KS3), two tiles. Every question is cut into one-move steps:
    // which shape, which reason, equal or 180, then the number. See geometry7.js.
    { id: 'y7ang', year: 7, name: 'Angles & Parallel Lines', icon: '📐', blurb: 'Topic 5. Revision = the lesson in his book (notes, F/Z/C card, class worksheets). Homework = the Parallel Lines sheet, question by question.', levels: [
      { id: 'a7r-notation', group: 'Revision · the lesson', name: 'Parallel lines & notation (AB, ∠ABC, AB ∥ DC)', badge: '✏️', generate: () => T.lessonNotation() },
      { id: 'a7r-facts', group: 'Revision · the lesson', name: 'Straight line, point, vertically opposite', badge: '📏', generate: () => T.angFacts() },
      { id: 'a7r-corr', group: 'Revision · the lesson', name: 'Corresponding angles are equal (F)', badge: '🅵', generate: () => T.parOne('corresponding') },
      { id: 'a7r-alt', group: 'Revision · the lesson', name: 'Alternate angles are equal (Z)', badge: '🆉', generate: () => T.parOne('alternate') },
      { id: 'a7r-coint', group: 'Revision · the lesson', name: 'Co-interior angles add up to 180° (C)', badge: '🅲', generate: () => T.parOne('cointerior') },
      { id: 'a7r-spot', group: 'Revision · the lesson', name: 'Spot the pair: F, Z or C', badge: '👀', generate: () => T.parSpot() },
      { id: 'a7r-mixed', group: 'Revision · the lesson', name: 'Which rule? (class worksheet a–h)', badge: '🤔', generate: () => T.parOne() },
      { id: 'a7r-chain', group: 'Revision · the lesson', name: 'Two steps', badge: '🧗', generate: () => T.parChain() },
      { id: 'a7r-reflex', group: 'Revision · the lesson', name: 'A reflex angle first, then F, Z or C', badge: '🔄', generate: () => T.parReflex() },
      { id: 'a7r-tri', group: 'Revision · the lesson', name: 'Triangles in parallel lines (worksheet k, l)', badge: '🔻', generate: () => T.parTriangle(['between', 'cut', 'bow']) },
      { id: 'a7r-solo', group: 'Revision · the lesson', name: 'Exam Practice: no steps, just the answer', badge: '🔥', generate: () => T.angSolo() },
      ...[1, 2, 3, 4, 5, 6].map((k) => EXAM('a7', k, y7AngExam, 'Exams · 20 questions + 2 bonus, no steps')),
      { id: 'a7h-sheet1', group: 'Homework · Parallel Lines sheet', name: 'The real sheet: Q1–Q10', badge: '📝', generate: () => T.sheetB1() },
      { id: 'a7h-sheet2', group: 'Homework · Parallel Lines sheet', name: 'The real sheet: Q7–Q16', badge: '📝', generate: () => T.sheetB2gen() },
      { id: 'a7h-one', group: 'Homework · Parallel Lines sheet', name: 'Like Q1–Q3, Q5: one rule + reason', badge: '🎯', generate: () => T.parOne() },
      { id: 'a7h-two', group: 'Homework · Parallel Lines sheet', name: 'Like Q4, Q6: two steps', badge: '🧗', generate: () => T.parChain() },
      { id: 'a7h-letters', group: 'Homework · Parallel Lines sheet', name: 'Like Q7: which letter?', badge: '🔤', generate: () => T.parLetters() },
      { id: 'a7h-tri', group: 'Homework · Parallel Lines sheet', name: 'Like Q8, Q10–Q14: triangles', badge: '🔺', generate: () => T.parTriangle() },
      { id: 'a7h-conv', group: 'Homework · Parallel Lines sheet', name: 'Like Q9: parallel or not?', badge: '⚖️', generate: () => T.parConverse() },
      { id: 'a7h-alg', group: 'Homework · Parallel Lines sheet', name: 'Like Q16: algebra', badge: '🧮', generate: () => T.parAlgebra() },
    ] },
    { id: 'y7shape', year: 7, name: 'Quadrilaterals', icon: '🔷', blurb: 'Topic 5. Revision = the lesson in his book (the 7 shapes and their properties). Homework = the Quadrilaterals sheet, question by question. Then six exams of 20 + 2.', levels: [
      { id: 's7r-notes', group: 'Revision · the lesson', name: 'The 7 shapes from your notes', badge: '📒', generate: () => T.lessonQuad() },
      { id: 's7r-tree', group: 'Revision · the lesson', name: 'Name it, step by step', badge: '🌳', generate: () => T.shapeTree(true) },
      { id: 's7r-have', group: 'Revision · the lesson', name: 'Which shapes have this property?', badge: '✅', generate: () => T.shapeHave(true) },
      { id: 's7r-angles', group: 'Revision · the lesson', name: 'Angles in parallelograms, rhombuses, trapeziums, kites', badge: '🪁', generate: () => T.quadSpecial() },
      { id: 's7r-solo', group: 'Revision · the lesson', name: 'Exam Practice: no steps, just the answer', badge: '🔥', generate: () => T.shapeSolo() },
      ...[1, 2, 3, 4, 5, 6].map((k) => EXAM('s7', k, y7ShapeExam, 'Exams · 20 questions + 2 bonus, no steps')),
      { id: 's7h-sheet1', group: 'Homework · Quadrilaterals sheet', name: 'The real sheet: Q1–Q10', badge: '📝', generate: () => T.sheetA1() },
      { id: 's7h-sheet2', group: 'Homework · Quadrilaterals sheet', name: 'The real sheet: Q5–Q14', badge: '📝', generate: () => T.sheetA2() },
      { id: 's7h-name', group: 'Homework · Quadrilaterals sheet', name: 'Like Q1–Q6: name the shape', badge: '🏷️', generate: () => T.shapeTree(true) },
      { id: 's7h-sym', group: 'Homework · Quadrilaterals sheet', name: 'Like Q2, Q5, Q7, Q11: symmetry', badge: '🪞', generate: () => T.shapeSym(true) },
      { id: 's7h-tf', group: 'Homework · Quadrilaterals sheet', name: 'Like Q7, Q13: true, may be true, false', badge: '✔️', generate: () => T.shapeTF() },
      { id: 's7h-clue', group: 'Homework · Quadrilaterals sheet', name: 'Like Q8–Q10: which shape am I?', badge: '🕵️', generate: () => T.shapeClues() },
      { id: 's7h-asn', group: 'Homework · Quadrilaterals sheet', name: 'Like Q12: always, sometimes, never', badge: '🤔', generate: () => T.shapeASN(true) },
    ] },
    // COMPUTING, not maths: the Year 7 Computing Term 1 test, built from the school's
    // revision poster (see computing7.js). Seven sections, each LEARN → PRACTISE → REAL
    // LIFE, then the mixed test. `group` puts a section heading above each ladder.
    { id: 'y7mix', year: 7, name: 'Mixed papers: all seven topics', icon: '🏆', blurb: 'Like the real exam: fractions, algebra, estimation, sequences, angles and shapes, number and equations in one paper, in no announced order. Six papers of 20 + 2, fresh numbers every time.', levels: [
      ...[1, 2, 3, 4, 5, 6].map((k) => Object.assign(EXAM('mix7', k, y7MixExam, 'Mixed papers · 20 questions + 2 bonus, no steps'), { name: `Mixed paper ${k}` })),
    ] },
    { id: 'y7comp', year: 7, tag: 'Computing', name: 'Computing · Term 1 Test', icon: '💻', blurb: 'COMPUTING, not maths. Hardware, storage, units, data, spreadsheets, formulas and fair data — the whole revision poster.', levels: [
      { id: 'cs1-learn', group: '1 · Hardware and Software', name: 'Learn: hardware & software', badge: '📘', generate: () => T.csHwLearn() },
      { id: 'cs1-sort', group: '1 · Hardware and Software', name: 'Sort it: hardware, system, application', badge: '🗂️', generate: () => T.csHwSort() },
      { id: 'cs1-real', group: '1 · Hardware and Software', name: 'Real life: kit out the club office', badge: '⚽', generate: () => T.csHwReal() },
      { id: 'cs2-learn', group: '2 · Computer Storage', name: 'Learn: storage devices', badge: '📘', generate: () => T.csStLearn() },
      { id: 'cs2-compare', group: '2 · Computer Storage', name: 'HDD or SSD? Compare them', badge: '⚖️', generate: () => T.csStCompare() },
      { id: 'cs2-real', group: '2 · Computer Storage', name: 'Real life: choose and justify', badge: '⚽', generate: () => T.csStReal() },
      { id: 'cs3-learn', group: '3 · Storage Units', name: 'Learn: Byte to TB', badge: '📘', generate: () => T.csUnLearn() },
      { id: 'cs3-order', group: '3 · Storage Units', name: 'Order and compare units', badge: '🪜', generate: () => T.csUnOrder() },
      { id: 'cs3-real', group: '3 · Storage Units', name: 'Real life: will the goal clips fit?', badge: '⚽', generate: () => T.csUnReal() },
      { id: 'cs4-learn', group: '4 · Data and Information', name: 'Learn: data vs information', badge: '📘', generate: () => T.csDiLearn() },
      { id: 'cs4-sort', group: '4 · Data and Information', name: 'Data or information?', badge: '🗂️', generate: () => T.csDiSort() },
      { id: 'cs4-real', group: '4 · Data and Information', name: "Real life: the coach's notebook", badge: '⚽', generate: () => T.csDiReal() },
      { id: 'cs5-learn', group: '5 · Spreadsheets', name: 'Learn: cells, rows, columns', badge: '📘', generate: () => T.csShLearn() },
      { id: 'cs5-cells', group: '5 · Spreadsheets', name: 'Find the cell', badge: '🔎', generate: () => T.csShCells() },
      { id: 'cs5-real', group: '5 · Spreadsheets', name: "Real life: a striker's season sheet", badge: '⚽', generate: () => T.csShReal() },
      { id: 'cs6-learn', group: '6 · Spreadsheet Formulas', name: 'Learn: =SUM =AVERAGE =MAX =MIN', badge: '📘', generate: () => T.csFmLearn() },
      { id: 'cs6-pick', group: '6 · Spreadsheet Formulas', name: 'Pick the formula, spot the mistake', badge: '🕵️', generate: () => T.csFmPick() },
      { id: 'cs6-real', group: '6 · Spreadsheet Formulas', name: 'Real life: build it, work it out', badge: '⚽', generate: () => T.csFmReal() },
      { id: 'cs7-learn', group: '7 · Good Data Collection', name: 'Learn: collecting data fairly', badge: '📘', generate: () => T.csDcLearn() },
      { id: 'cs7-spot', group: '7 · Good Data Collection', name: 'What went wrong?', badge: '🕵️', generate: () => T.csDcFair() },
      { id: 'cs7-real', group: '7 · Good Data Collection', name: 'Real life: check the results table', badge: '⚽', generate: () => T.csDcReal() },
      { id: 'cs-test', group: 'The test', name: 'Test 1 practice (mixed, no glossary)', badge: '🏆', generate: () => T.csTest() },
    ] },
  ];
  function subjectById(id) { return SUBJECTS.find((s) => s.id === id) || SUBJECTS[0]; }
  function levelOf(subjectId, levelId) {
    const s = subjectById(subjectId);
    return s.levels.find((l) => l.id === levelId) || s.levels[0];
  }

  // Unified match builder: works for every subject, dedupes within the match.
  function buildMatchFor(subjectId, levelId, n) {
    // Problem Solving is a graded LESSON: 10 problems ramping easy → hard, in order.
    // Its "no steps" level is the exception — that one is not a ramp, so it must go
    // through the normal path or buildSolveLesson would quietly serve a guided lesson
    // under an unguided name.
    if (subjectId === 'solve' && !/-solo$/.test(levelId)) return T.buildSolveLesson(levelId, n || 10);
    const lvl = levelOf(subjectId, levelId);
    if (lvl.build) return lvl.build(n);          // an exam: a fixed paper, in its own order
    const out = [], seen = new Set(), count = n || lvl.len || 10;
    for (let i = 0; i < count; i++) {
      let p, tries = 0;
      do { p = lvl.generate(); tries++; } while (p && seen.has(p.sig || p.given) && tries < 60);
      if (!p) continue;                       // a generator that came back empty
      seen.add(p.sig || p.given);
      out.push(p);
    }
    return out;
  }

  // Build the problems for "Today's Match" (default 10). Sprinkle a whole-answer
  // story on lower rounds (only when it stays whole).
  function buildMatch(roundId, n) {
    const round = roundById(id2(roundId));
    const out = [];
    const seen = new Set();          // no repeated equation within the same match
    const count = n || 10;
    for (let i = 0; i < count; i++) {
      let p, tries = 0;
      do {
        const useStory = (roundId === 'warmup' || roundId === 'group' || roundId === 'qf')
          && Math.random() < 0.25;
        p = useStory ? (Math.random() < 0.5 ? pick(STORY_BANK)() : randomStory()) : round.generate();
        tries++;
      } while (seen.has(p.given) && tries < 60);
      seen.add(p.given);
      out.push(p);
    }
    return out;
  }
  function id2(x) { return x; }

  const api = { ROUNDS, roundById, buildMatch, problemA, problemB, problemWarm, STORY_BANK, randomStory,
    SUBJECTS, subjectById, levelOf, buildMatchFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
