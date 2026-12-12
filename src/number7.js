/* number7.js — Year 7, Topic 6: Number. Factors, multiples, primes, HCF and LCM.

   The five learning intentions of the topic:
     LI1  factors, multiples and primes, and a number as a product of primes
     LI2  the divisibility rules for 2, 3, 4, 5, 6, 9 and 10
     LI3  prime factor trees, with the answer in index form
     LI4  Venn diagrams of prime factors for the HCF and the LCM
     LI5  real-world problems: which of the two does the story need?

   The class book's words are kept: a factor divides in exactly, a multiple is in the times
   table, a prime has exactly two factors (so 1 is not prime).

   The slips this is built against: calling 1 a prime, taking 51, 57 or 91 for primes,
   leaving a 4 or a 6 in a "product of primes", writing 2 × 3 for 2³, putting a shared prime
   in the Venn diagram twice, multiplying the two numbers for the LCM, and reaching for the
   HCF when the story repeats (buses, laps) or the LCM when it shares out (bags, tiles).

   The exam (numExamPaper) is 20 questions + 2 bonus, the format in unaided.js. */
(function (root) {
  const W = root.WAC || require('./topics.js');
  const pickStep = W._pickStep;
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = rand(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const T = () => root.WAC;
  const SUBJ = 'y7num';
  const NAMES = ['Aisha', 'Omar', 'Maya', 'Yusuf', 'Leila', 'Noah', 'Sara', 'Adam'];
  const f = (v) => String(v);

  // ------------------------------------------------------------ the arithmetic
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const factorsOf = (n) => { const r = []; for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d); return r; };
  const primesOf = (n) => { const r = []; let m = n; for (let d = 2; m > 1; d++) while (m % d === 0) { r.push(d); m /= d; } return r; };
  const SUP = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const tally = (ps) => { const t = new Map(); for (const p of ps) t.set(p, (t.get(p) || 0) + 1); return [...t.entries()].sort((a, b) => a[0] - b[0]); };
  const indexOf = (ps) => tally(ps).map(([p, e]) => (e > 1 ? p + SUP[e] : String(p))).join(' × ');
  const indexForm = (n) => indexOf(primesOf(n));
  const plainForm = (n) => primesOf(n).join(' × ');
  const prod = (a) => a.reduce((x, y) => x * y, 1);
  const list = (a) => a.join(', ');
  const digitsOf = (n) => String(n).split('').map(Number);
  const digitSum = (n) => digitsOf(n).reduce((a, b) => a + b, 0);
  // the primes two numbers share (with repeats), and what each has left over
  function split(a, b) {
    const A = primesOf(a), B = primesOf(b), mid = [];
    for (const p of A.slice()) { const j = B.indexOf(p); if (j >= 0) { mid.push(p); B.splice(j, 1); A.splice(A.indexOf(p), 1); } }
    return { left: A, mid, right: B };
  }

  // ------------------------------------------------------------ steps
  function nStep(o) {
    const a = o.answer, pool = [f(a)];
    for (const w of [...(o.wrongs || []), a + 1, a - 1, a + 2, a + 10, a * 2]) { if (pool.length >= 4) break; if (Number.isInteger(w) && w >= 0 && !pool.includes(f(w))) pool.push(f(w)); }
    return pickStep({ key: o.key, prompt: o.prompt, hint: o.hint || `${o.expr} = ${f(a)}.`, why: o.why, resultText: o.resultText, expected: [f(a)], pool,
      diagnose: () => (o.expr ? { correct: false, id: 'num-wrong', ctx: { answer: f(a), expr: o.expr } } : { correct: false, id: 'g7-say', ctx: { msg: `Not that one. ${o.hint || ''}` } }) });
  }
  function sStep(o) {
    const pool = [o.answer];
    for (const w of o.wrongs) { if (pool.length >= 4) break; if (w && !pool.includes(w)) pool.push(w); }
    return pickStep({ key: o.key, prompt: o.prompt, hint: o.hint || `${o.answer}.`, why: o.why, resultText: o.resultText || o.answer, expected: [o.answer], pool,
      diagnose: () => ({ correct: false, id: 'algebra-notation', ctx: { answer: o.answer, why: o.hint || '' } }) });
  }
  const finish = (sig, given, answer, steps, lines, extra) => {
    const last = steps[steps.length - 1];
    last.isAnswer = true;
    last.longWay = lines.join('\n');
    return Object.assign({ subject: SUBJ, sig, given, answer: String(answer), steps }, extra || {});
  };

  // ------------------------------------------------------------ drawings
  const INK = '#12324a';
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>`;
  const tx = (x, y, s, size) => `<text x="${x}" y="${y}" font-size="${size || 15}" fill="${INK}" font-weight="700" text-anchor="middle">${s}</text>`;
  // A factor tree, always splitting off the smallest prime. show: 'blank' (only the top
  // number is filled in), 'leaves' (only the circled primes), 'full'.
  function treeSVG(n, show) {
    const ps = primesOf(n), k = ps.length, DX = 34, DY = 46, x0 = 52, y0 = 28;
    let body = '', x = x0, y = y0, m = n;
    const node = (cx, cy, v, prime, hide) => (prime ? `<circle cx="${cx}" cy="${cy}" r="15" fill="#fff7d6" stroke="${INK}" stroke-width="2"/>` : '') + tx(cx, cy + 5, hide ? '?' : v);
    body += node(x, y, n, false, show === 'leaves');
    for (let i = 0; i < k - 1; i++) {
      const p = ps[i], rest = m / p, last = i === k - 2;
      body += `<line x1="${x - 6}" y1="${y + 10}" x2="${x - DX + 6}" y2="${y + DY - 16}" stroke="${INK}" stroke-width="2"/><line x1="${x + 6}" y1="${y + 10}" x2="${x + DX - 6}" y2="${y + DY - 16}" stroke="${INK}" stroke-width="2"/>`;
      body += node(x - DX, y + DY, p, true, show === 'blank');
      body += node(x + DX, y + DY, rest, last, last ? show === 'blank' : show !== 'full');
      x += DX; y += DY; m = rest;
    }
    return svg(x0 + DX * (k - 1) + 60, y0 + DY * (k - 1) + 30, body, 'A factor tree');
  }
  // Two overlapping circles. Each region is a list of primes; null leaves it empty.
  function vennSVG(la, lb, left, mid, right) {
    // each prime is its own piece of text, set well apart: side by side, 2 and 3 must not read as 23
    const rows = (cx, a) => { if (!a) return ''; const n = Math.ceil(a.length / 2), top = 114 - (n - 1) * 13; return a.map((v, i) => { const pair = a.length - (i - i % 2) >= 2; return tx(cx + (pair ? (i % 2 ? 15 : -15) : 0), top + Math.floor(i / 2) * 26, v, 17); }).join(''); };
    return svg(340, 200, `<circle cx="128" cy="108" r="78" fill="#dbeeff" fill-opacity="0.6" stroke="${INK}" stroke-width="2.5"/><circle cx="212" cy="108" r="78" fill="#ffe9c7" fill-opacity="0.6" stroke="${INK}" stroke-width="2.5"/>${tx(96, 22, la)}${tx(244, 22, lb)}${rows(88, left)}${rows(170, mid)}${rows(252, right)}`, 'A Venn diagram of prime factors');
  }

  // ============================================================ LI1: factors, multiples, primes
  const FACTOR_N = [12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 64, 72, 80, 84, 90, 96, 100];
  const FACTORS = ['is', 'list', 'pairs', 'common', 'rows'];
  function numFactors(kind) {
    const kd = kind || pick(FACTORS), n = pick(FACTOR_N), F = factorsOf(n);
    const bad = [3, 4, 5, 6, 7, 8, 9].find((d) => n % d !== 0), pairs = F.filter((d) => d * d <= n).map((d) => `${d} × ${n / d}`), MEAN = 'It divides into the number exactly, with no remainder';
    const meaning = sStep({ key: 'mean', prompt: `What makes a number a FACTOR of ${n}?`, answer: MEAN, wrongs: [`It is in the ${n} times table`, `It is bigger than ${n}`, 'It has exactly two factors'],
      hint: `Factors are the numbers that go INTO ${n}.`, why: `Factors are small and there are only a few of them. Multiples are the times table, and they go on for ever. Mixing the two up is the commonest slip in this topic.`, resultText: `factor: divides exactly` });
    if (kd === 'is') {
      const yes = pick(F.filter((d) => d > 2 && d < n)), no = shuffle([...Array(n).keys()].filter((d) => d > 2 && d < n && n % d !== 0 && Math.abs(d - yes) < 12)).slice(0, 3);
      if (no.length < 3) return numFactors(kd);
      const c = shuffle([yes, ...no]).sort((a, b) => a - b);
      return finish(`fa:is:${n}:${c}`, `Which one of these is a factor of ${n}?   ${list(c)}`, yes, [meaning,
        nStep({ key: 'ans', prompt: `Try each one. Which of ${list(c)} divides into ${n} exactly?`, answer: yes, wrongs: no, hint: `${n} ÷ ${yes} = ${n / yes}, with nothing left over.`, why: `${yes} × ${n / yes} = ${n}, so ${yes} and ${n / yes} are a factor pair. The others leave a remainder.`, resultText: `${yes} × ${n / yes} = ${n}` }),
      ], [`${n} ÷ ${yes} = ${n / yes} exactly`, `${yes} is a factor of ${n}`]);
    }
    const pairStep = sStep({ key: 'pairs', prompt: `Factors come in pairs that multiply to ${n}. Work up from 1. Which list shows EVERY pair?`, answer: list(pairs),
      wrongs: [list(pairs.slice(0, -1)), list(pairs.slice(1)), list([...pairs.slice(0, -1), `${bad} × ${Math.round(n / bad)}`])].filter((w) => w.length),
      hint: `Try 1, 2, 3, 4… in turn and stop when the pairs start to repeat.`, why: `Working up in order means nothing is skipped. Stop when the two numbers in a pair meet or cross over.`, resultText: list(pairs) });
    if (kd === 'pairs') {
      const sq = Number.isInteger(Math.sqrt(n));
      return finish(`fa:pairs:${n}`, `How many factors does ${n} have?`, F.length, [pairStep,
        nStep({ key: 'ans', prompt: `Count every number in those pairs once. How many factors does ${n} have?`, answer: F.length, wrongs: [pairs.length, pairs.length * 2, F.length - 2], hint: `The factors are ${list(F)}.`,
          why: sq ? `${Math.sqrt(n)} × ${Math.sqrt(n)} uses the same number twice, so it gives only ONE factor. That is why a square number has an odd number of factors.` : `Each pair gives two factors: ${pairs.length} pairs, ${F.length} factors.`, resultText: `${F.length} factors` }),
      ], [list(pairs), `Factors: ${list(F)}`, `${F.length} factors`]);
    }
    if (kd === 'list') {
      const mid = F[Math.floor(F.length / 2)], extra = [...Array(n).keys()].find((d) => d > 2 && n % d !== 0);
      return finish(`fa:list:${n}`, `Write down all the factors of ${n}.`, list(F), [pairStep,
        sStep({ key: 'ans', prompt: `Now write the numbers from those pairs in order. Which is the full list of factors of ${n}?`, answer: list(F), wrongs: [list(F.slice(1, -1)), list(F.filter((d) => d !== mid)), list([...F, extra].sort((a, b) => a - b))],
          hint: `Start at 1 and end at ${n}.`, why: `1 and the number itself are always factors. They are the pair most often left off.`, resultText: `Factors of ${n}: ${list(F)}` }),
      ], [list(pairs), `Factors of ${n}: ${list(F)}`], { anyOrder: true });
    }
    if (kd === 'rows') {
      const [thing, unit] = pick([['chairs', 'row'], ['plants', 'row'], ['tiles', 'row'], ['desks', 'row']]), mid = F[Math.floor(F.length / 2)], extra = [...Array(n).keys()].find((d) => d > 2 && n % d !== 0);
      return finish(`fa:rows:${n}`, `${n} ${thing} are set out in equal rows, with none left over. Write down every possible number of ${thing} in a ${unit}.`, list(F), [
        sStep({ key: 'which', prompt: `Equal rows, none left over. What must be true of the number in each ${unit}?`, answer: `It is a factor of ${n}`, wrongs: [`It is a multiple of ${n}`, `It is a prime number`, `It is an even number`], hint: `The rows share out ${n} exactly.`, why: `“Equal groups with none left over” always means factors. A row of 1 and a row of ${n} both count: the question says every possible number.`, resultText: `factors of ${n}` }),
        pairStep,
        sStep({ key: 'ans', prompt: `Write the numbers from those pairs in order. Which list gives every possible number of ${thing} in a ${unit}?`, answer: list(F), wrongs: [list(F.slice(1, -1)), list(F.filter((d) => d !== mid)), list([...F, extra].sort((a, b) => a - b))],
          hint: `Start at 1 and end at ${n}.`, why: `One long row of ${n} and ${n} rows of 1 are both equal rows, so 1 and ${n} belong in the list.`, resultText: `${list(F)}` }),
      ], [`Equal rows: the number in a ${unit} is a factor of ${n}`, list(pairs), `${list(F)}`], { anyOrder: true });
    }
    // common factors of two numbers
    let a, b, g; do { g = pick([4, 6, 8, 9, 10, 12]); const [m, k] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [1, 2], [1, 3]]); a = g * m; b = g * k; } while (b > 60);
    const Fa = factorsOf(a), Fb = factorsOf(b), C = factorsOf(g);
    return finish(`fa:common:${a},${b}`, `Find all the common factors of ${a} and ${b}.`, list(C), [
      sStep({ key: 'fa', prompt: `Which list shows all the factors of ${a}?`, answer: list(Fa), wrongs: [list(Fa.slice(1, -1)), list(Fa.slice(0, -1)), list([a, 2 * a, 3 * a, 4 * a])], hint: `Work in pairs: ${Fa.filter((d) => d * d <= a).map((d) => `${d} × ${a / d}`).join(', ')}.`, why: `The last option is the start of the ${a} times table. Those are multiples, not factors.`, resultText: `${a}: ${list(Fa)}` }),
      sStep({ key: 'fb', prompt: `Which list shows all the factors of ${b}?`, answer: list(Fb), wrongs: [list(Fb.slice(1, -1)), list(Fb.slice(0, -1)), list([b, 2 * b, 3 * b, 4 * b])], hint: `Work in pairs: ${Fb.filter((d) => d * d <= b).map((d) => `${d} × ${b / d}`).join(', ')}.`, why: `Factor pairs, in order, so none is missed.`, resultText: `${b}: ${list(Fb)}` }),
      sStep({ key: 'ans', prompt: `${a}: ${list(Fa)}\n${b}: ${list(Fb)}\nWhich numbers are in BOTH lists?`, answer: list(C), wrongs: [String(g), list(C.slice(1)), list(Fa)], hint: `Go along the first list and tick each number that is also in the second.`, why: `“Common” means shared. 1 is a factor of everything, so it is always a common factor. The biggest one, ${g}, is the HCF.`, resultText: `Common factors: ${list(C)}` }),
    ], [`${a}: ${list(Fa)}`, `${b}: ${list(Fb)}`, `Common factors: ${list(C)}`], { anyOrder: true });
  }

  const MULTIPLES = ['list', 'nth', 'range', 'common', 'between', 'shared'];
  const ORD = (k) => `${k}th`;
  function numMultiples(kind) {
    const kd = kind || pick(MULTIPLES), n = rand(6, 14);
    const meaning = sStep({ key: 'mean', prompt: `What are the MULTIPLES of ${n}?`, answer: `The ${n} times table: ${n}, ${2 * n}, ${3 * n}, …`, wrongs: [`The numbers that divide into ${n}: ${list(factorsOf(n))}`, `${n}, ${n + 1}, ${n + 2}, …`, `Only ${n} itself`],
      hint: `Multiples are what you get when you MULTIPLY ${n} by 1, 2, 3 and so on.`, why: `Multiples go on for ever and the first one is the number itself. Factors are the other thing: the numbers that divide into ${n}.`, resultText: `${n}, ${2 * n}, ${3 * n}, …` });
    if (kd === 'list') {
      const M = [1, 2, 3, 4, 5].map((k) => k * n);
      return finish(`mu:list:${n}`, `Write down the first five multiples of ${n}.`, list(M), [meaning,
        sStep({ key: 'ans', prompt: `Which list is the first five multiples of ${n}?`, answer: list(M), wrongs: [list([2, 3, 4, 5, 6].map((k) => k * n)), list([0, 1, 2, 3, 4].map((k) => k * n)), list([n, n + n, 3 * n + 1, 4 * n + 1, 5 * n + 1])], hint: `Start with ${n} itself and keep adding ${n}.`, why: `The first multiple is ${n} × 1 = ${n}. Starting at ${2 * n} drops it.`, resultText: list(M) }),
      ], [`${n} × 1, × 2, × 3, × 4, × 5`, list(M)]);
    }
    if (kd === 'nth') {
      const k = rand(6, 12);
      return finish(`mu:nth:${n},${k}`, `What is the ${ORD(k)} multiple of ${n}?`, n * k, [meaning,
        nStep({ key: 'ans', prompt: `The ${ORD(k)} multiple is ${n} × ${k}. What is it?`, answer: n * k, wrongs: [n + k, n * (k - 1), n * (k + 1)], expr: `${n} × ${k}`, why: `The 1st multiple is ${n} × 1, the 2nd is ${n} × 2, so the ${ORD(k)} is ${n} × ${k}.`, resultText: `${n} × ${k} = ${n * k}` }),
      ], [`${ORD(k)} multiple = ${n} × ${k}`, `= ${n * k}`]);
    }
    if (kd === 'range') {
      const m = n * rand(5, 12), lo = m - rand(1, n - 1), hi = m + rand(1, n - 1);
      return finish(`mu:range:${n},${lo},${hi}`, `Write down the multiple of ${n} that is between ${lo} and ${hi}.`, m, [
        nStep({ key: 'below', prompt: `Count up in ${n}s. What is the last multiple of ${n} BEFORE ${lo}?`, answer: m - n, wrongs: [m, lo - n, m - 2 * n], hint: `${n} × ${m / n - 1} = ${m - n}.`, why: `${m - n} is too small to be the answer, but it shows where the times table has got to.`, resultText: `${n} × ${m / n - 1} = ${m - n}` }),
        nStep({ key: 'ans', prompt: `Add ${n} once more:   ${m - n} + ${n} = ?`, answer: m, wrongs: [m + n, lo + n, hi - n], expr: `${m - n} + ${n}`, why: `${m} = ${n} × ${m / n}, and it sits between ${lo} and ${hi}. The next one, ${m + n}, is too big.`, resultText: `${m}` }),
      ], [`${n} × ${m / n - 1} = ${m - n} (too small)`, `${n} × ${m / n} = ${m}`]);
    }
    if (kd === 'between') {
      const c = rand(3, 4), k = rand(3, 9), lo = n * k - rand(1, n - 1), hi = n * (k + c - 1) + rand(1, n - 1), M = [...Array(c).keys()].map((i) => n * (k + i));
      return finish(`mu:between:${n},${lo},${hi}`, `Write down all the multiples of ${n} between ${lo} and ${hi}.`, list(M), [
        nStep({ key: 'first', prompt: `Count up in ${n}s. What is the first multiple of ${n} that is bigger than ${lo}?`, answer: M[0], wrongs: [M[0] - n, lo + n, M[1]], hint: `${n} × ${k - 1} = ${n * (k - 1)} is too small. ${n} × ${k} = ${M[0]}.`, why: `${M[0] - n} is below ${lo}, so the list starts at ${M[0]}.`, resultText: `starts at ${M[0]}` }),
        sStep({ key: 'ans', prompt: `Keep adding ${n} until you pass ${hi}. Which list has every multiple of ${n} between ${lo} and ${hi}?`, answer: list(M), wrongs: [list(M.slice(0, -1)), list([M[0] - n, ...M]), list([...M, M[c - 1] + n])], hint: `The next one after ${M[c - 1]} is ${M[c - 1] + n}, which is past ${hi}.`, why: `“All” means the list is only right when none is missing and none is outside the range. Check both ends.`, resultText: list(M) }),
      ], [`${n} × ${k} = ${M[0]} is the first one above ${lo}`, `Keep adding ${n}: ${list(M)}`, `${M[c - 1] + n} is past ${hi}`], { anyOrder: true });
    }
    if (kd === 'shared') {
      const [a, b] = pick([[4, 6], [6, 8], [6, 9], [4, 10], [3, 4], [3, 5], [4, 5], [2, 7], [6, 10], [8, 12], [9, 12], [10, 15], [3, 8], [5, 6]]), L = lcm(a, b), c = rand(2, Math.min(4, Math.floor(99 / L))), lim = Math.min(100, L * c + rand(1, L - 1)), M = [...Array(c).keys()].map((i) => L * (i + 1));
      const la = [...Array(L / a).keys()].map((i) => (i + 1) * a), lb = [...Array(L / b).keys()].map((i) => (i + 1) * b);
      return finish(`mu:shared:${a},${b},${lim}`, `Write down all the common multiples of ${a} and ${b} that are less than ${lim}.`, list(M), [
        nStep({ key: 'lcm', prompt: `${a}: ${list(la)}\n${b}: ${list(lb)}\nWhat is the first number in both times tables?`, answer: L, wrongs: [a * b, a + b, gcd(a, b), L + a].filter((v) => v !== L), hint: `Both lists end at ${L}.`, why: `${L} = ${a} × ${L / a} = ${b} × ${L / b}. It is the lowest common multiple, and every other common multiple is built from it.`, resultText: `first one: ${L}` }),
        sStep({ key: 'ans', prompt: `Every common multiple of ${a} and ${b} is a multiple of ${L}. Which list has all of them below ${lim}?`, answer: list(M), wrongs: [list(M.slice(1)), list([...M, L * (c + 1)]), list(M.slice(0, -1)), String(L)].filter((w) => w.length), hint: `Count up in ${L}s and stop before ${lim}.`, why: `Once the first common multiple is found there is no need to search again: ${L}, then ${2 * L}, and so on. ${L * (c + 1)} is too big.`, resultText: list(M) }),
      ], [`First common multiple: ${L}`, `Count up in ${L}s: ${list(M)}`, `${L * (c + 1)} is not less than ${lim}`], { anyOrder: true });
    }
    const [a, b] = pick([[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [4, 10], [6, 10], [3, 4], [3, 5], [4, 5], [2, 7]]), L = lcm(a, b), yes = L * rand(1, 3);
    const onlyA = a * [...Array(12).keys()].map((i) => i + 2).find((i) => (a * i) % b !== 0 && a * i !== yes), onlyB = b * [...Array(12).keys()].map((i) => i + 2).find((i) => (b * i) % a !== 0 && b * i !== yes);
    let none = yes + 1; while (none % a === 0 || none % b === 0 || none === onlyA || none === onlyB) none++;
    const c = [yes, onlyA, onlyB, none].sort((x, y) => x - y);
    if (new Set(c).size < 4) return numMultiples(kd);
    return finish(`mu:common:${a},${b}:${c}`, `Which one of these is a common multiple of ${a} and ${b}?   ${list(c)}`, yes, [
      sStep({ key: 'mean', prompt: `What is a COMMON multiple of ${a} and ${b}?`, answer: `A number in the ${a} times table AND the ${b} times table`, wrongs: [`A number that divides into both ${a} and ${b}`, `${a} + ${b}`, `Any number bigger than both`], hint: `Common means shared by both.`, why: `It has to be in both times tables at once. Being in one is not enough.`, resultText: `in both times tables` }),
      nStep({ key: 'ans', prompt: `Which of ${list(c)} is in the ${a} times table AND the ${b} times table?`, answer: yes, wrongs: [onlyA, onlyB, none], hint: `${yes} = ${a} × ${yes / a} and ${yes} = ${b} × ${yes / b}.`, why: `${onlyA} is a multiple of ${a} but not of ${b}. ${onlyB} is a multiple of ${b} but not of ${a}.`, resultText: `${yes}` }),
    ], [`${yes} = ${a} × ${yes / a}`, `${yes} = ${b} × ${yes / b}`, `${yes} is a common multiple`]);
  }

  const LOOKS_PRIME = [9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99];
  const PRIMES_100 = [...Array(100).keys()].filter(isPrime);
  const PRIME_MEAN = 'Exactly two factors: 1 and itself';
  const PRIMES = ['which', 'not', 'count', 'why', 'one'];
  const smallestFactor = (n) => primesOf(n)[0];
  function numPrime(kind) {
    const kd = kind || pick(PRIMES);
    const meaning = sStep({ key: 'mean', prompt: 'How many factors does a PRIME number have?', answer: PRIME_MEAN, wrongs: ['Only one factor: itself', 'No factors at all', 'An odd number of factors'],
      hint: 'A prime can only be made as 1 × itself.', why: 'Two factors, no more and no fewer. That is why 1 is NOT prime (it has only one factor) and why 2 is the only even prime.', resultText: 'prime: exactly two factors' });
    const split2 = (n) => (n === 1 ? '1 has only one factor' : `${n} = ${smallestFactor(n)} × ${n / smallestFactor(n)}`);
    if (kd === 'which') {
      const yes = pick(PRIMES_100.filter((p) => p > 10)), no = shuffle(LOOKS_PRIME.filter((v) => Math.abs(v - yes) < 45)).slice(0, 3), c = [yes, ...no].sort((a, b) => a - b);
      return finish(`pr:which:${c}`, `Which one of these numbers is prime?   ${list(c)}`, yes, [meaning,
        nStep({ key: 'ans', prompt: `Check each of ${list(c)}: is it in the 3, 5 or 7 times table? Which one has NO factors except 1 and itself?`, answer: yes, wrongs: no, hint: `${no.map(split2).join(', ')}.`, why: `Odd numbers are not automatically prime. Check 3 (do the digits add to a multiple of 3?) and then 7.`, resultText: `${yes} is prime` }),
      ], [...no.map(split2), `${yes} is prime`]);
    }
    if (kd === 'not') {
      const no = Math.random() < 0.2 ? 1 : pick(LOOKS_PRIME.filter((v) => v > 20)), yes = shuffle(PRIMES_100.filter((p) => p > 2 && Math.abs(p - no) < 40)).slice(0, 3), c = [no, ...yes].sort((a, b) => a - b);
      return finish(`pr:not:${c}`, `Which one of these numbers is NOT prime?   ${list(c)}`, no, [meaning,
        nStep({ key: 'ans', prompt: `Three of ${list(c)} are prime. Which one is NOT?`, answer: no, wrongs: yes, hint: `${split2(no)}.`, why: no === 1 ? '1 has only one factor, itself. A prime needs exactly two, so 1 is not prime.' : `${split2(no)}, so it has more than two factors.`, resultText: `${no} is not prime` }),
      ], [split2(no), `${no} is not prime`]);
    }
    if (kd === 'count') {
      const lo = pick([10, 20, 30, 40, 50, 60, 70, 80]), hi = lo + pick([10, 10, 20]), P = PRIMES_100.filter((p) => p > lo && p < hi);
      const trap = lo === 10 ? 15 : LOOKS_PRIME.find((v) => v > lo && v < hi), odd = [...Array(hi).keys()].filter((v) => v > lo && v % 2 === 1 && v % 5 !== 0);
      return finish(`pr:count:${lo},${hi}`, `How many prime numbers are there between ${lo} and ${hi}?`, P.length, [
        sStep({ key: 'list', prompt: `Which list shows every prime number between ${lo} and ${hi}?`, answer: list(P), wrongs: [list([...P, trap].sort((a, b) => a - b)), list(P.slice(1)), list(odd)], hint: `Cross out the even numbers and the ones ending in 5, then test what is left with 3 and 7.`, why: `${trap} looks prime but ${split2(trap)}.`, resultText: `Primes: ${list(P)}` }),
        nStep({ key: 'ans', prompt: `Count them: ${list(P)}. How many?`, answer: P.length, wrongs: [P.length + 1, P.length - 1, odd.length], hint: `There are ${P.length}.`, why: `The question asks HOW MANY, so the answer is the count, not the list.`, resultText: `${P.length} primes` }),
      ], [`Primes between ${lo} and ${hi}: ${list(P)}`, `${P.length} primes`]);
    }
    if (kd === 'one') {
      const ANS = 'No. It has only one factor, and a prime needs exactly two';
      return finish('pr:one', 'Is 1 a prime number? Choose the answer with the right reason.', ANS, [meaning,
        sStep({ key: 'ans', prompt: 'List the factors of 1, then decide. Is 1 prime?', answer: ANS, wrongs: ['Yes. It can only be divided by 1 and itself', 'Yes. It is the first odd number', 'No. It is too small to have any factors'], hint: 'The only factor of 1 is 1.', why: '“1 and itself” are the same number for 1, so it has one factor, not two. The first prime is 2.', resultText: '1 is not prime' }),
      ], ['Factors of 1: just 1', '1 is not prime']);
    }
    const n = pick(LOOKS_PRIME.filter((v) => v > 20)), p = smallestFactor(n), ANS = `It has more than two factors: ${p} × ${n / p} = ${n}`;
    return finish(`pr:why:${n}`, `Explain why ${n} is not a prime number.`, ANS, [meaning,
      sStep({ key: 'ans', prompt: `Find a number, other than 1 and ${n}, that divides into ${n}. Which explanation is right?`, answer: ANS, wrongs: [`It has exactly two factors: 1 and ${n}`, `It has more than two factors: ${p} × ${n / p + 2} = ${n}`, `It is an odd number, and odd numbers are never prime`],
        hint: p === 3 ? `The digits of ${n} add to ${digitSum(n)}, a multiple of 3.` : `Try dividing ${n} by 7.`, why: `To show a number is NOT prime, one extra factor is enough. Give the multiplication that proves it.`, resultText: `${n} = ${p} × ${n / p}` }),
    ], [`${n} = ${p} × ${n / p}`, `so ${n} has factors other than 1 and ${n}`]);
  }

  // ============================================================ LI2: divisibility rules
  const RULE = {
    2: 'The last digit is even', 5: 'The last digit is 0 or 5', 10: 'The last digit is 0', 3: 'The digits add up to a multiple of 3', 9: 'The digits add up to a multiple of 9',
    4: 'The last two digits make a multiple of 4', 6: 'It is even AND its digits add up to a multiple of 3',
  };
  // near misses: numbers that fail the rule for d but tempt
  const TEMPT = {
    2: (n) => n % 2 === 1 && digitsOf(n).some((x) => x % 2 === 0), 5: (n) => n % 5 !== 0 && String(n).includes('5'), 10: (n) => n % 10 !== 0 && String(n).includes('0'),
    3: (n) => n % 3 !== 0 && [3, 6, 9].includes(n % 10), 9: (n) => n % 9 !== 0 && (n % 3 === 0 || n % 10 === 9), 4: (n) => n % 4 !== 0 && n % 2 === 0, 6: (n) => n % 6 !== 0 && (n % 2 === 0 || n % 3 === 0),
  };
  const shown = (d, n) => (d === 3 || d === 9 ? `${n}: ${digitsOf(n).join(' + ')} = ${digitSum(n)}` : d === 4 ? `${n}: last two digits ${String(n).slice(-2)}` : d === 6 ? `${n}: ${n % 2 ? 'odd' : 'even'}, digits add to ${digitSum(n)}` : `${n}: ends in ${n % 10}`);
  const DIVIS = ['d5', 'd3', 'd9', 'd4', 'd6', 'digit'];
  function numDivis(kind) {
    const kd = kind || pick(DIVIS);
    if (kd === 'digit') {
      let a, c; do { a = rand(1, 9); c = rand(0, 9); } while ((a + c) % 9 === 0);
      const s = a + c, m = 9 - (s % 9), shownN = `${a}□${c}`;
      return finish(`dv:digit:${a},${c}`, `The three-digit number ${shownN} is divisible by 9. Find the missing digit.`, m, [
        sStep({ key: 'rule', prompt: 'What is the test for dividing by 9?', answer: RULE[9], wrongs: [RULE[3], RULE[4], 'The last digit is 9'], hint: 'Add the digits.', why: 'For 9 (and for 3) the last digit tells you nothing. It is the digit TOTAL that matters.', resultText: RULE[9] }),
        nStep({ key: 'sum', prompt: `Add the two digits you can see:   ${a} + ${c} = ?`, answer: s, wrongs: [a * c, s + 1, s - 1], expr: `${a} + ${c}`, why: `The whole digit total has to land on a multiple of 9: 9, 18 or 27.`, resultText: `${a} + ${c} = ${s}` }),
        nStep({ key: 'ans', prompt: `The digits so far add to ${s}. What single digit takes the total up to the next multiple of 9?`, answer: m, wrongs: [s % 9, 9, (m + 3) % 10], hint: `${s} + ${m} = ${s + m}.`, why: `${s} + ${m} = ${s + m}, and ${s + m} = 9 × ${(s + m) / 9}. So the number is ${a}${m}${c}.`, resultText: `${a}${m}${c}` }),
      ], [`${a} + ${c} = ${s}`, `${s} + ${m} = ${s + m}, a multiple of 9`, `Missing digit: ${m}`]);
    }
    const d = kd === 'd5' ? pick([2, 5, 10]) : Number(kd.slice(1)), draw = (ok) => { for (let t = 0; t < 4000; t++) { const n = rand(102, 9987); if (ok(n)) return n; } return null; };
    const yes = draw((n) => n % d === 0 && (d !== 6 || true)), no = []; while (no.length < 3) { const n = draw(TEMPT[d]); if (n && !no.includes(n)) no.push(n); }
    const c = shuffle([yes, ...no]);
    const others = [2, 3, 4, 5, 6, 9, 10].filter((x) => x !== d && !(d === 9 && x === 3) && !(d === 3 && x === 9));
    return finish(`dv:${d}:${c}`, `Which one of these numbers is divisible by ${d}?   ${list(c)}`, yes, [
      sStep({ key: 'rule', prompt: `What is the test for dividing by ${d}?`, answer: RULE[d], wrongs: [d === 9 ? RULE[3] : d === 3 ? 'The last digit is 3, 6 or 9' : RULE[others[0]], RULE[others[1]], RULE[others[others.length - 1]]],
        hint: d === 6 ? '6 = 2 × 3, so it must pass BOTH tests.' : `${RULE[d]}.`, why: d === 3 || d === 9 ? `For ${d} the last digit tells you nothing: 13, 23 and 43 all end in 3 and none divides by 3. Add the digits instead.` : d === 4 ? 'Hundreds always divide by 4 (100 = 4 × 25), so only the last two digits matter.' : d === 6 ? 'A number divides by 6 only if it divides by 2 and by 3. One test passed is not enough.' : 'For 2, 5 and 10 the last digit is all you need.', resultText: RULE[d] }),
      nStep({ key: 'ans', prompt: `Run the test on each number: ${list(c)}. Which one passes?`, answer: yes, wrongs: no, hint: `${[yes, ...no].map((n) => shown(d, n)).join('\n')}`, why: `${shown(d, yes)}. That passes, so ${yes} ÷ ${d} = ${yes / d} exactly.`, resultText: `${yes} ÷ ${d} = ${yes / d}` }),
    ], [...c.map((n) => `${shown(d, n)} ${n === yes ? '✓' : '✗'}`), `${yes} is divisible by ${d}`]);
  }

  // ============================================================ LI3: prime factor trees
  const TREE_N = {
    small: [12, 18, 20, 28, 30, 42, 44, 45, 50, 52, 63, 66, 70, 75, 78, 92, 98, 99, 105, 110],
    index: [24, 36, 40, 48, 54, 56, 60, 72, 80, 84, 90, 100, 108, 120, 126, 132, 140, 150],
    big: [144, 168, 180, 196, 200, 210, 216, 225, 252, 270, 300, 324, 360, 396, 400, 420, 450, 500, 540, 600, 630, 700, 900, 1000],
    square: [12, 18, 20, 28, 45, 48, 50, 54, 63, 72, 75, 80, 98, 108, 150, 162, 180, 200, 252, 300],
  };
  const TREES = ['small', 'index', 'big', 'read', 'value', 'square'];
  const wrongForms = (n) => {
    const ps = primesOf(n), t = tally(ps), out = [];
    const rep = t.find(([, e]) => e > 1);
    if (rep) { const i = ps.indexOf(rep[0]), q = ps.slice(); q.splice(i, 2, rep[0] * rep[0]); out.push(q.sort((a, b) => a - b).join(' × ')); }   // a 4 or a 9 left in
    else { const q = ps.slice(); q.splice(0, 2, ps[0] * ps[1]); out.push(q.sort((a, b) => a - b).join(' × ')); }                                    // a 6 left in
    if (t.length > 1 && t[0][1] !== t[1][1]) out.push(t.map(([p], i) => { const e = t[i === 0 ? 1 : i === 1 ? 0 : i][1]; return e > 1 ? p + SUP[e] : String(p); }).join(' × '));   // powers on the wrong primes
    if (rep) out.push(t.map(([p, e]) => (e > 1 ? `${p} × ${e}` : String(p))).join(' × '));                                                           // 2³ written as 2 × 3
    out.push('1 × ' + indexOf(ps));
    out.push(ps.join(' + '));
    return out;
  };
  function numTree(kind) {
    const kd = kind || pick(TREES);
    if (kd === 'value' || kd === 'read') {
      const n = pick([...TREE_N.index, ...TREE_N.big].filter((v) => v <= 600 && (kd === 'read' ? primesOf(v).length <= 5 : tally(primesOf(v)).some(([, e]) => e > 1)))), ps = primesOf(n), t = tally(ps), form = indexForm(n);
      const slip = prod(t.map(([p, e]) => (e > 1 ? p * e : p)));
      if (kd === 'read') {
        return finish(`tr:read:${n}`, `The factor tree for a number is shown, with only the circled primes filled in. What is the number at the top?`, n, [
          sStep({ key: 'how', prompt: 'How do you get back to the top number from the circled primes?', answer: 'Multiply all the circled primes together', wrongs: ['Add all the circled primes together', 'Multiply the two biggest primes', 'Take the largest prime'], hint: 'A tree splits by dividing, so it is rebuilt by multiplying.', why: 'Every split in the tree is a multiplication read backwards. Multiply every circled prime and you climb back to the top.', resultText: ps.join(' × ') }),
          nStep({ key: 'ans', prompt: `${ps.join(' × ')} = ?`, answer: n, wrongs: [ps.reduce((a, b) => a + b, 0), prod(t.map(([p]) => p)), n / ps[0]], expr: ps.join(' × '), why: `Multiply two at a time, from the bottom of the tree upwards.`, resultText: `${n}` }),
        ], [`${ps.join(' × ')}`, `= ${n}`], { diagram: treeSVG(n, 'leaves') });
      }
      const pw = t.filter(([, e]) => e > 1);
      return finish(`tr:value:${n}`, `A number written as a product of its prime factors is ${form}. What is the number?`, n, [
        ...pw.map(([p, e], i) => nStep({ key: `pw${i}`, prompt: `${p}${SUP[e]} means ${Array(e).fill(p).join(' × ')}. What is ${p}${SUP[e]}?`, answer: p ** e, wrongs: [p * e, p + e, p ** (e - 1)], expr: Array(e).fill(p).join(' × '), why: `The small raised number counts how many ${p}s are multiplied together. It is not ${p} × ${e}.`, resultText: `${p}${SUP[e]} = ${p ** e}` })),
        nStep({ key: 'ans', prompt: `Now multiply the parts:   ${t.map(([p, e]) => p ** e).join(' × ')} = ?`, answer: n, wrongs: [slip, t.reduce((a, [p, e]) => a + p ** e, 0), n * ps[0]], expr: t.map(([p, e]) => p ** e).join(' × '), why: `${form} = ${plainForm(n)} = ${n}.`, resultText: `${n}` }),
      ], [`${form} = ${t.map(([p, e]) => p ** e).join(' × ')}`, `= ${n}`]);
    }
    if (kd === 'square') {
      const n = pick(TREE_N.square), t = tally(primesOf(n)), form = indexForm(n), odd = t.filter(([, e]) => e % 2).map(([p]) => p), k = prod(odd), all = t.map(([p]) => p);
      const say = (a) => a.join(' and '), others = [all.filter((p) => !odd.includes(p)), all, [all[all.length - 1]], [all[0]]].filter((a) => a.length).map(say);
      return finish(`tr:square:${n}`, `${n} = ${form}. What is the smallest whole number you can multiply ${n} by to make a square number?`, k, [
        sStep({ key: 'rule', prompt: 'A square number is something × itself. What must be true of its prime factors?', answer: 'Every prime has an even power, so the primes pair up', wrongs: ['Every prime has an odd power', 'It has exactly two prime factors', 'All its prime factors are the same'], hint: '36 = 2² × 3² = (2 × 3) × (2 × 3).', why: 'If every prime comes in pairs, the factors split into two identical groups, and that is a number times itself.', resultText: 'every power even' }),
        sStep({ key: 'odd', prompt: `${n} = ${form}. Which prime${odd.length > 1 ? 's have' : ' has'} an ODD power? (No power written means a power of 1.)`, answer: say(odd), wrongs: others, hint: t.map(([p, e]) => `${p}: power ${e}`).join(', ') + '.', why: `A prime with an odd power is missing a partner. One more of it makes the pair.`, resultText: `odd power: ${say(odd)}` }),
        nStep({ key: 'ans', prompt: `Give ${odd.length > 1 ? 'each of those primes' : 'that prime'} one more partner. What do you multiply ${n} by?`, answer: k, wrongs: [n, prod(all), 2, odd[0] * odd[0]], hint: odd.length > 1 ? `${odd.join(' × ')} = ${k}.` : `One more ${k}.`, why: `${n} × ${k} = ${n * k} = ${Math.sqrt(n * k)}². Every power is now even.`, resultText: `${n} × ${k} = ${n * k} = ${Math.sqrt(n * k)}²` }),
      ], [`${n} = ${form}`, `Odd power: ${say(odd)}`, `${n} × ${k} = ${n * k} = ${Math.sqrt(n * k)}²`]);
    }
    const n = pick(TREE_N[kd]), ps = primesOf(n), form = indexForm(n), steps = [], lines = [];
    const notP = [2, 3, 5, 7].find((p) => n % p !== 0 && p !== ps[0]), comp = [4, 6, 9, 10].find((c) => n % c === 0);
    steps.push(nStep({ key: 'p0', prompt: `Start the tree. What is the SMALLEST prime number that divides into ${n}?`, answer: ps[0], wrongs: [1, comp, notP, ps[0] + 1], hint: `${n % 2 === 0 ? `${n} is even, so 2 works.` : n % 3 === 0 ? `${n} is odd, so not 2. Its digits add to ${digitSum(n)}, so 3 works.` : `${n} is odd and its digits do not add to a multiple of 3. It ends in ${n % 10}, so try ${ps[0]}.`}`,
      why: `1 is not prime, so it never goes on a tree. Taking the smallest prime each time keeps the tree tidy, but any split ends with the same primes.`, resultText: `${n} = ${ps[0]} × …` }));
    let m = n;
    for (let i = 0; i < ps.length - 1; i++) {
      const p = ps[i], rest = m / p, endsNow = i === ps.length - 2;
      steps.push(nStep({ key: `s${i}`, prompt: `${i === 0 ? `Circle ${p} and split ${m}.` : `${m} is not prime, so split again. Its smallest prime factor is ${p}.`}   ${m} ÷ ${p} = ?`, answer: rest, wrongs: [m - p, rest + p, rest * 2], expr: `${m} ÷ ${p}`,
        why: endsNow ? `${rest} is prime, so circle it. Every branch now ends in a circle and the tree is finished.` : `${m} = ${p} × ${rest}. Circle the ${p}. ${rest} is not prime yet, so that branch carries on.`, resultText: `${m} = ${p} × ${rest}` }));
      lines.push(`${m} = ${p} × ${rest}`); m = rest;
    }
    steps.push(sStep({ key: 'ans', prompt: `The circled primes are ${list(ps)}. Write ${n} as a product of primes, in index form.`, answer: form, wrongs: wrongForms(n).filter((w) => w !== form), hint: `${n} = ${plainForm(n)}.`,
      why: `Index form counts repeats with a power: ${tally(ps).filter(([, e]) => e > 1).map(([p, e]) => `${Array(e).fill(p).join(' × ')} = ${p}${SUP[e]}`).join(', ') || 'here no prime repeats, so there are no powers to write'}. Only primes may appear, joined by ×.`, resultText: `${n} = ${form}` }));
    lines.push(`${n} = ${plainForm(n)}`); if (form !== plainForm(n)) lines.push(`${n} = ${form}`);
    return finish(`tr:${kd}:${n}`, `Write ${n} as a product of its prime factors. Give your answer in index form.`, form, steps, lines, { diagram: treeSVG(n, 'blank') });
  }

  // ============================================================ LI4: HCF and LCM
  const LISTS = ['hcf', 'lcm', 'coprime', 'hcf3', 'lcm3'];
  function numList(kind) {
    const kd = kind || pick(LISTS);
    if (kd === 'hcf3') {
      const g = pick([2, 3, 4, 5, 6]), [x, y, z] = pick([[2, 3, 5], [2, 3, 4], [3, 4, 5], [2, 4, 5], [3, 5, 6], [2, 5, 6]]), a = g * x, b = g * y, c = g * z, g1 = gcd(a, b);
      return finish(`li:hcf3:${a},${b},${c}`, `Find the highest common factor (HCF) of ${a}, ${b} and ${c}.`, g, [
        nStep({ key: 'two', prompt: `Start with two of them. Factors of ${a}: ${list(factorsOf(a))}. Factors of ${b}: ${list(factorsOf(b))}. What is the HCF of ${a} and ${b}?`, answer: g1, wrongs: [lcm(a, b), 1, g1 * 2, 2], hint: `The largest number in both lists is ${g1}.`, why: `The biggest number that is in both lists.`, resultText: `HCF(${a}, ${b}) = ${g1}` }),
        nStep({ key: 'ans', prompt: `Now bring in ${c}. Factors of ${c}: ${list(factorsOf(c))}. What is the largest number that divides ${g1} and ${c}?`, answer: g, wrongs: [g1, 1, c, g * 2].filter((v) => v !== g), hint: `${g} divides ${a}, ${b} and ${c}.`, why: `${a} = ${g} × ${x}, ${b} = ${g} × ${y}, ${c} = ${g} × ${z}. Nothing bigger than ${g} goes into all three.`, resultText: `HCF = ${g}` }),
      ], [`HCF(${a}, ${b}) = ${g1}`, `HCF(${g1}, ${c}) = ${g}`]);
    }
    if (kd === 'lcm3') {
      const [a, b, c] = pick([[2, 3, 4], [2, 3, 5], [3, 4, 6], [2, 5, 6], [4, 6, 9], [3, 4, 5], [2, 4, 5], [4, 5, 10], [3, 6, 8], [2, 3, 9], [4, 6, 10], [3, 5, 6]]), l1 = lcm(a, b), L = lcm(l1, c);
      return finish(`li:lcm3:${a},${b},${c}`, `Find the lowest common multiple (LCM) of ${a}, ${b} and ${c}.`, L, [
        nStep({ key: 'two', prompt: `Start with two of them. What is the first number in both the ${a} and the ${b} times tables?`, answer: l1, wrongs: [a * b, gcd(a, b), a + b, l1 * 2], hint: `${a}: ${list([1, 2, 3, 4, 5, 6].map((k) => k * a))}…\n${b}: ${list([1, 2, 3, 4, 5, 6].map((k) => k * b))}…`, why: `The first number to appear in both lists.`, resultText: `LCM(${a}, ${b}) = ${l1}` }),
        nStep({ key: 'ans', prompt: `Now count up in ${l1}s: ${list([1, 2, 3, 4, 5].map((k) => k * l1))}… Which is the first one that is also a multiple of ${c}?`, answer: L, wrongs: [a * b * c, l1, L * 2, l1 + c].filter((v) => v !== L), hint: `${L} ÷ ${c} = ${L / c}.`, why: `${L} is in all three times tables: ${a} × ${L / a}, ${b} × ${L / b}, ${c} × ${L / c}. Multiplying all three numbers gives a common multiple, but usually not the LOWEST.`, resultText: `LCM = ${L}` }),
      ], [`LCM(${a}, ${b}) = ${l1}`, `LCM(${l1}, ${c}) = ${L}`]);
    }
    if (kd === 'lcm') {
      const [a, b] = pick([[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [4, 10], [6, 10], [8, 10], [6, 15], [10, 12], [9, 15], [12, 15], [12, 18], [3, 7], [4, 9], [5, 8], [4, 7]]), L = lcm(a, b);
      const ma = [...Array(L / a).keys()].map((i) => (i + 1) * a), mb = [...Array(L / b).keys()].map((i) => (i + 1) * b);
      return finish(`li:lcm:${a},${b}`, `Find the lowest common multiple (LCM) of ${a} and ${b}.`, L, [
        sStep({ key: 'what', prompt: `What is the LCM of ${a} and ${b}?`, answer: `The first number that is in BOTH times tables`, wrongs: [`The biggest number that divides into both`, `${a} × ${b}, always`, `${a} + ${b}`], hint: 'Lowest Common Multiple: multiples are times tables.', why: `Multiples are big. The LCM is never smaller than the larger of the two numbers.`, resultText: 'first number in both times tables' }),
        nStep({ key: 'ans', prompt: `${a}: ${list(ma)}\n${b}: ${list(mb)}\nWhich is the first number in BOTH lists?`, answer: L, wrongs: [a * b, gcd(a, b), L * 2, a + b].filter((v) => v !== L), hint: `Both lists end on it.`, why: gcd(a, b) > 1 ? `${a} × ${b} = ${a * b} is a common multiple, but ${L} comes first. Multiplying only gives the LCM when the numbers share no factor.` : `${a} and ${b} share no factor except 1, so here the LCM is ${a} × ${b}.`, resultText: `LCM = ${L}` }),
      ], [`${a}: ${list(ma)}`, `${b}: ${list(mb)}`, `LCM = ${L}`]);
    }
    let a, b;
    if (kd === 'coprime') [a, b] = pick([[8, 9], [14, 15], [9, 10], [15, 16], [20, 21], [7, 12], [9, 16], [8, 15], [10, 21], [12, 25], [14, 25], [16, 27]]);
    else do { const g = pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), [m, k] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 7], [3, 7], [1, 2], [1, 3]]); a = g * m; b = g * k; } while (b > 72);
    const g = gcd(a, b), Fa = factorsOf(a), Fb = factorsOf(b), C = factorsOf(g);
    return finish(`li:${kd}:${a},${b}`, `Find the highest common factor (HCF) of ${a} and ${b}.`, g, [
      sStep({ key: 'fa', prompt: `Which list shows all the factors of ${a}?`, answer: list(Fa), wrongs: [list(Fa.slice(1, -1)), list(Fa.slice(0, -1)), list([a, 2 * a, 3 * a, 4 * a])], hint: `In pairs: ${Fa.filter((d) => d * d <= a).map((d) => `${d} × ${a / d}`).join(', ')}.`, why: `Factors, not multiples: the numbers that divide into ${a}.`, resultText: `${a}: ${list(Fa)}` }),
      sStep({ key: 'fb', prompt: `Which list shows all the factors of ${b}?`, answer: list(Fb), wrongs: [list(Fb.slice(1, -1)), list(Fb.slice(0, -1)), list([b, 2 * b, 3 * b, 4 * b])], hint: `In pairs: ${Fb.filter((d) => d * d <= b).map((d) => `${d} × ${b / d}`).join(', ')}.`, why: `Work up in pairs so none is missed.`, resultText: `${b}: ${list(Fb)}` }),
      nStep({ key: 'ans', prompt: `${a}: ${list(Fa)}\n${b}: ${list(Fb)}\nWhat is the LARGEST number in both lists?`, answer: g, wrongs: [lcm(a, b), C.length > 2 ? C[1] : a, g === 1 ? 0 : 1, Math.min(a, b)].filter((v) => v !== g), hint: `The numbers in both lists are ${list(C)}.`,
        why: g === 1 ? `The only number in both lists is 1, so the HCF is 1. That is a real answer: it means the two numbers share no factor.` : `The common factors are ${list(C)}, and the highest is ${g}. An HCF can never be bigger than the smaller number.`, resultText: `HCF = ${g}` }),
    ], [`${a}: ${list(Fa)}`, `${b}: ${list(Fb)}`, `HCF = ${g}`]);
  }

  // two numbers worth doing by prime factors: a real overlap, and something on each side
  function vennPair() {
    for (;;) {
      const g = pick([4, 6, 8, 9, 10, 12, 14, 15, 18, 20, 24, 30]), [m, k] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [2, 9], [4, 9], [5, 7]]), a = g * m, b = g * k;
      if (b <= 216 && primesOf(a).length <= 5 && primesOf(b).length <= 5 && gcd(a, b) === g) return Math.random() < 0.5 ? [a, b] : [b, a];
    }
  }
  const VENNS = ['hcf', 'lcm', 'read-hcf', 'read-lcm', 'read-num', 'ihcf', 'ilcm'];
  function numVenn(kind) {
    const kd = kind || pick(VENNS), [a, b] = vennPair(), S = split(a, b), g = gcd(a, b), L = lcm(a, b), fa = indexForm(a), fb = indexForm(b);
    const midTxt = list(S.mid), all = [...S.left, ...S.mid, ...S.right], distinct = [...new Set(S.mid)];
    const wantH = /hcf/.test(kd), word = wantH ? 'HCF' : 'LCM', ans = wantH ? g : L;
    const hcfStep = (lead) => nStep({ key: 'ans', prompt: `${lead}The HCF is the product of the OVERLAP:   ${S.mid.join(' × ')} = ?`, answer: g, wrongs: [L, S.mid.reduce((x, y) => x + y, 0), prod(distinct), a * b].filter((v) => v !== g), expr: S.mid.length > 1 ? S.mid.join(' × ') : undefined, hint: `${S.mid.join(' × ')} = ${g}.`,
      why: `The overlap holds exactly what the two numbers share, so its product is the biggest number that divides both. Check: ${a} ÷ ${g} = ${a / g} and ${b} ÷ ${g} = ${b / g}.`, resultText: `HCF = ${g}` });
    const lcmStep = (lead) => nStep({ key: 'ans', prompt: `${lead}The LCM is the product of EVERY number in the diagram, each written once:   ${all.join(' × ')} = ?`, answer: L, wrongs: [a * b, g, prod([...new Set(all)]), L * S.mid[0]].filter((v) => v !== L), expr: all.join(' × '), hint: `A quick way: ${a} × ${prod(S.right)} = ${L}.`,
      why: `${a} × ${b} = ${a * b} counts the overlap twice. In the diagram the shared primes appear once, so the product is the LOWEST common multiple. Check: ${L} ÷ ${a} = ${L / a} and ${L} ÷ ${b} = ${L / b}.`, resultText: `LCM = ${L}` });
    if (kd === 'read-num') {
      return finish(`ve:num:${a},${b}`, `The Venn diagram shows the prime factors of two numbers, A and B. What is the number A?`, a, [
        sStep({ key: 'how', prompt: 'Which primes belong to A?', answer: 'Everything inside circle A, including the overlap', wrongs: ['Only the part of circle A outside the overlap', 'Only the overlap', 'Every prime in the whole diagram'], hint: 'The overlap is inside both circles.', why: 'The overlap is part of A and part of B. Leaving it out gives a number that is too small.', resultText: [...S.left, ...S.mid].sort((x, y) => x - y).join(' × ') }),
        nStep({ key: 'ans', prompt: `Multiply everything in circle A:   ${[...S.left, ...S.mid].join(' × ')} = ?`, answer: a, wrongs: [prod(S.left), g, L, b].filter((v) => v !== a), expr: [...S.left, ...S.mid].join(' × '), why: `A = ${fa} = ${a}. In the same way B = ${b}.`, resultText: `A = ${a}` }),
      ], [`A = ${[...S.left, ...S.mid].join(' × ')}`, `A = ${a}`], { diagram: vennSVG('A', 'B', S.left, S.mid, S.right) });
    }
    if (/^read/.test(kd)) {
      return finish(`ve:${kd}:${a},${b}`, `The Venn diagram shows the prime factors of ${a} and ${b}. Find the ${wantH ? 'highest common factor (HCF)' : 'lowest common multiple (LCM)'} of ${a} and ${b}.`, ans, [
        sStep({ key: 'how', prompt: `Which part of the diagram gives the ${word}?`, answer: wantH ? 'The overlap: multiply the primes both numbers share' : 'The whole diagram: multiply every prime shown, once each', wrongs: [wantH ? 'The whole diagram: multiply every prime shown, once each' : 'The overlap: multiply the primes both numbers share', 'The two outside parts only', 'Add up every prime in the diagram'],
          hint: wantH ? 'Common factor: what they have in common.' : 'A multiple of both must contain everything each one needs.', why: wantH ? 'HCF is the small one, made from the shared part only.' : 'LCM is the big one. It must contain all of both numbers, without doubling the shared part.', resultText: wantH ? `overlap: ${midTxt}` : `all: ${list(all)}` }),
        wantH ? hcfStep('') : lcmStep(''),
      ], wantH ? [`Overlap: ${S.mid.join(' × ')}`, `HCF = ${g}`] : [`All: ${all.join(' × ')}`, `LCM = ${L}`], { diagram: vennSVG(a, b, S.left, S.mid, S.right) });
    }
    if (kd === 'ihcf' || kd === 'ilcm') {
      const ta = new Map(tally(primesOf(a))), tb = new Map(tally(primesOf(b))), ps = [...new Set([...ta.keys(), ...tb.keys()])].sort((x, y) => x - y);
      const build = (fn) => ps.map((p) => [p, fn(ta.get(p) || 0, tb.get(p) || 0)]).filter(([, e]) => e > 0).map(([p, e]) => (e > 1 ? p + SUP[e] : String(p))).join(' × ');
      const lowF = build(Math.min), highF = build(Math.max), mine = wantH ? lowF : highF;
      return finish(`ve:${kd}:${a},${b}`, `${a} = ${fa} and ${b} = ${fb}. Use these to find the ${word} of ${a} and ${b}.`, ans, [
        sStep({ key: 'form', prompt: `${a} = ${fa}\n${b} = ${fb}\n${wantH ? 'For the HCF take only the primes in BOTH, each with its LOWER power.' : 'For the LCM take EVERY prime that appears, each with its HIGHER power.'} Which product is that?`, answer: mine, wrongs: [wantH ? highF : lowF, build((x, y) => x + y), build((x, y) => (x && y ? 1 : 0)), build((x, y) => (x || y ? 1 : 0))].filter((w) => w && w !== mine),
          hint: ps.map((p) => `${p}: powers ${ta.get(p) || 0} and ${tb.get(p) || 0}`).join(', ') + '.', why: wantH ? 'The lower power is what both numbers can supply. This is the overlap of the Venn diagram, written in index form.' : 'The higher power covers what each number needs. This is the whole Venn diagram, written in index form.', resultText: `${word} = ${mine}` }),
        nStep({ key: 'ans', prompt: `Work it out:   ${mine} = ?`, answer: ans, wrongs: [wantH ? L : g, a * b, ans * 2, wantH ? prod(distinct) : prod([...new Set(all)])].filter((v) => v !== ans), expr: mine, why: wantH ? `${a} ÷ ${g} = ${a / g} and ${b} ÷ ${g} = ${b / g}, and those two share nothing more.` : `${L} ÷ ${a} = ${L / a} and ${L} ÷ ${b} = ${L / b}.`, resultText: `${word} = ${ans}` }),
      ], [`${a} = ${fa}`, `${b} = ${fb}`, `${word} = ${mine} = ${ans}`]);
    }
    // the full method: two trees, a Venn diagram, then the product
    const formStep = (n, key) => sStep({ key, prompt: `Draw a factor tree for ${n}. Which is ${n} as a product of primes?`, answer: indexForm(n), wrongs: wrongForms(n).filter((w) => w !== indexForm(n)), hint: `${n} = ${plainForm(n)}.`, why: `Only primes, joined by ×, with a power for any repeat.`, resultText: `${n} = ${plainForm(n)}` });
    return finish(`ve:${kd}:${a},${b}`, `Use prime factors and a Venn diagram to find the ${wantH ? 'highest common factor (HCF)' : 'lowest common multiple (LCM)'} of ${a} and ${b}.`, ans, [
      formStep(a, 'fa'), formStep(b, 'fb'),
      sStep({ key: 'mid', prompt: `${a} = ${plainForm(a)}\n${b} = ${plainForm(b)}\nPair off the primes the two lists share. Which go in the OVERLAP of the Venn diagram?`, answer: midTxt, wrongs: [list(distinct), list(primesOf(a)), list([...S.mid, S.mid[0]]), list(S.mid.slice(1))].filter((w) => w && w !== midTxt), hint: `Cross off one from each list at a time: ${midTxt}.`,
        why: `A prime goes in the overlap once for every time BOTH numbers have it. What is left of ${a} (${list(S.left) || 'nothing'}) goes on its side, and what is left of ${b} (${list(S.right) || 'nothing'}) on the other.`, resultText: `overlap: ${midTxt}` }),
      wantH ? hcfStep('') : lcmStep(`Left: ${list(S.left)}. Overlap: ${midTxt}. Right: ${list(S.right)}.\n`),
    ], [`${a} = ${plainForm(a)}`, `${b} = ${plainForm(b)}`, `Overlap: ${midTxt}`, wantH ? `HCF = ${S.mid.join(' × ')} = ${g}` : `LCM = ${all.join(' × ')} = ${L}`], { diagram: vennSVG(a, b, null, null, null) });
  }

  // ============================================================ LI5: real-world problems
  const LCM_PAIRS = [[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [12, 18], [12, 15], [10, 12], [6, 10], [8, 10], [15, 20], [12, 16], [9, 15], [14, 21], [20, 30], [18, 24], [16, 24], [15, 25], [20, 25]];
  const hcfPair = () => { for (;;) { const g = pick([4, 6, 8, 9, 12, 15, 16, 18]), [m, k] = pick([[2, 5], [3, 5], [3, 7], [5, 7], [2, 7], [4, 7], [3, 8], [5, 8]]); if (g * k <= 144) return [g * m, g * k]; } };
  const WORDS = ['buses', 'laps', 'visits', 'packs', 'packs2', 'bags', 'bags2', 'ribbon', 'tiles', 'teams', 'range', 'piles', 'plates'];
  const WORD_LCM = ['buses', 'laps', 'visits', 'packs', 'packs2', 'range', 'piles'];
  // numbers with no common factor: the LCM is their product, which the textbook sets on purpose
  const COPRIME_PAIRS = [[3, 4], [4, 5], [3, 5], [5, 7], [4, 7], [3, 8], [5, 6], [4, 9], [5, 8], [3, 7], [6, 7], [7, 8]];
  function numWord(kind) {
    const kd = kind || pick(WORDS), [N1, N2] = shuffle(NAMES);
    if (WORD_LCM.includes(kd)) {
      let [a, b] = pick(kd === 'piles' ? COPRIME_PAIRS : LCM_PAIRS); if (kd === 'laps') { a *= 10; b *= 10; }
      const L = lcm(a, b), co = L === a * b;
      const which = (story) => sStep({ key: 'which', prompt: `${story} Which calculation does this need?`, answer: `The LCM of ${a} and ${b}: the first number in both times tables`, wrongs: [`The HCF of ${a} and ${b}: the biggest number that divides both`, `${a} + ${b}`, co ? `${b} − ${a}` : `${a} × ${b}`],
        hint: 'Things that repeat and line up again need multiples.', why: `The answer has to be a multiple of ${a} AND of ${b}, and the first time that happens is the LCM. The answer will be BIGGER than both numbers, which rules out the HCF.`, resultText: `LCM of ${a} and ${b}` });
      const find = (unit) => nStep({ key: 'lcm', prompt: `${a}: ${list([...Array(L / a).keys()].map((i) => (i + 1) * a))}\n${b}: ${list([...Array(L / b).keys()].map((i) => (i + 1) * b))}\nWhat is the LCM of ${a} and ${b}?`, answer: L, wrongs: [a * b, gcd(a, b), a + b, L * 2].filter((v) => v !== L), hint: `The first number in both lists is ${L}.`, why: `${L} = ${a} × ${L / a} = ${b} × ${L / b}.${co ? ` ${a} and ${b} share no factor except 1, so nothing smaller than ${a} × ${b} works.` : ''}`, resultText: `LCM = ${L}${unit ? ' ' + unit : ''}` });
      const lines = [`Multiples of ${a}: ${list([...Array(L / a).keys()].map((i) => (i + 1) * a))}`, `Multiples of ${b}: ${list([...Array(L / b).keys()].map((i) => (i + 1) * b))}`, `LCM = ${L}`];
      if (kd === 'buses') return finish(`wd:buses:${a},${b}`, `Bus A leaves the station every ${a} minutes and bus B leaves every ${b} minutes. Both leave together at 9:00 am. After how many minutes do they next leave together?`, L, [which('The buses keep repeating, and we want the next time they match.'), find('minutes')], lines);
      if (kd === 'laps') return finish(`wd:laps:${a},${b}`, `${N1} takes ${a} seconds to run one lap of a track and ${N2} takes ${b} seconds. They start together. After how many seconds are they next at the start line together?`, L, [which('Each runner passes the start again and again.'), find('seconds')], lines);
      if (kd === 'visits') return finish(`wd:visits:${a},${b}`, `${N1} goes to the library every ${a} days and ${N2} goes every ${b} days. Both go today. In how many days will they next both go on the same day?`, L, [which('Both visits repeat, and we want the next day they match.'), find('days')], lines);
      if (kd === 'packs') return finish(`wd:packs:${a},${b}`, `Burgers come in packs of ${a} and buns come in packs of ${b}. ${N1} wants exactly the same number of burgers as buns, with none left over. What is the smallest number of burgers ${N1} can buy?`, L, [which(`The number of burgers is a multiple of ${a}. The number of buns is a multiple of ${b}. They must be equal.`), find('burgers')], lines);
      if (kd === 'piles') return finish(`wd:piles:${a},${b}`, `A jar of marbles can be shared equally among ${a} children, with none left over. The same jar can also be shared equally among ${b} children, with none left over. What is the smallest number of marbles that could be in the jar?`, L, [which(`The number of marbles is a multiple of ${a} and also a multiple of ${b}.`), find('marbles')], lines);
      if (kd === 'packs2') {
        return finish(`wd:packs2:${a},${b}`, `Burgers come in packs of ${a} and buns come in packs of ${b}. ${N1} wants exactly the same number of burgers as buns, with none left over, and buys as few as possible. How many packs of buns does ${N1} buy?`, L / b, [which(`The number of burgers is a multiple of ${a}. The number of buns is a multiple of ${b}. They must be equal.`), find('of each'),
          nStep({ key: 'ans', prompt: `${N1} needs ${L} buns, in packs of ${b}. How many packs?   ${L} ÷ ${b} = ?`, answer: L / b, wrongs: [L / a, L, b].filter((v) => v !== L / b), expr: `${L} ÷ ${b}`, why: `The LCM is the number of buns, not the number of packs. Read the question again before writing the answer. (The burgers need ${L} ÷ ${a} = ${L / a} packs.)`, resultText: `${L / b} packs of buns` }),
        ], [...lines, `${L} ÷ ${b} = ${L / b} packs of buns`]);
      }
      const k = rand(2, 4), m = L * k, lo = m - rand(3, L - 3), hi = m + rand(3, L - 3), [thing, place] = pick([['animals', 'A zoo'], ['pupils', 'A school'], ['books', 'A shop'], ['seats', 'A hall']]);
      return finish(`wd:range:${a},${b},${lo},${hi}`, `${place} has between ${lo} and ${hi} ${thing}. The number of ${thing} divides exactly by ${a} and by ${b}. How many ${thing} are there?`, m, [which(`The number divides by ${a} and by ${b}, so it is a multiple of both.`), find(''),
        nStep({ key: 'ans', prompt: `Every common multiple is a multiple of the LCM: ${list([1, 2, 3, 4, 5].map((i) => i * L))}… Which one is between ${lo} and ${hi}?`, answer: m, wrongs: [L, m + L, m - L, lo].filter((v) => v !== m && v > 0), hint: `${L} × ${k} = ${m}.`, why: `${m} ÷ ${a} = ${m / a} and ${m} ÷ ${b} = ${m / b}, and ${m} is the only common multiple in the range.`, resultText: `${m} ${thing}` }),
      ], [...lines, `Common multiples: ${list([1, 2, 3, 4, 5].map((i) => i * L))}`, `${m} is between ${lo} and ${hi}`]);
    }
    const [a, b] = hcfPair(), g = gcd(a, b), Fa = factorsOf(a), Fb = factorsOf(b);
    const which = (story) => sStep({ key: 'which', prompt: `${story} Which calculation does this need?`, answer: `The HCF of ${a} and ${b}: the biggest number that divides both`, wrongs: [`The LCM of ${a} and ${b}: the first number in both times tables`, `${b} − ${a}`, `${a} × ${b}`],
      hint: 'Sharing or cutting into equal parts needs factors.', why: `The answer has to divide into ${a} AND into ${b} exactly, and “greatest” or “largest” asks for the biggest such number. The answer will be SMALLER than both numbers, which rules out the LCM.`, resultText: `HCF of ${a} and ${b}` });
    const find = (unit) => nStep({ key: 'hcf', prompt: `${a}: ${list(Fa)}\n${b}: ${list(Fb)}\nWhat is the HCF of ${a} and ${b}?`, answer: g, wrongs: [lcm(a, b), factorsOf(g)[1], b - a, Math.min(a, b)].filter((v) => v !== g), hint: `The largest number in both lists is ${g}.`, why: `${a} = ${g} × ${a / g} and ${b} = ${g} × ${b / g}.`, resultText: `HCF = ${g}${unit ? ' ' + unit : ''}` });
    const lines = [`Factors of ${a}: ${list(Fa)}`, `Factors of ${b}: ${list(Fb)}`, `HCF = ${g}`];
    if (kd === 'bags') return finish(`wd:bags:${a},${b}`, `${N1} has ${a} red sweets and ${b} blue sweets. ${N1} shares ALL of them into identical party bags. What is the greatest number of bags ${N1} can make?`, g, [which(`The number of bags must divide the ${a} red sweets and the ${b} blue sweets exactly.`), find('bags')], lines);
    if (kd === 'bags2') {
      return finish(`wd:bags2:${a},${b}`, `${N1} has ${a} red sweets and ${b} blue sweets. ${N1} shares ALL of them into as many identical party bags as possible. How many red sweets are in each bag?`, a / g, [which(`The number of bags must divide the ${a} red sweets and the ${b} blue sweets exactly.`), find('bags'),
        nStep({ key: 'ans', prompt: `There are ${g} bags and ${a} red sweets. How many red sweets in each bag?   ${a} ÷ ${g} = ?`, answer: a / g, wrongs: [b / g, g, a / g + b / g].filter((v) => v !== a / g), expr: `${a} ÷ ${g}`, why: `The HCF is the number of BAGS. The question asks what is inside one bag: ${a / g} red and ${b / g} blue.`, resultText: `${a / g} red sweets in each bag` }),
      ], [...lines, `${a} ÷ ${g} = ${a / g} red sweets in each bag`]);
    }
    if (kd === 'plates') {
      const tot = a / g + b / g;
      return finish(`wd:plates:${a},${b}`, `A cook has ${a} carrots and ${b} parsnips. Each plate holds only one kind of vegetable. Every plate holds the same number of vegetables, and that number is as large as possible. How many plates are used altogether?`, tot, [which(`The number on a plate must divide the ${a} carrots and the ${b} parsnips exactly, and be as large as possible.`), find('on each plate'),
        nStep({ key: 'ans', prompt: `Each plate holds ${g}. Plates of carrots: ${a} ÷ ${g} = ${a / g}. Plates of parsnips: ${b} ÷ ${g} = ${b / g}. How many plates altogether?`, answer: tot, wrongs: [g, a / g, b / g, tot + 1].filter((v) => v !== tot), expr: `${a / g} + ${b / g}`, why: `The HCF is how many go ON a plate. The question asks for the number OF plates, so there are two more steps: divide each amount by ${g}, then add.`, resultText: `${tot} plates` }),
      ], [...lines, `${a} ÷ ${g} = ${a / g} plates of carrots`, `${b} ÷ ${g} = ${b / g} plates of parsnips`, `${a / g} + ${b / g} = ${tot} plates`]);
    }
    if (kd === 'ribbon') return finish(`wd:ribbon:${a},${b}`, `Two ribbons are ${a} cm and ${b} cm long. Both are cut into pieces of the same length, with nothing wasted. What is the greatest possible length of each piece, in cm?`, g, [which(`The length of a piece must divide ${a} and ${b} exactly.`), find('cm')], lines);
    if (kd === 'tiles') return finish(`wd:tiles:${a},${b}`, `A rectangular floor is ${a} cm by ${b} cm. It is covered exactly by identical square tiles, with no cutting. What is the side length, in cm, of the largest tile that can be used?`, g, [which(`The side of the tile must fit a whole number of times along ${a} cm and along ${b} cm.`), find('cm')], lines);
    return finish(`wd:teams:${a},${b}`, `${a} girls and ${b} boys are split into teams. Every team has the same number of girls, and every team has the same number of boys. What is the greatest number of teams?`, g, [which(`The number of teams must divide the ${a} girls and the ${b} boys exactly.`), find('teams')], lines);
  }

  // ============================================================ the ten guided problems
  const PROBLEMS = [() => numTree('index'), () => numTree('big'), () => numVenn('hcf'), () => numVenn('lcm'), () => numTree('square'),
    () => numWord(pick(['buses', 'visits'])), () => numWord('bags'), () => numWord('packs2'), () => numWord(pick(['tiles', 'ribbon'])), () => numWord('range')];
  let pi = 0;
  const numProblems = () => PROBLEMS[pi++ % PROBLEMS.length]();

  // ============================================================ the exam: 20 + 2
  // In an exam a tree question comes without the blank tree: its shape gives away how many
  // primes there are.
  const bareTree = (kd) => () => { const p = numTree(kd); delete p.diagram; return p; };
  const EXAM_MAIN = (k) => [
    () => numFactors(['list', 'is', 'rows'][k % 3]), () => numMultiples('nth'), () => numMultiples(['range', 'between', 'shared', 'common', 'between', 'shared'][k - 1]), () => numPrime('which'), () => numPrime(k % 2 ? 'not' : 'count'),
    () => numDivis(k % 2 ? 'd3' : 'd9'), () => numDivis(k % 2 ? 'd6' : 'd4'), () => numDivis('digit'), bareTree('small'), bareTree('index'),
    () => numTree('value'), () => numList('hcf'), () => numList('lcm'), () => numVenn(k % 2 ? 'read-hcf' : 'read-num'), () => numVenn('read-lcm'),
    bareTree('big'), () => numVenn('hcf'), () => numVenn('lcm'), () => [() => numVenn('ihcf'), () => numVenn('ilcm'), () => numList('hcf3'), () => numList('lcm3'), () => numVenn('ilcm'), () => numVenn('ihcf')][k - 1](), () => numTree('square')];
  // one story that needs the LCM and one that needs the HCF, in an order that changes
  const BONUS_A = [() => numWord('buses'), () => numWord('bags'), () => numWord('packs2'), () => numWord('tiles'), () => numWord('piles'), () => numWord('plates')];
  const BONUS_B = [() => numWord('ribbon'), () => numWord('range'), () => numWord('bags2'), () => numWord('laps'), () => numWord('teams'), () => numWord('packs')];
  function numExamPaper(k) {
    const i = ((k - 1) % 6 + 6) % 6;
    return T().examPaper({ typed: true, main: EXAM_MAIN(i + 1), bonus: [BONUS_A[i], BONUS_B[i]] });
  }

  const api = { numFactors, numMultiples, numPrime, numDivis, numTree, numList, numVenn, numWord, numProblems, numExamPaper,
    _numKinds: { FACTORS, MULTIPLES, PRIMES, DIVIS, TREES, LISTS, VENNS, WORDS, WORD_LCM }, _numProblems: PROBLEMS, _numMath: { gcd, lcm, isPrime, factorsOf, primesOf, indexForm } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
