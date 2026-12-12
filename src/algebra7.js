/* algebra7.js — Year 7, Topic 2: Algebra.

   The school's three learning intentions (Toddle, Dec 2026) and what each one points at:
     LI1  Intro to algebra            algebraic notation (a × a, 3 × a, a ÷ 4, 2a × 3b)
     LI2  Collecting like terms       textbook p89, Exercise 1
     LI3  Substitution                textbook p118–120, Exercise 1: one letter, two letters,
                                      powers, negatives, and real formulas (v = u + at)

   algebra1.js (the Year 6 tile) already teaches notation in words, like terms in five
   tiers and substitution into 3a + 2b. This file adds what Year 7 asks on top of it:

     algProduct   simplifying products and quotients into proper notation
     algWords     an expression from a sentence, including the back-to-front ones
                  ("Jess has 6 shirts, which is s more than Becky")
     subOne       y = 12 − x, find y when x = 7
     subPowers    mn² and m − n² : the power belongs to one letter only
     subFormula   v = u + at, A = ½bh, S = ½n(n + 1), f = 1.8c + 32, s = ut + ½at²
     algProblems  ten guided problems: write the expression or the formula, then use it

   and the exam (algExamPaper): 20 questions + 2 bonus, the format in unaided.js. */
(function (root) {
  const W = root.WAC || require('./topics.js');
  const pickStep = W._pickStep, numberPool = W._numberPool, shuffle = W._shuffle;
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const nz = (a, b) => { let v = 0; while (v === 0) v = rand(a, b); return v; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const T = () => root.WAC;
  const MI = '−';
  const n2 = (v) => (v < 0 ? MI + Math.abs(v) : String(v));
  const br = (v) => (v < 0 ? `(${MI}${Math.abs(v)})` : String(v));
  const SUBJ = 'y7alg';

  function nStep(o) {
    const a = o.answer;
    let pool = o.pool;
    if (!pool) {
      pool = [a];
      for (const w of [...(o.wrongs || []), a + 1, a - 1, a + 2, a + 10, a - 2]) { if (pool.length >= 4) break; if (Number.isFinite(w) && !pool.includes(w)) pool.push(w); }
      pool = shuffle(pool);
    }
    return pickStep({ key: o.key, prompt: o.prompt, hint: o.hint, why: o.why, longWay: o.longWay, resultText: o.resultText, expected: [a], isAnswer: !!o.isAnswer, pool,
      diagnose: () => ({ correct: false, id: 'num-wrong', ctx: { answer: n2(a), expr: o.expr } }) });
  }
  function sStep(o) {
    const pool = [o.answer];
    for (const w of o.wrongs) { if (pool.length >= 4) break; if (w && !pool.includes(w)) pool.push(w); }
    return pickStep({ key: o.key, prompt: o.prompt, hint: o.hint, why: o.why, longWay: o.longWay, resultText: o.resultText || o.answer, expected: [o.answer], isAnswer: !!o.isAnswer, pool: shuffle(pool),
      diagnose: () => ({ correct: false, id: 'algebra-notation', ctx: { answer: o.answer, why: o.hint } }) });
  }
  const finish = (sig, given, answer, steps, lines, note) => {
    const last = steps[steps.length - 1];
    last.isAnswer = true;
    last.longWay = lines.join('\n');
    return { subject: SUBJ, sig, given, note, answer: String(answer), steps };
  };
  const LET = ['a', 'b', 'm', 'n', 'p', 'x', 'y', 't'];
  const two = () => { const a = pick(LET); let b; do { b = pick(LET); } while (b === a); return a < b ? [a, b] : [b, a]; };

  // ============================================================ LI1: notation
  // level 1: one idea each. level 2: numbers and letters multiplied separately.
  function algProduct(level, only) {
    const lv = level || pick([1, 1, 2]);
    const a = pick(LET), [p, q] = two(), k = rand(2, 9), m = rand(2, 6);
    let q0, right, wrongs, why, steps = null, lines;
    if (lv === 1) {
      const kind = pick(only || ['ka', 'aa', 'sum', 'ab', 'div', 'aaa', 'ak']);
      if (kind === 'ka') { q0 = `${k} × ${a}`; right = `${k}${a}`; wrongs = [`${a}${k}`, `${k} + ${a}`, `${a}/${k}`]; why = `A number times a letter is written with no × sign and the NUMBER first: ${k} × ${a} = ${k}${a}.`; }
      else if (kind === 'ak') { q0 = `${a} × ${k}`; right = `${k}${a}`; wrongs = [`${a}${k}`, `${a} + ${k}`, `${a}/${k}`]; why = `Multiplying works in either order, and the number is always written in front of the letter: ${a} × ${k} = ${k}${a}, never ${a}${k}.`; }
      else if (kind === 'aa') { q0 = `${a} × ${a}`; right = `${a}²`; wrongs = [`2${a}`, `${a} + ${a}`, `${a} + 2`]; why = `A letter times itself is a power: ${a} × ${a} = ${a}². It is NOT 2${a}: 2${a} means ${a} + ${a}. Try ${a} = 5: 5 × 5 = 25, but 2 × 5 = 10.`; }
      else if (kind === 'sum') { q0 = `${a} + ${a} + ${a}`; right = `3${a}`; wrongs = [`${a}³`, `${a}${a}${a}`, `3 + ${a}`]; why = `Three lots of ${a} ADDED is 3 × ${a} = 3${a}. ${a}³ would be ${a} × ${a} × ${a}, which is a different thing. Try ${a} = 2: 2 + 2 + 2 = 6, but 2³ = 8.`; }
      else if (kind === 'ab') { q0 = `${p} × ${q}`; right = `${p}${q}`; wrongs = [`${p} + ${q}`, `2${p}${q}`, `${p}/${q}`]; why = `Two letters multiplied are written side by side, in alphabetical order: ${p} × ${q} = ${p}${q}.`; }
      else if (kind === 'div') { q0 = `${a} ÷ ${k}`; right = `${a}/${k}`; wrongs = [`${k}/${a}`, `${k}${a}`, `${a} − ${k}`]; why = `Division is written as a fraction, with the thing being divided on TOP: ${a} ÷ ${k} = ${a}/${k}.`; }
      else { q0 = `${a} × ${a} × ${a}`; right = `${a}³`; wrongs = [`3${a}`, `${a} + 3`, `3${a}³`]; why = `Three ${a}'s MULTIPLIED is ${a}³. (Three ${a}'s added would be 3${a}.)`; }
      lines = [`${q0}`, `= ${right}`];
    } else {
      const kind = pick(['kab', 'kamb', 'kama', 'aka']);
      if (kind === 'kab') { q0 = `${k} × ${p} × ${q}`; right = `${k}${p}${q}`; wrongs = [`${k} + ${p}${q}`, `${p}${q}${k}`, `${k}${p} + ${q}`]; why = `Everything is multiplied, so everything is written side by side: the number first, then the letters in alphabetical order.`; lines = [q0, `= ${right}`]; }
      else if (kind === 'aka') { q0 = `${a} × ${k} × ${a}`; right = `${k}${a}²`; wrongs = [`${k * 2}${a}`, `2${a}${k}`, `${k}${a}`]; why = `Put the number in front and pair the letters: ${a} × ${a} = ${a}², so ${a} × ${k} × ${a} = ${k}${a}².`; lines = [q0, `= ${k} × ${a} × ${a}`, `= ${right}`]; }
      else {
        const same = kind === 'kama', L1 = same ? a : p, L2 = same ? a : q, letters = same ? `${a}²` : `${p}${q}`;
        q0 = `${k}${L1} × ${m}${L2}`; right = `${k * m}${letters}`;
        steps = [
          nStep({ key: 'num', prompt: `${q0} means ${k} × ${L1} × ${m} × ${L2}. Multiply the NUMBERS first: ${k} × ${m} = ?`, answer: k * m, wrongs: [k + m, k * m + m, k * m - k], expr: `${k} × ${m}`,
            hint: `${k} × ${m} = ${k * m}.`, why: `In a product the order does not matter, so the numbers can be brought together and the letters brought together. The numbers are MULTIPLIED: adding them (${k + m}) is the usual slip, and it belongs to collecting like terms, not to this.`, resultText: `numbers: ${k * m}` }),
          sStep({ key: 'let', prompt: `Now the LETTERS: ${L1} × ${L2} = ?`, answer: letters, wrongs: same ? [`2${a}`, a, `${a} + ${a}`] : [`${p} + ${q}`, `${p}²`, `2${p}${q}`],
            hint: same ? `${a} × ${a} = ${a}².` : `${p} × ${q} = ${p}${q}.`, why: same ? `A letter times itself is a square: ${a} × ${a} = ${a}², not 2${a}.` : `Different letters multiplied are written side by side.`, resultText: `letters: ${letters}` }),
          sStep({ key: 'ans', prompt: `Put the number in front of the letters.`, answer: right, wrongs: [`${k + m}${letters}`, same ? `${k * m}${a}` : `${k * m}${p} + ${q}`, `${letters}${k * m}`],
            hint: `${k * m} and ${letters} make ${right}.`, why: `The finished term is one number followed by the letters, with no × signs left.`, resultText: right }),
        ];
        lines = [q0, `= ${k} × ${m} × ${L1} × ${L2}`, `= ${right}`];
      }
    }
    if (!steps) steps = [sStep({ key: 'ans', prompt: `Write ${q0} in proper algebra notation.`, answer: right, wrongs, hint: why, why })];
    return finish(`pr:${lv}:${q0}`, `Simplify  ${q0}`, right, steps, lines);
  }


  // ============================================================ LI4: expanding brackets
  // In the class book (28 Sept to 2 Oct) and on the class test, but missing from the Toddle
  // list this tile was first built from. The slips are the ones marked in the book:
  // only the first term multiplied, the outside ADDED to the second term (3x(2x + 5) → 6x² + 8x),
  // and a minus sign in front of a bracket that reaches only the first term.
  const tm = (c, L) => (L ? (Math.abs(c) === 1 ? '' : Math.abs(c)) + L : String(Math.abs(c)));
  const ex = (ts) => ts.filter(([c]) => c !== 0).map(([c, L], i) => (i === 0 ? (c < 0 ? MI : '') : (c < 0 ? ` ${MI} ` : ' + ')) + tm(c, L)).join('');
  const sq = (L) => L + '²';
  // k·o × (m·L + b·M): o is '' or the letter L; M is '' or a second letter
  function expandParts(k, o, m, L, b, M) {
    const L1 = o ? sq(L) : L, L0 = o ? (M ? [L, M].sort().join('') : L) : M;
    return { outer: (k < 0 ? MI : '') + tm(k, o) , inner: ex([[m, L], [b, M]]), t1: [k * m, L1], t2: [k * b, L0], L1, L0, ans: ex([[k * m, L1], [k * b, L0]]) };
  }
  function expandSteps(k, o, m, L, b, M, tag) {
    const P = expandParts(k, o, m, L, b, M), q = `${P.outer}(${P.inner})`, a1 = ex([P.t1]), a2 = ex([P.t2]), second = ex([[b, M]]);
    return { P, q, steps: [
      sStep({ key: tag + '1', prompt: `${q}\nThe term outside multiplies EVERY term inside. First:   ${P.outer} × ${tm(m, L)} = ?`, answer: a1, wrongs: [ex([[k + m, P.L1]]), o ? ex([[k * m, L]]) : ex([[k * m, '']]), ex([[-k * m, P.L1]]), ex([[k * m + 1, P.L1]])],
        hint: `${Math.abs(k)} × ${m} = ${Math.abs(k * m)}${o ? `, and ${L} × ${L} = ${sq(L)}` : ''}.`, why: o ? `Numbers multiply numbers and letters multiply letters: ${L} × ${L} is ${sq(L)}, not 2${L}.` : `The numbers are MULTIPLIED, never added.`, resultText: a1 }),
      sStep({ key: tag + '2', prompt: `Now the second term inside. Keep its sign.   ${P.outer} × ${b < 0 ? `(${second})` : second} = ?`, answer: a2, wrongs: [ex([[-k * b, P.L0]]), ex([[k + b, P.L0]]), ex([[b, P.L0]]), ex([[k * b + 1, P.L0]])],
        hint: `${n2(k)} × ${n2(b)} = ${n2(k * b)}.`, why: `This is the term that gets forgotten, or added to by mistake. ${k < 0 || b < 0 ? (k * b > 0 ? 'A negative times a negative is positive.' : 'A negative times a positive is negative.') : 'It is a multiplication, like the first one.'}`, resultText: a2 }),
    ] };
  }
  const EXPANDS = ['num', 'coef', 'neg', 'letter', 'term', 'area', 'perim'];
  function algExpand(kind) {
    const kd = kind || pick(EXPANDS), L = pick(['x', 'y', 'a', 'n', 'p', 't']);
    if (kd === 'area' || kd === 'perim') {
      const m = rand(2, 5), b = rand(1, 6), w = rand(2, 6), len = ex([[m, 'x'], [b, '']]), thing = pick(['patio', 'lawn', 'poster', 'pool']);
      if (kd === 'area') {
        const E = expandSteps(w, '', m, 'x', b, '', 'e');
        return finish(`ex:area:${w},${len}`, `A rectangular ${thing} has length (${len}) metres and width ${w} metres. Write an expression for its area, in square metres. Expand any brackets.`, E.P.ans, [
          sStep({ key: 'set', prompt: `Area of a rectangle = length × width. Which expression is the area?`, answer: `${w}(${len})`, wrongs: [`${w} + ${len}`, `2(${len}) + ${2 * w}`, `${w}${len}`], hint: `Multiply the whole length by ${w}.`, why: `The bracket matters: ${w} multiplies the WHOLE length, both the ${tm(m, 'x')} and the ${b}. Without it, only one part would be multiplied.`, resultText: `${w}(${len})` }),
          ...E.steps,
          sStep({ key: 'ans', prompt: `Put the two parts together. What is the area?`, answer: E.P.ans, wrongs: [ex([[w * m, 'x'], [b, '']]), ex([[w * m, 'x'], [w + b, '']]), ex([[w + m, 'x'], [w * b, '']]), ex([[w * m, 'x'], [w * b + w, '']]), ex([[w * m + w, 'x'], [w * b, '']])], hint: `${ex([E.P.t1])} and ${ex([E.P.t2])}.`, why: `Both parts of the length have been multiplied by the width.`, resultText: `${E.P.ans} m²` }),
        ], [`Area = ${w}(${len})`, `= ${w} × ${tm(m, 'x')} + ${w} × ${b}`, `= ${E.P.ans}`]);
      }
      const ans = ex([[2 * m, 'x'], [2 * (b + w), '']]), sum = ex([[m, 'x'], [b + w, '']]);
      return finish(`ex:perim:${w},${len}`, `A rectangular ${thing} has length (${len}) metres and width ${w} metres. Write an expression for its perimeter, in metres. Expand any brackets and simplify.`, ans, [
        sStep({ key: 'sum', prompt: `Add one length and one width:   ${len} + ${w} = ?`, answer: sum, wrongs: [ex([[m + w, 'x'], [b, '']]), ex([[m, 'x'], [b * w, '']]), ex([[m + b + w, 'x']])], hint: `Only the numbers are like terms: ${b} + ${w} = ${b + w}.`, why: `${w} is a plain number, so it joins the ${b}. It cannot join the ${tm(m, 'x')}.`, resultText: sum }),
        sStep({ key: 'ans', prompt: `A rectangle has TWO lengths and TWO widths. Perimeter = 2(${sum}) = ?`, answer: ans, wrongs: [ex([[2 * m, 'x'], [b + w, '']]), sum, ex([[m, 'x'], [2 * (b + w), '']])], hint: `2 × ${tm(m, 'x')} = ${tm(2 * m, 'x')} and 2 × ${b + w} = ${2 * (b + w)}.`, why: `Doubling only the length, or stopping at one length plus one width, is the slip the follow-up sheet names. Both terms in the bracket are doubled.`, resultText: `${ans} m` }),
      ], [`Length + width = ${sum}`, `Perimeter = 2(${sum})`, `= ${ans}`]);
    }
    let k, o = '', m = 1, b;
    for (;;) {
      k = rand(2, 9); b = nz(-9, 9); m = 1; o = '';
      if (kd === 'coef') m = rand(2, 6);
      if (kd === 'neg') { k = -rand(2, 7); m = pick([1, 1, 2, 3]); }
      if (kd === 'letter') { k = 1; o = L; m = rand(1, 6); }
      if (kd === 'term') { k = rand(2, 6); o = L; m = rand(1, 5); }
      if (k + b !== 0 && k + b !== k * b && k + m !== k * m && Math.abs(b) !== 1) break;
    }
    const E = expandSteps(k, o, m, L, b, '', 'e'), P = E.P;
    const wrongs = [ex([P.t1, [b, P.L0 && !o ? P.L0 : '']]), ex([P.t1, [k + b, P.L0]]), ex([P.t1, [-k * b, P.L0]]), o ? ex([[k * m, L], [k * b, '']]) : ex([[k + m, P.L1], [k * b, P.L0]])];
    return finish(`ex:${kd}:${E.q}`, `Expand  ${E.q}`, P.ans, [...E.steps,
      sStep({ key: 'ans', prompt: `Put the two parts together.   ${E.q} = ?`, answer: P.ans, wrongs, hint: `${ex([P.t1])} and ${ex([P.t2])}.`, why: `Check by counting: two terms inside the bracket, so two terms in the answer.`, resultText: P.ans }),
    ], [E.q, `= ${k < 0 ? `(${P.outer})` : P.outer} × ${tm(m, L)} + ${k < 0 ? `(${P.outer})` : P.outer} × ${b < 0 ? `(${n2(b)})` : b}`, `= ${P.ans}`]);
  }

  const SIMPS = ['plus', 'minus', 'lead', 'two'];
  function algExpandSimplify(kind) {
    const kd = kind || pick(SIMPS), L = pick(['x', 'a', 'n', 'p', 't']);
    if (kd === 'lead') {
      let p, c, d; do { p = rand(2, 12); c = rand(2, 6); d = nz(-6, 6); } while (p - c * d === 0 || Math.abs(d) === 1 && c === p);
      const inner = ex([[1, L], [d, '']]), q = `${p} ${MI} ${c}(${inner})`, part = ex([[-c, L], [-c * d, '']]), ans = ex([[-c, L], [p - c * d, '']]);
      return finish(`xs:lead:${q}`, `Expand and simplify  ${q}`, ans, [
        sStep({ key: 'order', prompt: `${q}\nWhat has to be done first?`, answer: `Expand ${MI}${c}(${inner})`, wrongs: [`Work out ${p} ${MI} ${c} = ${p - c}`, `Add ${p} and ${d < 0 ? MI + Math.abs(d) : d}`, `Remove the bracket and change nothing`], hint: 'Multiplying comes before subtracting.', why: `${p} ${MI} ${c} is not allowed yet: the ${c} is multiplying the bracket, and multiplication is done before subtraction. Doing ${p} ${MI} ${c} first is the commonest wrong answer here.`, resultText: `expand first` }),
        sStep({ key: 'exp', prompt: `The bracket is multiplied by ${MI}${c}, sign included.   ${MI}${c}(${inner}) = ?`, answer: part, wrongs: [ex([[-c, L], [c * d, '']]), ex([[-c, L], [d, '']]), ex([[c, L], [c * d, '']])], hint: `${MI}${c} × ${L} = ${MI}${tm(c, L)} and ${MI}${c} × ${n2(d)} = ${n2(-c * d)}.`, why: `The minus sign belongs to the ${c} and goes to BOTH terms. ${d < 0 ? 'A negative times a negative is positive.' : 'So the second term turns negative as well.'}`, resultText: part }),
        sStep({ key: 'ans', prompt: `${p} ${-c < 0 ? MI : '+'} ${tm(c, L)} ${-c * d < 0 ? MI : '+'} ${Math.abs(c * d)}\nCollect the numbers.`, answer: ans, wrongs: [ex([[-c, L], [p + c * d, '']]), ex([[p - c, L], [-c * d, '']]), ex([[-c, L], [-c * d, '']])], hint: `${p} ${-c * d < 0 ? MI : '+'} ${Math.abs(c * d)} = ${n2(p - c * d)}.`, why: `Only the plain numbers are like terms. The ${L} term stays as it is.`, resultText: ans }),
      ], [q, `= ${p} ${MI} ${tm(c, L)} ${-c * d < 0 ? MI : '+'} ${Math.abs(c * d)}`, `= ${ans}`]);
    }
    let a, b, c, d, m = 1, pq = 1, M = '', s = kd === 'plus' ? 1 : -1, X, Y;
    for (;;) {
      a = rand(2, 7); c = rand(2, 6); b = nz(-7, 7); d = nz(-7, 7); m = 1; pq = 1; M = '';
      if (kd === 'two') { M = L === 'y' ? 'x' : 'y'; m = rand(1, 4); pq = rand(1, 4); s = pick([1, -1]); }
      if (kd === 'plus') { b = Math.abs(b); d = Math.abs(d); }
      X = a * m + s * c * pq; Y = a * b + s * c * d;
      if (X !== 0 && Y !== 0 && Math.abs(X) <= 30 && a * b - s * c * d !== Y) break;
    }
    const in1 = ex([[m, L], [b, M]]), in2 = ex([[pq, L], [d, M]]), q = `${a}(${in1}) ${s > 0 ? '+' : MI} ${c}(${in2})`;
    const e1 = ex([[a * m, L], [a * b, M]]), e2 = ex([[s * c * pq, L], [s * c * d, M]]), e2bad = ex([[s * c * pq, L], [c * d, M]]), ans = ex([[X, L], [Y, M]]);
    const join = (first, second) => first + (second.startsWith(MI) ? ` ${MI} ${second.slice(1)}` : ` + ${second}`);
    return finish(`xs:${kd}:${q}`, `Expand and simplify  ${q}`, ans, [
      sStep({ key: 'e1', prompt: `${q}\nExpand the first bracket.   ${a}(${in1}) = ?`, answer: e1, wrongs: [ex([[a * m, L], [b, M]]), ex([[a * m, L], [a + b, M]]), ex([[a * m, L], [-a * b, M]]), ex([[a + m, L], [a * b, M]])], hint: `${a} × ${tm(m, L)} = ${tm(a * m, L)} and ${a} × ${n2(b)}${M} = ${ex([[a * b, M]])}.`, why: `${a} multiplies both terms inside.`, resultText: e1 }),
      sStep({ key: 'e2', prompt: `Expand the second bracket${s < 0 ? `, and take the minus sign with the ${c}` : ''}.   ${s > 0 ? '' : MI}${c}(${in2}) = ?`, answer: e2, wrongs: [e2bad, ex([[s * c * pq, L], [d, M]]), ex([[-s * c * pq, L], [-s * c * d, M]]), ex([[s * c * pq, L], [s * c * d + 1, M]])], hint: `${n2(s * c)} × ${tm(pq, L)} = ${ex([[s * c * pq, L]])} and ${n2(s * c)} × ${n2(d)}${M} = ${ex([[s * c * d, M]])}.`, why: s < 0 ? `The minus in front of the bracket changes the sign of EVERY term that comes out of it. Changing only the first is the slip marked in the class book.` : `${c} multiplies both terms inside.`, resultText: e2 }),
      sStep({ key: 'ans', prompt: `${join(e1, e2)}\nCollect the like terms.`, answer: ans, wrongs: [ex([[X, L], [a * b - s * c * d, M]]), ex([[a * m - s * c * pq, L], [Y, M]]), ex([[X + Y, M ? L + M : L]]), ex([[X, L], [Y + 1, M]])], hint: `${L} terms: ${n2(a * m)} ${s * c * pq < 0 ? MI : '+'} ${Math.abs(c * pq)} = ${n2(X)}. ${M ? M + ' terms' : 'Numbers'}: ${n2(a * b)} ${s * c * d < 0 ? MI : '+'} ${Math.abs(c * d)} = ${n2(Y)}.`, why: `${M ? `${L} terms and ${M} terms` : `${L} terms and plain numbers`} are different kinds and stay apart. Each keeps the sign in front of it.`, resultText: ans }),
    ], [q, `= ${join(e1, e2)}`, `= ${ans}`]);
  }

  // ---- an expression from a sentence (textbook 10.1, Exercise 1)
  const NAMES = ['Sara', 'Omar', 'Lina', 'Yusuf', 'Maya', 'Adam', 'Noor', 'Zayd'];
  const THINGS = [['c', 'carrots'], ['p', 'plants'], ['s', 'stickers'], ['m', 'marbles'], ['b', 'books'], ['d', 'daffodils'], ['t', 'tokens']];
  const WORD_KINDS = ['more', 'fewer', 'gets', 'loses', 'twice', 'half', 'times', 'revmore', 'revhalf', 'rule', 'pay'];
  function algWords(kind) {
    const kd = kind || pick(WORD_KINDS), [A, B] = shuffle(NAMES.slice()).slice(0, 2), [l, th] = pick(THINGS), k = rand(3, 12), c = rand(2, 9);
    let text, right, wrongs, why;
    if (kd === 'more') { text = `${A} has ${l} ${th}. ${B} has ${k} more ${th} than ${A}. Write an expression for the number of ${th} ${B} has.`; right = `${l} + ${k}`; wrongs = [`${k}${l}`, `${l} − ${k}`, `${k} − ${l}`]; why = `“${k} more than” means add ${k} to what ${A} has: ${l} + ${k}. (${k}${l} would be ${k} TIMES as many.)`; }
    else if (kd === 'fewer') { text = `${A} has ${l} ${th}. ${B} has ${k} fewer ${th} than ${A}. Write an expression for the number of ${th} ${B} has.`; right = `${l} − ${k}`; wrongs = [`${k} − ${l}`, `${l} + ${k}`, `${l}/${k}`]; why = `“${k} fewer than ${A}” starts from ${A}'s ${l} and takes ${k} away: ${l} − ${k}. The order matters: ${k} − ${l} is a different number.`; }
    else if (kd === 'gets') { text = `${A} has ${l} ${th}. ${B} gives ${A} ${k} more. Write an expression for the number of ${th} ${A} has now.`; right = `${l} + ${k}`; wrongs = [`${k}${l}`, `${l} − ${k}`, `${l}/${k}`]; why = `${A} starts with ${l} and gains ${k}: ${l} + ${k}.`; }
    else if (kd === 'loses') { text = `${A} has ${l} ${th}. ${B} takes ${k} of them. Write an expression for the number of ${th} ${A} has now.`; right = `${l} − ${k}`; wrongs = [`${k} − ${l}`, `${l} + ${k}`, `${k}${l}`]; why = `${A} starts with ${l} and loses ${k}: ${l} − ${k}.`; }
    else if (kd === 'twice') { text = `${A} owns ${l} ${th}. ${B} owns twice as many ${th} as ${A}. Write an expression for the number ${B} owns.`; right = `2${l}`; wrongs = [`${l} + 2`, `${l}²`, `${l}/2`]; why = `“Twice as many” means 2 times: 2 × ${l} = 2${l}. (${l}² would be ${l} × ${l}.)`; }
    else if (kd === 'half') { text = `${A} has ${l} ${th}. ${A} gives half of them to ${B}. Write an expression for the number ${A} gives away.`; right = `${l}/2`; wrongs = [`2${l}`, `${l} − 2`, `2/${l}`]; why = `Half of something is that thing divided by 2, and a division is written as a fraction: ${l}/2.`; }
    else if (kd === 'times') { text = `A box holds ${l} ${th}. Write an expression for the number of ${th} in ${k} boxes.`; right = `${k}${l}`; wrongs = [`${l} + ${k}`, `${l}/${k}`, `${l}${k}`]; why = `${k} boxes of ${l} each is ${k} × ${l}, written ${k}${l} with the number in front.`; }
    else if (kd === 'revmore') { text = `${A} has ${k} ${th}, which is ${l} more than ${B} has. Write an expression for the number of ${th} ${B} has.`; right = `${k} − ${l}`; wrongs = [`${k} + ${l}`, `${l} − ${k}`, `${k}${l}`]; why = `Read it slowly: ${A} is the one with MORE. So ${B} has ${l} fewer than ${A}'s ${k}: ${k} − ${l}. The word “more” is in the sentence, but the answer is a subtraction.`; }
    else if (kd === 'revhalf') { text = `${A} spends ${l} minutes on homework, which is half as long as ${B} spends. Write an expression for the number of minutes ${B} spends.`; right = `2${l}`; wrongs = [`${l}/2`, `${l} + 2`, `${l} − 2`]; why = `${A}'s time is HALF of ${B}'s, so ${B}'s time is double ${A}'s: 2${l}. The word “half” is in the sentence, but the answer is a doubling.`; }
    else if (kd === 'rule') { text = `${A} plants ${l} bulbs. To find the number of flowers to expect, multiply the number of bulbs by ${c} and then add ${k}. Write an expression for the number of flowers.`; right = `${c}${l} + ${k}`; wrongs = [`${c}(${l} + ${k})`, `${k}${l} + ${c}`, `${l} + ${c + k}`]; why = `Follow the order of the instructions. Multiply by ${c} first: ${c}${l}. Then add ${k}: ${c}${l} + ${k}. Brackets, ${c}(${l} + ${k}), would mean the adding was done first.`; }
    else { const h = 'h', F = rand(10, 30), r = rand(5, 12); text = `${A} has £${F}. ${A} then works for ${h} hours and is paid £${r} for each hour. Write an expression for the money, in pounds, that ${A} has now.`; right = `${r}${h} + ${F}`; wrongs = [`${F}${h} + ${r}`, `${r + F}${h}`, `${h} + ${r + F}`]; why = `£${r} for each of ${h} hours is ${r} × ${h} = ${r}${h}. The £${F} was there already, once, so it is added on: ${r}${h} + ${F}.`; }
    return finish(`wd:${kd}:${text}`, text, right, [sStep({ key: 'expr', prompt: 'Which expression is it?', answer: right, wrongs, hint: why, why })], [`= ${right}`]);
  }

  // ============================================================ LI2: collecting like terms
  // The five tiers are algebra1.js's. Two things change for Year 7, both in the last step:
  //   · a one-term answer (9a) is CHOSEN, among the slips that really happen. Built from
  //     cards it gave itself away, because the only useful card was the answer.
  //   · a two-term answer joined by + is accepted in either order: 7x + 13p is as right
  //     as 13p + 7x, and an exam must not mark it wrong.
  function algCollect(tier) {
    const p = T().collectLikeTerms(tier), last = p.steps[p.steps.length - 1], ans = String(p.answer), m = ans.match(/^(−?)(\d*)([a-z])$/);
    let fin;
    if (m) {
      const l = m[3], c = (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1), tm = (v) => (v === 1 ? l : v === -1 ? MI + l : n2(v) + l);
      const coefs = (p.given.replace(/^Simplify\s+/, '').match(/[+−]?\s*\d*[a-z]/g) || []).map((t) => { const q = t.replace(/\s/g, '').match(/^([+−]?)(\d*)/); return (q[1] === MI ? -1 : 1) * (q[2] ? +q[2] : 1); });
      const abs = coefs.reduce((a, b) => a + Math.abs(b), 0);
      fin = sStep({ key: 'write', prompt: 'Write the simplified expression.', answer: ans, wrongs: [abs !== c ? tm(abs) : '', n2(c), `${ans}²`, tm(c + 1), tm(c - 1 || c + 2)].filter((w) => w && w !== ans),
        hint: `Add up the numbers in front, signs included: ${ans}.`, why: `Every term is a number of ${l}'s, so they collapse into one term. The letter stays exactly as it is: no ${l}², and the ${l} does not disappear. A minus sign belongs to the term that follows it.`, resultText: ans });
      fin.longWay = last.longWay;
    } else {
      const parts = ans.split(/\s+/), plusOnly = parts.every((x, i) => i % 2 === 0 || x === '+') && !ans.startsWith(MI), key = parts.filter((x, i) => i % 2 === 0).sort().join('|');
      fin = Object.assign({}, last, { distractors: [...new Set([...(last.distractors || []), plusOnly ? MI : '+'])],
        check: (raw) => {
          const got = String(raw).replace(/\s+/g, ' ').trim(), g = got.split(' ');
          if (got === ans) return { correct: true };
          if (plusOnly && g.length === parts.length && g.every((x, i) => i % 2 === 0 || x === '+') && g.filter((x, i) => i % 2 === 0).sort().join('|') === key) return { correct: true };
          if (parts.length === 3 && parts[1] === '+' && ans.startsWith(MI) && got === `${parts[2]} − ${parts[0].slice(1)}`) return { correct: true };   // −2x + 7b written 7b − 2x
          return last.check(raw);
        } });
    }
    fin.isAnswer = true;
    return Object.assign({}, p, { subject: SUBJ, steps: [...p.steps.slice(0, -1), fin] });
  }

  // ============================================================ LI3: substitution
  // one letter, one formula (Exercise 1, Q1 and Q4)
  function subOne() {
    const x = rand(2, 12), k = rand(2, 9), c = rand(1, 12), kind = pick(['x+k', 'x-k', 'k-x', 'kx', 'kx+c', 'kx-c', 'x/k']);
    if (kind === 'kx' && x === 2 && k === 2) return subOne();          // 2 × 2 = 2 + 2 would make a wrong option right
    const X = kind === 'x/k' ? x * k : kind === 'x-k' ? x + k : x, K = kind === 'k-x' ? x + k + rand(0, 6) : k;
    const rhs = { 'x+k': `x + ${K}`, 'x-k': `x − ${K}`, 'k-x': `${K} − x`, kx: `${K}x`, 'kx+c': `${K}x + ${c}`, 'kx-c': `${K}x − ${c}`, 'x/k': `x/${K}` }[kind];
    const given = `y = ${rhs}.  Find the value of y when x = ${X}.`;
    if (kind === 'kx+c' || kind === 'kx-c') {
      const t = K * X, y = kind === 'kx+c' ? t + c : t - c, op = kind === 'kx+c' ? '+' : MI;
      return finish(`s1:${rhs}:${X}`, given, y, [
        nStep({ key: 'mul', prompt: `${K}x means ${K} × x. Put ${X} in place of x: ${K} × ${X} = ?`, answer: t, wrongs: [K + X, K * 10 + X, t + K], expr: `${K} × ${X}`,
          hint: `${K} × ${X} = ${t}.`, why: `Substituting means swapping the letter for its number. ${K}x is ${K} TIMES x, so it becomes ${K} × ${X}. It is not the two digits side by side (${K}${X}).`, resultText: `${K}x = ${t}` }),
        nStep({ key: 'ans', prompt: `Now finish: ${t} ${op} ${c} = ?`, answer: y, wrongs: [kind === 'kx+c' ? t - c : t + c, K * (X + c), y + K], expr: `${t} ${op} ${c}`,
          hint: `${t} ${op} ${c} = ${y}.`, why: `Multiplying comes before adding and subtracting, so the ${K} × ${X} was done first and the ${c} is dealt with last.`, resultText: `y = ${y}` }),
      ], [`y = ${rhs}`, `= ${K} × ${X} ${op} ${c}`, `= ${t} ${op} ${c}`, `= ${y}`]);
    }
    const y = { 'x+k': X + K, 'x-k': X - K, 'k-x': K - X, kx: K * X, 'x/k': X / K }[kind];
    const shown = { 'x+k': `${X} + ${K}`, 'x-k': `${X} − ${K}`, 'k-x': `${K} − ${X}`, kx: `${K} × ${X}`, 'x/k': `${X} ÷ ${K}` }[kind];
    // a wrong way of putting the number in must not happen to give the right value (4 − 2 and 4 ÷ 2)
    if ([X * K, X + K, X - K, K - X, X * (K + 1)].filter((w) => w === y).length > (kind === 'x/k' ? 0 : 1)) return subOne();
    const trap = { 'x+k': X * K, 'x-k': K - X, 'k-x': X - K, kx: K + X, 'x/k': X * K }[kind];
    return finish(`s1:${rhs}:${X}`, given, y, [
      sStep({ key: 'put', prompt: `Put ${X} in place of x. What does ${rhs} become?`, answer: shown, wrongs: [{ 'x+k': `${X} × ${K}`, 'x-k': `${K} − ${X}`, 'k-x': `${X} − ${K}`, kx: `${K} + ${X}`, 'x/k': `${K} ÷ ${X}` }[kind], { kx: `${K}${X}`, 'x/k': `${X} − ${K}` }[kind] || `${X}${K}`, `${X} × ${K + 1}`],
        hint: `${rhs} with x = ${X} is ${shown}.`, why: kind === 'kx' ? `${K}x means ${K} × x. With x = ${X} that is ${K} × ${X}, not the digits ${K} and ${X} written side by side.` : kind === 'x/k' ? `x/${K} means x ÷ ${K}: the top of the fraction is divided by the bottom.` : `Only the letter changes. Everything else in the expression, and its order, stays exactly as it was.`, resultText: shown }),
      nStep({ key: 'ans', prompt: `${shown} = ?`, answer: y, wrongs: [trap, y + 1, y - 1], expr: shown, hint: `${shown} = ${y}.`, why: `Once the letter has gone, what is left is ordinary arithmetic.`, resultText: `y = ${y}` }),
    ], [`y = ${rhs}`, `= ${shown}`, `= ${y}`]);
  }

  // the power belongs to ONE letter (Exercise 1, Q7)
  function subPowers() {
    const m = rand(2, 6), n = rand(2, 5), kind = pick(['mn2', 'm-n2', 'km2', 'n2+n', 'm(m-n)', 'm2+n2']);
    const head = `If m = ${m} and n = ${n}, find the value of  `;
    if (kind === 'm(m-n)') {
      const M2 = n + rand(1, 5), d = M2 - n, v = M2 * d;
      return finish(`sp:m(m-n):${M2},${n}`, `If m = ${M2} and n = ${n}, find the value of  m(m − n)`, v, [
        nStep({ key: 'br', prompt: `Brackets first. m − n = ${M2} − ${n} = ?`, answer: d, wrongs: [M2 + n, M2 * n], expr: `${M2} − ${n}`, hint: `${M2} − ${n} = ${d}.`, why: `BIDMAS still rules when letters turn into numbers: the bracket is worked out before anything outside it.`, resultText: `(m − n) = ${d}` }),
        nStep({ key: 'ans', prompt: `m(m − n) means m × (m − n). So ${M2} × ${d} = ?`, answer: v, wrongs: [M2 + d, M2 * M2 - n, v + M2], expr: `${M2} × ${d}`, hint: `${M2} × ${d} = ${v}.`, why: `A letter written against a bracket multiplies the bracket. A different order, ${M2} × ${M2} − ${n} = ${M2 * M2 - n}, gives a different answer: the bracket is there to say “subtract first”.`, resultText: `m(m − n) = ${v}` }),
      ], [`m(m − n)`, `= ${M2} × (${M2} − ${n})`, `= ${M2} × ${d}`, `= ${v}`]);
    }
    const sqL = kind === 'km2' || kind === 'm2+n2' ? 'm' : 'n', sqV = sqL === 'm' ? m : n, sq = sqV * sqV;
    const s1 = (extra) => nStep({ key: 'sq', prompt: `Powers first. ${sqL}² = ${sqV} × ${sqV} = ?`, answer: sq, wrongs: [sqV * 2, sq + sqV, sqV + 2], expr: `${sqV} × ${sqV}`, hint: `${sqV} × ${sqV} = ${sq}.`,
      why: `${sqL}² means ${sqL} × ${sqL}, not ${sqL} × 2. ${extra}`, resultText: `${sqL}² = ${sq}` });
    if (kind === 'mn2') {
      const v = m * sq;
      return finish(`sp:mn2:${m},${n}`, head + 'mn²', v, [s1(`In mn² the little 2 sits on the n only, so only n is squared.`),
        nStep({ key: 'ans', prompt: `mn² means m × n². So ${m} × ${sq} = ?`, answer: v, wrongs: [(m * n) * (m * n), m * n * 2, m + sq], expr: `${m} × ${sq}`, hint: `${m} × ${sq} = ${v}.`, why: `Squaring the whole of mn would give ${(m * n) * (m * n)}: that is (mn)², with brackets. Without brackets the power touches only the letter it is written on.`, resultText: `mn² = ${v}` })],
      ['mn²', `= ${m} × ${n}²`, `= ${m} × ${sq}`, `= ${v}`]);
    }
    if (kind === 'm-n2') {
      const M2 = sq + rand(1, 9), v = M2 - sq;
      return finish(`sp:m-n2:${M2},${n}`, `If m = ${M2} and n = ${n}, find the value of  m − n²`, v, [s1(`The power is done before the subtraction.`),
        nStep({ key: 'ans', prompt: `Now m − n² = ${M2} − ${sq} = ?`, answer: v, wrongs: [(M2 - n) * (M2 - n), M2 - 2 * n, M2 + sq], expr: `${M2} − ${sq}`, hint: `${M2} − ${sq} = ${v}.`, why: `Subtracting first and squaring afterwards would be (m − n)², a different expression. Powers come before subtraction.`, resultText: `m − n² = ${v}` })],
      ['m − n²', `= ${M2} − ${n}²`, `= ${M2} − ${sq}`, `= ${v}`]);
    }
    if (kind === 'km2') {
      const k = rand(2, 5), v = k * sq;
      return finish(`sp:km2:${k},${m}`, `If m = ${m}, find the value of  ${k}m²`, v, [s1(`In ${k}m² the power sits on the m only: the ${k} is not squared.`),
        nStep({ key: 'ans', prompt: `${k}m² means ${k} × m². So ${k} × ${sq} = ?`, answer: v, wrongs: [(k * m) * (k * m), k * m * 2, k + sq], expr: `${k} × ${sq}`, hint: `${k} × ${sq} = ${v}.`, why: `Multiplying first and squaring afterwards gives (${k} × ${m})² = ${(k * m) * (k * m)}, which is (${k}m)². Powers before multiplying.`, resultText: `${k}m² = ${v}` })],
      [`${k}m²`, `= ${k} × ${m}²`, `= ${k} × ${sq}`, `= ${v}`]);
    }
    if (kind === 'n2+n') {
      const v = sq + n;
      return finish(`sp:n2+n:${n}`, `If n = ${n}, find the value of  n² + n`, v, [s1(`n² and n are different terms: one is squared, the other is not.`),
        nStep({ key: 'ans', prompt: `n² + n = ${sq} + ${n} = ?`, answer: v, wrongs: [sq * n, 3 * n, sq + sq], expr: `${sq} + ${n}`, hint: `${sq} + ${n} = ${v}.`, why: `Each n is replaced by ${n}. The first one is squared and the second is not.`, resultText: `n² + n = ${v}` })],
      ['n² + n', `= ${n}² + ${n}`, `= ${sq} + ${n}`, `= ${v}`]);
    }
    const nsq = n * n, v = sq + nsq;
    return finish(`sp:m2+n2:${m},${n}`, head + 'm² + n²', v, [s1(`Each letter is squared on its own.`),
      nStep({ key: 'sq2', prompt: `And n² = ${n} × ${n} = ?`, answer: nsq, wrongs: [n * 2, nsq + n], expr: `${n} × ${n}`, hint: `${n} × ${n} = ${nsq}.`, why: `Same again for the second letter: n² is n × n.`, resultText: `n² = ${nsq}` }),
      nStep({ key: 'ans', prompt: `m² + n² = ${sq} + ${nsq} = ?`, answer: v, wrongs: [(m + n) * (m + n), 2 * (m + n), v + m], expr: `${sq} + ${nsq}`, hint: `${sq} + ${nsq} = ${v}.`, why: `Adding first and squaring afterwards, (m + n)² = ${(m + n) * (m + n)}, is not the same thing. Square each one, then add.`, resultText: `m² + n² = ${v}` })],
    ['m² + n²', `= ${m}² + ${n}²`, `= ${sq} + ${nsq}`, `= ${v}`]);
  }

  // real formulas (Exercise 1, Q5, Q8, Q15, Q18, Q19)
  function subFormula(kind) {
    const kd = kind || pick(['v', 'v', 'A', 'P', 'S', 'f', 's']);
    if (kd === 'v') {
      const u = rand(2, 15), a = rand(2, 9), t = rand(2, 9), at = a * t, v = u + at;
      return finish(`sf:v:${u},${a},${t}`, `Use the formula v = u + at to find v when u = ${u}, a = ${a} and t = ${t}.`, v, [
        nStep({ key: 'at', prompt: `at means a × t. Do the multiplying first: ${a} × ${t} = ?`, answer: at, wrongs: [a + t, (u + a) * t, at + a], expr: `${a} × ${t}`, hint: `${a} × ${t} = ${at}.`, why: `Two letters side by side are multiplied, and multiplying comes before adding. Adding u and a first, then multiplying, gives ${(u + a) * t}: wrong, because there are no brackets asking for it.`, resultText: `at = ${at}` }),
        nStep({ key: 'ans', prompt: `Now v = u + at = ${u} + ${at} = ?`, answer: v, wrongs: [(u + a) * t, u * at, v + a], expr: `${u} + ${at}`, hint: `${u} + ${at} = ${v}.`, why: `Each letter has been swapped for its own number, and the sum is finished in BIDMAS order.`, resultText: `v = ${v}` }),
      ], ['v = u + at', `= ${u} + ${a} × ${t}`, `= ${u} + ${at}`, `= ${v}`]);
    }
    if (kd === 'A') {
      const b = rand(3, 12), h = 2 * rand(2, 6), bh = b * h, A = bh / 2;
      return finish(`sf:A:${b},${h}`, `Use the formula A = ½bh to find the area A of a triangle with base b = ${b} and height h = ${h}.`, A, [
        nStep({ key: 'bh', prompt: `bh means b × h: ${b} × ${h} = ?`, answer: bh, wrongs: [b + h, bh + b, bh / 2], expr: `${b} × ${h}`, hint: `${b} × ${h} = ${bh}.`, why: `½bh is three things multiplied: ½ × b × h. They can be done in any order, and b × h first keeps the numbers whole.`, resultText: `bh = ${bh}` }),
        nStep({ key: 'ans', prompt: `Now the ½: half of ${bh} = ?`, answer: A, wrongs: [bh * 2, bh, A + b], expr: `${bh} ÷ 2`, hint: `${bh} ÷ 2 = ${A}.`, why: `Multiplying by ½ is the same as dividing by 2.`, resultText: `A = ${A}` }),
      ], ['A = ½bh', `= ½ × ${b} × ${h}`, `= ½ × ${bh}`, `= ${A}`]);
    }
    if (kd === 'P') {
      const l = rand(4, 15), w = rand(2, 9), s = l + w, P = 2 * s;
      return finish(`sf:P:${l},${w}`, `Use the formula P = 2(l + w) to find P when l = ${l} and w = ${w}.`, P, [
        nStep({ key: 'br', prompt: `Brackets first: l + w = ${l} + ${w} = ?`, answer: s, wrongs: [l * w, 2 * l + w, s + 2], expr: `${l} + ${w}`, hint: `${l} + ${w} = ${s}.`, why: `The bracket is worked out before the 2 outside it multiplies anything.`, resultText: `(l + w) = ${s}` }),
        nStep({ key: 'ans', prompt: `2(l + w) means 2 × the bracket: 2 × ${s} = ?`, answer: P, wrongs: [2 * l + w, s + 2, l * w], expr: `2 × ${s}`, hint: `2 × ${s} = ${P}.`, why: `A number against a bracket multiplies ALL of it. Doubling only the l gives ${2 * l + w}, which is the mistake the bracket is there to prevent.`, resultText: `P = ${P}` }),
      ], ['P = 2(l + w)', `= 2 × (${l} + ${w})`, `= 2 × ${s}`, `= ${P}`]);
    }
    if (kd === 'S') {
      const n = pick([4, 5, 6, 7, 8, 9, 10, 12, 20]), n1 = n + 1, pr = n * n1, S = pr / 2;
      return finish(`sf:S:${n}`, `The sum of the whole numbers from 1 to n is given by the formula S = ½n(n + 1). Find S when n = ${n}.`, S, [
        nStep({ key: 'br', prompt: `Brackets first: n + 1 = ${n} + 1 = ?`, answer: n1, wrongs: [n, n * 2, n + 2], expr: `${n} + 1`, hint: `${n} + 1 = ${n1}.`, why: `The bracket comes first, even when it is as small as this one.`, resultText: `(n + 1) = ${n1}` }),
        nStep({ key: 'pr', prompt: `n(n + 1) means n × the bracket: ${n} × ${n1} = ?`, answer: pr, wrongs: [n + n1, n * n + 1, pr + n], expr: `${n} × ${n1}`, hint: `${n} × ${n1} = ${pr}.`, why: `The letter against the bracket multiplies it.`, resultText: `n(n + 1) = ${pr}` }),
        nStep({ key: 'ans', prompt: `Finally the ½: half of ${pr} = ?`, answer: S, wrongs: [pr * 2, pr, S + n], expr: `${pr} ÷ 2`, hint: `${pr} ÷ 2 = ${S}.`, why: `Multiplying by ½ halves it. (Check with a small one: 1 + 2 + 3 + 4 = 10, and ½ × 4 × 5 = 10.)`, resultText: `S = ${S}` }),
      ], ['S = ½n(n + 1)', `= ½ × ${n} × (${n} + 1)`, `= ½ × ${n} × ${n1}`, `= ½ × ${pr}`, `= ${S}`]);
    }
    if (kd === 'f') {
      const c = pick([5, 10, 15, 20, 25, 30, 35, 40, 100]), t = 1.8 * c, tt = Math.round(t), f = tt + 32;
      return finish(`sf:f:${c}`, `The formula f = 1.8c + 32 changes a temperature in degrees Celsius (c) into degrees Fahrenheit (f). Find f when c = ${c}.`, f, [
        nStep({ key: 'mul', prompt: `1.8c means 1.8 × c. So 1.8 × ${c} = ?  (18 × ${c} = ${18 * c}, then ÷ 10)`, answer: tt, wrongs: [18 * c, tt + 32, c + 2], expr: `1.8 × ${c}`, hint: `18 × ${c} = ${18 * c}, and ${18 * c} ÷ 10 = ${tt}.`, why: `The number in front of the letter multiplies it, decimal or not. Without a calculator, work out 18 × ${c} and divide by 10.`, resultText: `1.8c = ${tt}` }),
        nStep({ key: 'ans', prompt: `Now add the 32: ${tt} + 32 = ?`, answer: f, wrongs: [Math.round(1.8 * (c + 32)), tt - 32, f + 10], expr: `${tt} + 32`, hint: `${tt} + 32 = ${f}.`, why: `Multiply before you add. Adding 32 to the ${c} first would be 1.8(c + 32), a different formula.`, resultText: `f = ${f}` }),
      ], ['f = 1.8c + 32', `= 1.8 × ${c} + 32`, `= ${tt} + 32`, `= ${f}`]);
    }
    const u = rand(2, 9), a = 2 * rand(1, 4), t = rand(2, 5), ut = u * t, t2 = t * t, half = a * t2 / 2, s = ut + half;
    return finish(`sf:s:${u},${a},${t}`, `Use the formula s = ut + ½at² to find s when u = ${u}, a = ${a} and t = ${t}.`, s, [
      nStep({ key: 'ut', prompt: `Take it one term at a time. ut = ${u} × ${t} = ?`, answer: ut, wrongs: [u + t, ut + u], expr: `${u} × ${t}`, hint: `${u} × ${t} = ${ut}.`, why: `The formula has two terms joined by a +. Each is worked out on its own, and they are added at the very end.`, resultText: `ut = ${ut}` }),
      nStep({ key: 'sq', prompt: `In the second term, the power first: t² = ${t} × ${t} = ?`, answer: t2, wrongs: [t * 2, t2 + t], expr: `${t} × ${t}`, hint: `${t} × ${t} = ${t2}.`, why: `Only the t is squared. The a and the ½ are not.`, resultText: `t² = ${t2}` }),
      nStep({ key: 'half', prompt: `½at² = ½ × ${a} × ${t2}. Half of ${a} is ${a / 2}, so ${a / 2} × ${t2} = ?`, answer: half, wrongs: [a * t2, half + t2, (a * t) * (a * t) / 2], expr: `${a / 2} × ${t2}`, hint: `${a / 2} × ${t2} = ${half}.`, why: `Three numbers multiplied can be taken in any order, and halving the ${a} first keeps it easy.`, resultText: `½at² = ${half}` }),
      nStep({ key: 'ans', prompt: `Add the two terms: ${ut} + ${half} = ?`, answer: s, wrongs: [ut * half, s + t, s - u], expr: `${ut} + ${half}`, hint: `${ut} + ${half} = ${s}.`, why: `Adding comes last, after every power and every multiplication.`, resultText: `s = ${s}` }),
    ], ['s = ut + ½at²', `= ${u} × ${t} + ½ × ${a} × ${t}²`, `= ${ut} + ½ × ${a} × ${t2}`, `= ${ut} + ${half}`, `= ${s}`]);
  }

  // ============================================================ ten guided problems
  function pTotal() {
    const [A, B] = shuffle(NAMES.slice()).slice(0, 2), [l, th] = pick(THINGS), k = pick([2, 3, 4]), word = { 2: 'twice', 3: 'three times', 4: 'four times' }[k];
    return finish(`ap:tot:${k}:${l}`, `${A} owns ${l} ${th}. ${B} owns ${word} as many ${th} as ${A}. Write an expression, in its simplest form, for the number of ${th} they own in total.`, `${k + 1}${l}`, [
      sStep({ key: 'b', prompt: `Start with ${B}. “${word[0].toUpperCase() + word.slice(1)} as many as ${A}” is…`, answer: `${k}${l}`, wrongs: [`${l} + ${k}`, `${l}/${k}`, k === 2 ? `${l}²` : `${l}³`], hint: `${k} × ${l} = ${k}${l}.`, why: `${word[0].toUpperCase() + word.slice(1)} as many means multiply by ${k}.`, resultText: `${B} owns ${k}${l}` }),
      sStep({ key: 'ans', prompt: `In total: ${l} + ${k}${l}. Collect the like terms.`, answer: `${k + 1}${l}`, wrongs: [`${k}${l}²`, `${k}${l}`, `${k + 1}${l}²`], hint: `${l} is 1${l}. 1${l} + ${k}${l} = ${k + 1}${l}.`, why: `A letter on its own is ONE of that letter: ${l} = 1${l}. One lot and ${k} lots make ${k + 1} lots. The letter itself does not change, so there is no ${l}².`, resultText: `${k + 1}${l}` }),
    ], [`total = ${l} + ${k}${l}`, `= ${k + 1}${l}`], 'The answer is an expression.');
  }
  function pGive() {
    const [A, B] = shuffle(NAMES.slice()).slice(0, 2), [l, th] = pick(THINGS), g = rand(2, 6);
    return finish(`ap:give:${g}:${l}`, `${A} owns ${l} ${th} and ${B} owns twice as many as ${A}. They EACH give away ${g} ${th}. Write an expression, in its simplest form, for the number of ${th} they now own in total.`, `3${l} − ${2 * g}`, [
      sStep({ key: 'a', prompt: `${A} had ${l} and gives away ${g}. ${A} now has…`, answer: `${l} − ${g}`, wrongs: [`${g} − ${l}`, `${l} + ${g}`, `${g}${l}`], hint: `${l} − ${g}.`, why: `Giving away is a subtraction from what ${A} had.`, resultText: `${A}: ${l} − ${g}` }),
      sStep({ key: 'b', prompt: `${B} had twice as many, 2${l}, and also gives away ${g}. ${B} now has…`, answer: `2${l} − ${g}`, wrongs: [`2${l} − ${2 * g}`, `${l} − ${g}`, `2${l} + ${g}`], hint: `2${l} − ${g}.`, why: `${B} gives away ${g}, the same number as ${A}, not twice as many.`, resultText: `${B}: 2${l} − ${g}` }),
      sStep({ key: 'ans', prompt: `Total: ${l} − ${g} + 2${l} − ${g}. Collect the like terms.`, answer: `3${l} − ${2 * g}`, wrongs: [`3${l} − ${g}`, `3${l}`, `2${l} − ${2 * g}`, `3${l} + ${2 * g}`], hint: `Letters: ${l} + 2${l} = 3${l}. Numbers: −${g} − ${g} = −${2 * g}.`, why: `The letter terms go together and the plain numbers go together. ${g} is taken away twice, so ${2 * g} is taken away altogether.`, resultText: `3${l} − ${2 * g}` }),
    ], [`${A}: ${l} − ${g}    ${B}: 2${l} − ${g}`, `total = ${l} − ${g} + 2${l} − ${g}`, `= 3${l} − ${2 * g}`], 'The answer is an expression.');
  }
  const HIRE = [['hire a boat', 'hour', 'h'], ['hire a bike', 'hour', 'h'], ['park a car', 'hour', 'h'], ['ride in a taxi', 'kilometre', 'k'], ['rent a bouncy castle', 'hour', 'h']];
  const hireSteps = (r, F, l, unit) => [
    sStep({ key: 'var', prompt: `£${r} for EACH ${unit}. What do ${l} ${unit}s cost, in pounds?`, answer: `${r}${l}`, wrongs: [`${r} + ${l}`, `${l}/${r}`, `${l}${r}`], hint: `${r} × ${l} = ${r}${l}.`, why: `The same £${r} is paid ${l} times over, so it is ${r} × ${l}, written ${r}${l}.`, resultText: `${l} ${unit}s cost ${r}${l}` }),
    sStep({ key: 'form', prompt: `The fixed charge of £${F} is paid once, whatever ${l} is. Which formula gives the total cost C?`, answer: `C = ${r}${l} + ${F}`, wrongs: [`C = ${F}${l} + ${r}`, `C = ${r + F}${l}`, `C = ${r}${l}`, `C = ${l} + ${r + F}`], hint: `C = ${r}${l} + ${F}.`, why: `Only the hourly part grows with ${l}. The £${F} is added once. ${r + F}${l} would charge the fixed fee again for every ${unit}.`, resultText: `C = ${r}${l} + ${F}` }),
  ];
  function pFormulaWrite() {
    const [what, unit, l] = pick(HIRE), r = rand(3, 9), F = 5 * rand(2, 6);
    return finish(`ap:fw:${r},${F},${l}`, `It costs £${r} for each ${unit} to ${what}, plus a fixed charge of £${F}. Write a formula for the total cost in pounds, C, for ${l} ${unit}s.`, `C = ${r}${l} + ${F}`,
      hireSteps(r, F, l, unit), [`cost of ${l} ${unit}s = ${r}${l}`, `C = ${r}${l} + ${F}`], 'The answer is a formula: it starts “C =”.');
  }
  function pFormulaUse() {
    const [what, unit, l] = pick(HIRE), r = rand(3, 9), F = 5 * rand(2, 6), H = rand(3, 9), t = r * H, C = t + F;
    return finish(`ap:fu:${r},${F},${H}`, `It costs £${r} for each ${unit} to ${what}, plus a fixed charge of £${F}. Find the total cost, in pounds, for ${H} ${unit}s.`, C, [
      ...hireSteps(r, F, l, unit),
      nStep({ key: 'mul', prompt: `Now use it with ${l} = ${H}. ${r}${l} = ${r} × ${H} = ?`, answer: t, wrongs: [r + H, (r + F) * H, t + r], expr: `${r} × ${H}`, hint: `${r} × ${H} = ${t}.`, why: `Substitute the number of ${unit}s for the letter.`, resultText: `${r}${l} = ${t}` }),
      nStep({ key: 'ans', prompt: `C = ${t} + ${F} = ?`, answer: C, wrongs: [(r + F) * H, t, C + r], expr: `${t} + ${F}`, hint: `${t} + ${F} = ${C}.`, why: `The fixed charge is added once at the end.`, resultText: `C = £${C}` }),
    ], [`C = ${r}${l} + ${F}`, `= ${r} × ${H} + ${F}`, `= ${t} + ${F}`, `= ${C}`], 'Answer in pounds.');
  }
  function pTriPerim() {
    const a = rand(1, 7), k = pick([2, 3]);
    return finish(`ap:tri:${a},${k}`, `The three sides of a triangle are x cm, (x + ${a}) cm and ${k}x cm. Write an expression, in its simplest form, for the perimeter of the triangle.`, `${k + 2}x + ${a}`, [
      sStep({ key: 'what', prompt: 'How do you find a perimeter?', answer: 'Add all the sides', wrongs: ['Multiply all the sides', 'Add two sides and double', 'Multiply the base by the height'], hint: 'The perimeter is the distance all the way round: add every side.', why: 'Perimeter means the total length of the edge. Multiplying sides belongs to area.', resultText: `x + (x + ${a}) + ${k}x` }),
      nStep({ key: 'xs', prompt: `x + x + ${a} + ${k}x. Count the x-terms: 1 + 1 + ${k} = ?`, answer: k + 2, wrongs: [k, k + 1, 2 * k], expr: `1 + 1 + ${k}`, hint: `1 + 1 + ${k} = ${k + 2}.`, why: `An x on its own is 1x. Only the x-terms are counted here: the ${a} is a plain number and stays out of it.`, resultText: `${k + 2}x` }),
      sStep({ key: 'ans', prompt: 'Write the perimeter.', answer: `${k + 2}x + ${a}`, wrongs: [`${k + 2 + a}x`, `${k + 2}x`, `${k}x² + ${a}`, `${k + 1}x + ${a}`], hint: `${k + 2}x + ${a}.`, why: `${k + 2}x and ${a} are not like terms, so they cannot be joined into ${k + 2 + a}x. The expression stops here.`, resultText: `${k + 2}x + ${a}` }),
    ], [`perimeter = x + (x + ${a}) + ${k}x`, `= ${k + 2}x + ${a}`], 'The answer is an expression.');
  }
  function pPerimSub() {
    const k = rand(1, 6), v = rand(3, 9), t = 4 * v, P = t + 2 * k;
    return finish(`ap:ps:${k},${v}`, `A rectangle is x cm long and (x + ${k}) cm wide. Find its perimeter, in cm, when x = ${v}.`, P, [
      sStep({ key: 'expr', prompt: `First the expression. Two lengths and two widths: x + x + (x + ${k}) + (x + ${k}) = ?`, answer: `4x + ${2 * k}`, wrongs: [`4x + ${k}`, `2x + ${k}`, `4x² + ${2 * k}`, `${4 + 2 * k}x`], hint: `Four x's and two ${k}'s: 4x + ${2 * k}.`, why: `There are two widths, so the ${k} is counted twice. Forgetting the second one (4x + ${k}) is the usual slip.`, resultText: `perimeter = 4x + ${2 * k}` }),
      nStep({ key: 'mul', prompt: `Now put x = ${v}. 4x = 4 × ${v} = ?`, answer: t, wrongs: [4 + v, 40 + v, t + 4], expr: `4 × ${v}`, hint: `4 × ${v} = ${t}.`, why: `4x means 4 × x, so it becomes 4 × ${v}, not 4${v}.`, resultText: `4x = ${t}` }),
      nStep({ key: 'ans', prompt: `${t} + ${2 * k} = ?`, answer: P, wrongs: [t + k, 4 * (v + 2 * k), P + 2], expr: `${t} + ${2 * k}`, hint: `${t} + ${2 * k} = ${P}.`, why: `Check it the long way: the sides are ${v}, ${v}, ${v + k} and ${v + k}, which add to ${P}.`, resultText: `perimeter = ${P} cm` }),
    ], [`perimeter = 4x + ${2 * k}`, `= 4 × ${v} + ${2 * k}`, `= ${t} + ${2 * k}`, `= ${P}`], 'Answer in cm.');
  }
  function pRule() {
    const c = rand(2, 6), k = rand(2, 9), b = rand(4, 12), t = c * b, v = t + k, A = pick(NAMES);
    return finish(`ap:rule:${c},${k},${b}`, `To find the number of flowers to expect, multiply the number of bulbs by ${c} and then add ${k}. ${A} plants ${b} bulbs. How many flowers should ${A} expect?`, v, [
      sStep({ key: 'expr', prompt: `Call the number of bulbs b. Which expression is the rule?`, answer: `${c}b + ${k}`, wrongs: [`${c}(b + ${k})`, `${k}b + ${c}`, `b + ${c + k}`], hint: `Multiply by ${c}: ${c}b. Then add ${k}: ${c}b + ${k}.`, why: `The rule multiplies first and adds second. Brackets would mean the adding came first.`, resultText: `flowers = ${c}b + ${k}` }),
      nStep({ key: 'mul', prompt: `With b = ${b}: ${c} × ${b} = ?`, answer: t, wrongs: [c + b, c * (b + k), t + c], expr: `${c} × ${b}`, hint: `${c} × ${b} = ${t}.`, why: `Substitute ${b} for b and multiply first.`, resultText: `${c}b = ${t}` }),
      nStep({ key: 'ans', prompt: `${t} + ${k} = ?`, answer: v, wrongs: [c * (b + k), t - k, v + c], expr: `${t} + ${k}`, hint: `${t} + ${k} = ${v}.`, why: `The adding is the last instruction in the rule, so it is the last thing done.`, resultText: `${v} flowers` }),
    ], [`flowers = ${c}b + ${k}`, `= ${c} × ${b} + ${k}`, `= ${t} + ${k}`, `= ${v}`], 'The answer is a whole number.');
  }
  function pKart() {
    const p = pick([25, 50, 20]), F = rand(4, 9), per = 100 / p, n = per * rand(3, 8), t = n / per, C = t + F, dec = (p / 100).toFixed(2).replace(/0$/, '');
    return finish(`ap:kart:${p},${F},${n}`, `To hire a go-kart you pay ${p}p for each lap and a fixed fee of £${F}. Find the total cost, in pounds, of ${n} laps.`, C, [
      sStep({ key: 'expr', prompt: `Call the number of laps n. Which expression gives the cost IN POUNDS?`, answer: `${dec}n + ${F}`, wrongs: [`${p}n + ${F}`, `${F}n + ${dec}`, `${dec}n + ${F * 100}`], hint: `${p}p is £${dec}, so the laps cost ${dec}n pounds. Add the £${F}.`, why: `The two charges are in different units: pence and pounds. They must match before they can be added. ${p}p = £${dec}. Writing ${p}n + ${F} would charge £${p} a lap.`, resultText: `cost = ${dec}n + ${F}` }),
      nStep({ key: 'mul', prompt: `With n = ${n}: ${dec} × ${n} = ?  (${per} laps cost £1)`, answer: t, wrongs: [p * n, n, t + 1], expr: `${dec} × ${n}`, hint: `${per} laps cost £1, so ${n} laps cost £${t}.`, why: `${p}p is 1/${per} of a pound, so every ${per} laps cost £1. ${n} ÷ ${per} = ${t}.`, resultText: `laps: £${t}` }),
      nStep({ key: 'ans', prompt: `${t} + ${F} = ?`, answer: C, wrongs: [p * n + F, t, C + 1], expr: `${t} + ${F}`, hint: `${t} + ${F} = ${C}.`, why: `The fixed fee is paid once, on top of the laps.`, resultText: `£${C}` }),
    ], [`cost = ${dec}n + ${F}`, `= ${dec} × ${n} + ${F}`, `= ${t} + ${F}`, `= ${C}`], 'Answer in pounds.');
  }
  function pThree() {
    const [A, B, Cn] = shuffle(NAMES.slice()).slice(0, 3), k = rand(2, 8), v = rand(3, 9), tot = 4 * v + k;
    return finish(`ap:three:${k},${v}`, `${A} has n marbles. ${B} has ${k} more marbles than ${A}. ${Cn} has twice as many marbles as ${A}. Altogether they have T marbles. Find T when n = ${v}.`, tot, [
      sStep({ key: 'b', prompt: `${B} has ${k} more than ${A}'s n. That is…`, answer: `n + ${k}`, wrongs: [`${k}n`, `n − ${k}`, `2n`], hint: `n + ${k}.`, why: `“${k} more than” adds ${k}.`, resultText: `${B}: n + ${k}` }),
      sStep({ key: 'c', prompt: `${Cn} has twice as many as ${A}. That is…`, answer: '2n', wrongs: ['n + 2', 'n²', 'n/2'], hint: '2 × n = 2n.', why: '“Twice as many” multiplies by 2.', resultText: `${Cn}: 2n` }),
      sStep({ key: 'expr', prompt: `Altogether: n + (n + ${k}) + 2n. Collect the like terms.`, answer: `T = 4n + ${k}`, wrongs: [`T = 3n + ${k}`, `T = ${4 + k}n`, `T = 4n`, `T = 2n² + ${k}`], hint: `1 + 1 + 2 = 4 lots of n, and the ${k}: T = 4n + ${k}.`, why: `n is 1n. The n-terms add to 4n; the ${k} is a plain number and stays apart.`, resultText: `T = 4n + ${k}` }),
      nStep({ key: 'mul', prompt: `Now n = ${v}. 4n = 4 × ${v} = ?`, answer: 4 * v, wrongs: [4 + v, 40 + v, 3 * v], expr: `4 × ${v}`, hint: `4 × ${v} = ${4 * v}.`, why: `4n means 4 × n, so with n = ${v} it is 4 × ${v}, not the digits 4 and ${v} side by side.`, resultText: `4n = ${4 * v}` }),
      nStep({ key: 'ans', prompt: `${4 * v} + ${k} = ?`, answer: tot, wrongs: [3 * v + k, (4 + k) * v, tot + 2], expr: `${4 * v} + ${k}`, hint: `${4 * v} + ${k} = ${tot}.`, why: `Check it the long way: ${v}, ${v + k} and ${2 * v} marbles add to ${tot}.`, resultText: `T = ${tot}` }),
    ], [`T = n + (n + ${k}) + 2n`, `= 4n + ${k}`, `= 4 × ${v} + ${k}`, `= ${tot}`], 'The answer is a whole number.');
  }
  const pPerimExpr = () => T().perimeterExpression();
  const pRevWords = () => algWords(pick(['revmore', 'revhalf']));
  const PROBLEMS = [pRevWords, pTotal, pGive, pFormulaWrite, pFormulaUse, pPerimExpr, pTriPerim, pPerimSub, pKart, pThree];
  let pi = 0;
  const algProblems = () => PROBLEMS[pi++ % PROBLEMS.length]();

  // ============================================================ substitution: a negative squared, a negative in a product
  // The class notebook has (−4)² = 16 corrected in red: the square of a negative is positive.
  const NEG_KINDS = ['sq', 'ksq', 'axby2', 'abc'];
  function algSubNeg(kind) {
    const kd = kind || pick(NEG_KINDS);
    if (kd === 'abc') {
      const a = rand(2, 5), b = rand(2, 4), c = -rand(2, 5), k = rand(2, 4), ab = a * b, abc = ab * c, v = k * abc;
      return finish(`sn:abc:${k},${a},${b},${c}`, `If a = ${a}, b = ${b} and c = ${n2(c)}, find the value of  ${k}abc`, v, [
        nStep({ key: 'ab', prompt: `${k}abc means ${k} × a × b × c. Start with the letters: a × b = ${a} × ${b} = ?`, answer: ab, wrongs: [a + b, ab + a], expr: `${a} × ${b}`, hint: `${a} × ${b} = ${ab}.`, why: `Letters written side by side are multiplied, so ${k}abc is four things multiplied together. Take them two at a time.`, resultText: `ab = ${ab}` }),
        nStep({ key: 'abc', prompt: `Now times c:  ${ab} × ${br(c)} = ?`, answer: abc, wrongs: [-abc, ab + c, ab - c], expr: `${ab} × ${br(c)}`, hint: `${ab} × ${br(c)} = ${n2(abc)}.`, why: `A positive times a negative is negative. Keep c in brackets so its sign travels with it.`, resultText: `abc = ${n2(abc)}` }),
        nStep({ key: 'ans', prompt: `Last, the number in front:  ${k} × ${br(abc)} = ?`, answer: v, wrongs: [-v, k + abc, abc], expr: `${k} × ${br(abc)}`, hint: `${k} × ${br(abc)} = ${n2(v)}.`, why: `One negative in a product makes the whole product negative.`, resultText: `${k}abc = ${n2(v)}` }),
      ], [`${k}abc`, `= ${k} × ${a} × ${b} × ${br(c)}`, `= ${k} × ${br(abc)}`, `= ${n2(v)}`]);
    }
    const y = -rand(2, 9), sq = y * y, L = kd === 'axby2' ? 'y' : pick(['x', 'n', 'p']);
    const s1 = nStep({ key: 'sq', prompt: `Powers first. ${L}² means ${L} × ${L}. With ${L} = ${n2(y)}:  ${br(y)} × ${br(y)} = ?`, answer: sq, wrongs: [-sq, 2 * y, -2 * y], expr: `${br(y)} × ${br(y)}`, hint: `${br(y)} × ${br(y)} = ${sq}.`,
      why: `A negative times a negative is positive, so the square of a negative number is always positive. Put the value in brackets, ${br(y)}², so the minus sign is squared too. ${n2(-sq)} is the classic slip.`, resultText: `${L}² = ${sq}` });
    if (kd === 'sq') {
      const c = rand(1, 12), plus = Math.random() < 0.5, v = plus ? sq + c : sq - c, e = `${L}² ${plus ? '+' : MI} ${c}`;
      return finish(`sn:sq:${L},${y},${plus ? c : -c}`, `If ${L} = ${n2(y)}, find the value of  ${e}`, v, [s1,
        nStep({ key: 'ans', prompt: `Now ${e} = ${sq} ${plus ? '+' : MI} ${c} = ?`, answer: v, wrongs: [plus ? -sq + c : -sq - c, plus ? 2 * y + c : 2 * y - c], expr: `${sq} ${plus ? '+' : MI} ${c}`, hint: `${sq} ${plus ? '+' : MI} ${c} = ${n2(v)}.`, why: `The power is worked out before the ${plus ? 'addition' : 'subtraction'}.`, resultText: `${e} = ${n2(v)}` }),
      ], [e, `= ${br(y)}² ${plus ? '+' : MI} ${c}`, `= ${sq} ${plus ? '+' : MI} ${c}`, `= ${n2(v)}`]);
    }
    if (kd === 'ksq') {
      const k = rand(2, 5), v = k * sq;
      return finish(`sn:ksq:${L},${k},${y}`, `If ${L} = ${n2(y)}, find the value of  ${k}${L}²`, v, [s1,
        nStep({ key: 'ans', prompt: `${k}${L}² means ${k} × ${L}². So ${k} × ${sq} = ?`, answer: v, wrongs: [-v, (k * y) * (k * y), k * y * 2], expr: `${k} × ${sq}`, hint: `${k} × ${sq} = ${v}.`, why: `The little 2 sits on the ${L} only, so square first and multiply by ${k} afterwards. Squaring ${k}${L} as a whole would be (${k}${L})² = ${(k * y) * (k * y)}, a different expression.`, resultText: `${k}${L}² = ${v}` }),
      ], [`${k}${L}²`, `= ${k} × ${br(y)}²`, `= ${k} × ${sq}`, `= ${v}`]);
    }
    const a = rand(2, 5), x = rand(2, 9), b = rand(2, 4), plus = Math.random() < 0.35, t1 = a * x, t2 = b * sq, v = plus ? t1 + t2 : t1 - t2, e = `${a}x ${plus ? '+' : MI} ${b}y²`;
    return finish(`sn:axby2:${a},${x},${plus ? b : -b},${y}`, `If x = ${x} and y = ${n2(y)}, find the value of  ${e}`, v, [s1,
      nStep({ key: 't2', prompt: `${b}y² means ${b} × y². So ${b} × ${sq} = ?`, answer: t2, wrongs: [-t2, (b * y) * (b * y)], expr: `${b} × ${sq}`, hint: `${b} × ${sq} = ${t2}.`, why: `Only the y is squared. The ${b} multiplies afterwards.`, resultText: `${b}y² = ${t2}` }),
      nStep({ key: 't1', prompt: `Now the first term:  ${a}x = ${a} × ${x} = ?`, answer: t1, wrongs: [a + x, a * 10 + x], expr: `${a} × ${x}`, hint: `${a} × ${x} = ${t1}.`, why: `${a}x means ${a} × x, never the digits ${a} and ${x} side by side.`, resultText: `${a}x = ${t1}` }),
      nStep({ key: 'ans', prompt: `Put them together:  ${t1} ${plus ? '+' : MI} ${t2} = ?`, answer: v, wrongs: [plus ? t1 - t2 : t1 + t2, plus ? -v : t2 - t1], expr: `${t1} ${plus ? '+' : MI} ${t2}`, hint: `${t1} ${plus ? '+' : MI} ${t2} = ${n2(v)}.`, why: plus ? `Both terms are positive here, because y² is positive.` : `Taking a bigger number from a smaller one goes below zero: ${t2} − ${t1} = ${t2 - t1}, so the answer is ${n2(v)}.`, resultText: `${e} = ${n2(v)}` }),
    ], [e, `= ${a} × ${x} ${plus ? '+' : MI} ${b} × ${br(y)}²`, `= ${t1} ${plus ? '+' : MI} ${b} × ${sq}`, `= ${t1} ${plus ? '+' : MI} ${t2}`, `= ${n2(v)}`]);
  }

  // ============================================================ substitution: the letter stands for a fraction
  const FRAC_KINDS = ['lin', 'two', 'sq'];
  function algSubFrac(kind) {
    const kd = kind || pick(FRAC_KINDS), d = pick([2, 3, 4, 5]), L = pick(['x', 'n', 'p', 't']);
    if (kd === 'sq') {
      return finish(`sf:sq:${L},${d}`, `If ${L} = 1/${d}, work out  ${L}²`, `1/${d * d}`, [
        sStep({ key: 'mean', prompt: `${L}² means ${L} × ${L}. Which multiplication is that here?`, answer: `1/${d} × 1/${d}`, wrongs: [`1/${d} × 2`, `1/${d} + 1/${d}`, `2/${d}`], hint: `1/${d} × 1/${d}.`, why: `Squaring multiplies a number by itself, whatever kind of number it is.`, resultText: `${L}² = 1/${d} × 1/${d}` }),
        sStep({ key: 'ans', prompt: `Multiply the tops, multiply the bottoms:  1/${d} × 1/${d} = ?`, answer: `1/${d * d}`, wrongs: [`2/${d}`, `1/${2 * d}`, `2/${2 * d}`, `1/${d}`], hint: `1 × 1 = 1 and ${d} × ${d} = ${d * d}.`, why: `Squaring a fraction smaller than 1 makes it smaller: 1/${d * d} is less than 1/${d}.`, resultText: `${L}² = 1/${d * d}` }),
      ], [`${L}²`, `= 1/${d} × 1/${d}`, `= 1/${d * d}`]);
    }
    const num0 = d === 2 ? 1 : rand(1, d - 1), k = d * rand(2, 6), part = k / d, t1 = part * num0, fr = `${num0}/${d}`;
    const s1 = nStep({ key: 'part', prompt: `${k}${L} means ${k} × ${fr}. Start with one ${['', '', 'half', 'third', 'quarter', 'fifth'][d]} of ${k}:  ${k} ÷ ${d} = ?`, answer: part, wrongs: [k * d, k - d, k + d], expr: `${k} ÷ ${d}`, hint: `${k} ÷ ${d} = ${part}.`, why: `Multiplying by ${fr} means finding ${fr} of the number: divide by the bottom, then multiply by the top.`, resultText: `1/${d} of ${k} = ${part}` });
    const s2 = num0 === 1 ? [] : [nStep({ key: 't1', prompt: `Now ${num0} of those parts:  ${part} × ${num0} = ?`, answer: t1, wrongs: [part + num0, k * num0], expr: `${part} × ${num0}`, hint: `${part} × ${num0} = ${t1}.`, why: `${fr} is ${num0} lots of 1/${d}.`, resultText: `${k}${L} = ${t1}` })];
    if (kd === 'lin') {
      const c = rand(1, 9), plus = Math.random() < 0.6, v = plus ? t1 + c : t1 - c, e = `${k}${L} ${plus ? '+' : MI} ${c}`;
      return finish(`sf:lin:${L},${k},${fr},${plus ? c : -c}`, `If ${L} = ${fr}, work out  ${e}`, v, [s1, ...s2,
        nStep({ key: 'ans', prompt: `${k}${L} = ${t1}. Now ${t1} ${plus ? '+' : MI} ${c} = ?`, answer: v, wrongs: [plus ? t1 - c : t1 + c, k + c], expr: `${t1} ${plus ? '+' : MI} ${c}`, hint: `${t1} ${plus ? '+' : MI} ${c} = ${n2(v)}.`, why: `The multiplication comes before the ${plus ? 'addition' : 'subtraction'}.`, resultText: `${e} = ${n2(v)}` }),
      ], [e, `= ${k} × ${fr} ${plus ? '+' : MI} ${c}`, `= ${t1} ${plus ? '+' : MI} ${c}`, `= ${n2(v)}`]);
    }
    const y = rand(2, 6), v = t1 * y;
    return finish(`sf:two:${k},${fr},${y}`, `If x = ${fr} and y = ${y}, work out  ${k}xy`, v, [
      Object.assign(s1, { prompt: s1.prompt.replace(`${k}${L} means`, `${k}xy means ${k} × x × y. Take ${k} × x first: that is`) }), ...s2,
      nStep({ key: 'ans', prompt: `${k}x = ${t1}. Now times y:  ${t1} × ${y} = ?`, answer: v, wrongs: [t1 + y, k * y, v + t1], expr: `${t1} × ${y}`, hint: `${t1} × ${y} = ${v}.`, why: `Letters side by side are multiplied, in any order you like. Starting with the fraction keeps the numbers small.`, resultText: `${k}xy = ${v}` }),
    ], [`${k}xy`, `= ${k} × ${fr} × ${y}`, `= ${t1} × ${y}`, `= ${v}`]);
  }

  // ============================================================ the exam: 20 + 2
  const col = (t) => () => algCollect(t);
  const EXAM_MAIN = (k) => [
    () => T().notation(), () => T().notation(), () => algProduct(1, ['ka', 'ak', 'ab', 'div']), () => algProduct(1, ['aa', 'sum', 'aaa']), () => algWords(pick(['more', 'fewer', 'twice', 'half', 'times'])),
    () => algProduct(2), col(1), col(2), col(3), () => algExpand(k % 2 ? 'coef' : 'neg'),
    col(4), col(5), () => algExpand(k % 2 ? 'term' : 'letter'), () => (k % 3 ? T().substitute(false) : algSubFrac(k === 3 ? 'lin' : 'two')), subPowers,
    () => T().substituteHarder(), () => (k % 2 ? T().substitute(true) : algSubNeg(['axby2', 'ksq', 'abc'][(k / 2) % 3])), () => subFormula(pick(['v', 'A', 'P'])), () => subFormula(pick(['S', 'f', 's'])),
    () => algExpandSimplify(['plus', 'minus', 'lead', 'two', 'minus', 'lead'][k - 1]),
  ];
  const BONUS_A = [pTotal, pFormulaWrite, pTriPerim, pGive, () => algExpand('area'), () => algExpand('perim')];
  const BONUS_B = [pFormulaUse, pPerimSub, pThree, pKart, pRule, pFormulaUse];
  function algExamPaper(k) {
    const i = ((k - 1) % 6 + 6) % 6;
    return T().examPaper({ typed: true, main: EXAM_MAIN(i + 1), bonus: [BONUS_A[i], BONUS_B[i]] });
  }

  const api = { algSubFrac, _algSubFracKinds: FRAC_KINDS, algSubNeg, _algSubNegKinds: NEG_KINDS, algExpand, algExpandSimplify, _algExpandKinds: { EXPANDS, SIMPS }, algCollect, algProduct, algWords, subOne, subPowers, subFormula, algProblems, algExamPaper, pRule,
    _algProblems: PROBLEMS, _algWordKinds: WORD_KINDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
