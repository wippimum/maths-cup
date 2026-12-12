/* sequences7.js — Year 7, Topic 4: Sequences.

   Built from the class exercise book and the two revision sheets (Nov–Dec 2026), which
   ask six things:
     Q1  continue a sequence          linear, Fibonacci-type, triangular
     Q2  terms from the nth term      the first five terms of 4n + 3; the 15th term of 6n − 2
     Q3  find the nth term            4, 11, 18, 25, …
     Q4  types of sequence            linear, geometric, Fibonacci (the book adds quadratic)
     Q5  picture sequences            sticks: fill the table, the nth term, pattern 20
     Q6  is it in the sequence?       nth term 4n + 1: is 97 a term?
   and from the book: missing terms, decimals and negatives, rules with n², square, cube
   and triangular numbers, and "which term is 41?".

   The nth term is taught the way the book teaches it: find the difference, that is the
   number in front of n, write that times table underneath, then ask what turns the times
   table into the sequence. The slip to watch is the SIGN of that last number (5n + 3 for
   2, 7, 12, 17), so the step is asked on its own and the answer is built from cards with
   both signs on the table.

   The exam (seqExamPaper) is 20 questions + 2 bonus, the format in unaided.js. */
(function (root) {
  const W = root.WAC || require('./topics.js');
  const pickStep = W._pickStep, buildStep = W._buildStep, shuffle = W._shuffle;
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const nz = (a, b) => { let v = 0; while (v === 0) v = rand(a, b); return v; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const T = () => root.WAC;
  const MI = '−', BOX = '▢';
  const r1 = (v) => Math.round(v * 100) / 100;
  const f = (v) => { const r = r1(v); return r < 0 ? MI + Math.abs(r) : String(Math.abs(r)); };
  const br = (v) => (v < 0 ? `(${f(v)})` : f(v));
  const list = (a) => a.map(f).join(', ');
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const SUBJ = 'y7seq';
  const say = (msg) => ({ correct: false, id: 'g7-say', ctx: { msg } });
  const uniq = (a) => [...new Set(a)];
  // cards arrive joined by spaces, but the line can also be typed: 5n-3 is as good as 5n − 3
  const norm = (raw) => String(raw).replace(/-/g, MI).replace(/\s+/g, '');

  function nStep(o) {
    const a = r1(o.answer), pool = [f(a)];
    for (const w of [...(o.wrongs || []), a + 1, a - 1, a + 2, a + 10, a - 2]) { if (pool.length >= 4) break; if (Number.isFinite(w) && !pool.includes(f(w))) pool.push(f(w)); }
    return pickStep({ key: o.key, prompt: o.prompt, hint: o.hint || `${o.expr} = ${f(a)}.`, why: o.why, resultText: o.resultText, expected: [f(a)], pool,
      diagnose: () => ({ correct: false, id: 'num-wrong', ctx: { answer: f(a), expr: o.expr } }) });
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

  const arith = (first, d, len) => Array.from({ length: len }, (_, i) => r1(first + i * d));
  const gaps = (t) => t.slice(1).map((v, i) => r1(v - t[i]));
  const an = (a) => (a === 1 ? 'n' : a === -1 ? MI + 'n' : f(a) + 'n');
  const nth = (a, b) => (b === 0 ? an(a) : `${an(a)} ${b < 0 ? MI : '+'} ${f(Math.abs(b))}`);
  const sgn = (b) => (b < 0 ? MI : '+');
  const TRI = (k) => k * (k + 1) / 2;
  const FIB_STARTS = [[1, 1], [1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [2, 2], [1, 4]];
  const fibFrom = (a, b, len) => { const t = [a, b]; while (t.length < len) t.push(t[t.length - 1] + t[t.length - 2]); return t; };

  // ============================================================ continue a sequence
  const NEXT_KINDS = ['up', 'down', 'neg', 'dec', 'fib', 'tri', 'sq', 'geo'];
  function seqNext(kind) {
    const kd = kind || pick(NEXT_KINDS);
    let t, rule, ruleWrongs, ruleWhy, next, wrongs, expr, why;
    if (['up', 'down', 'neg', 'dec'].includes(kd)) {
      let first, d;
      if (kd === 'up') { d = rand(2, 9); first = rand(1, 20); }
      else if (kd === 'down') { d = -rand(2, 9); first = rand(50, 99); }
      else if (kd === 'neg') { if (Math.random() < 0.5) { d = rand(2, 7); first = -rand(5, 25); } else { d = -rand(3, 8); first = rand(3, 15); } }
      else { d = pick([0.5, 1.5, 2.5, 0.2, 0.4, -0.5, -1.5, -1.2, -0.2]); first = d < 0 ? rand(5, 30) : rand(1, 20); }
      t = arith(first, d, kd === 'up' || kd === 'down' ? 5 : 4);
      const last = t[t.length - 1], ad = Math.abs(d);
      next = r1(last + d);
      rule = d > 0 ? `add ${f(ad)}` : `subtract ${f(ad)}`;
      ruleWrongs = [d > 0 ? `subtract ${f(ad)}` : `add ${f(ad)}`, `${d > 0 ? 'add' : 'subtract'} ${f(ad + 1)}`, 'multiply by 2'];
      ruleWhy = `Take any term from the one after it: ${f(t[1])} − ${br(t[0])} = ${f(d)}. It is the same gap every time, the common difference, so the rule is “${rule}”.`;
      expr = `${f(last)} ${d > 0 ? '+' : MI} ${f(ad)}`;
      wrongs = [next + d, kd === 'neg' ? -next : NaN, kd === 'dec' ? last + d * 10 : NaN, next + 1, next - 1];
      why = d > 0 ? `The rule carries on: the last term plus ${f(ad)}.` : `The rule carries on: the last term minus ${f(ad)}.` + (next < 0 ? ` Going below zero is fine: keep counting down the number line.` : '');
    } else if (kd === 'fib') {
      const [a, b] = pick(FIB_STARTS);
      t = fibFrom(a, b, a === 1 && b === 1 ? 6 : 5);
      const n = t.length, last = t[n - 1], prev = t[n - 2];
      next = last + prev;
      rule = 'add the two terms before it';
      ruleWrongs = ['add the same number each time', 'multiply by the same number each time', 'add one more each time'];
      ruleWhy = `Check it: ${t[0]} + ${t[1]} = ${t[2]}, ${t[1]} + ${t[2]} = ${t[3]}, ${t[2]} + ${t[3]} = ${t[4]}. The gaps are not equal, so it is not linear. This is a Fibonacci-type sequence.`;
      expr = `${prev} + ${last}`;
      wrongs = [last + (last - prev) + 1, last * 2, last + (last - prev)];
      why = `The next term is the sum of the last TWO terms: ${prev} + ${last}. Guessing from the gaps alone goes wrong here.`;
    } else if (kd === 'tri') {
      const c = pick([0, 0, 0, 1, 2]), s = pick([1, 2]);
      t = [0, 1, 2, 3, 4].map((i) => c + TRI(s + i));
      const g = gaps(t), last = t[4], lg = g[3];
      next = last + lg + 1;
      rule = `add one more each time: +${g[0]}, +${g[1]}, +${g[2]}, …`;
      ruleWrongs = [`add ${lg} each time`, 'multiply by 2 each time', 'add the two terms before it'];
      ruleWhy = `The gaps are ${list(g)}. They are not equal, but they grow by 1 each time.` + (c === 0 ? ' These are the triangular numbers.' : '');
      expr = `${last} + ${lg + 1}`;
      wrongs = [last + lg, last + lg + 2, last * 2 - t[3] + 3];
      why = `The last gap was ${lg}, so the next gap is ${lg + 1}.`;
    } else if (kd === 'sq') {
      const cube = Math.random() < 0.35, len = cube ? 4 : 5, p = cube ? 3 : 2;
      t = Array.from({ length: len }, (_, i) => Math.pow(i + 1, p));
      const k = len + 1, last = t[len - 1];
      next = Math.pow(k, p);
      rule = cube ? 'they are the cube numbers: 1³, 2³, 3³, …' : 'they are the square numbers: 1², 2², 3², …';
      ruleWrongs = [`add ${t[1] - t[0]} each time`, `multiply by ${t[1]} each time`, 'add the two terms before it'];
      ruleWhy = cube ? `1 × 1 × 1 = 1, 2 × 2 × 2 = 8, 3 × 3 × 3 = 27, 4 × 4 × 4 = 64. Each term is its position cubed.` : `1 × 1 = 1, 2 × 2 = 4, 3 × 3 = 9, 4 × 4 = 16, 5 × 5 = 25. Each term is its position squared.`;
      expr = cube ? `${k} × ${k} × ${k}` : `${k} × ${k}`;
      wrongs = [last + (last - t[len - 2]), last + (last - t[len - 2]) + 1, k * p];
      why = `The next term is in position ${k}, so it is ${expr}.`;
    } else {
      const first = rand(1, 5), r = pick([2, 2, 3, 3, 4, 5, 10]);
      t = [0, 1, 2, 3].map((i) => first * Math.pow(r, i));
      const last = t[3];
      next = last * r;
      rule = `multiply by ${r}`;
      ruleWrongs = [`add ${t[1] - t[0]}`, `multiply by ${r + 1}`, 'add the two terms before it'];
      ruleWhy = `${t[0]} × ${r} = ${t[1]}, ${t[1]} × ${r} = ${t[2]}, ${t[2]} × ${r} = ${t[3]}. Multiplying by the same number each time makes a geometric sequence. The gaps (${list(gaps(t))}) are not equal, so adding cannot be the rule.`;
      expr = `${last} × ${r}`;
      wrongs = [last + (last - t[2]), last * (r + 1), last + r];
      why = `Carry the rule on: the last term times ${r}.`;
    }
    return finish(`nx:${kd}:${list(t)}`, `Write down the next term in the sequence:   ${list(t)}, …`, f(next), [
      sStep({ key: 'rule', prompt: 'First find the rule. How do you get from one term to the next?', answer: rule, wrongs: ruleWrongs, hint: `The rule is: ${rule}.`, why: ruleWhy, resultText: `rule: ${rule}` }),
      nStep({ key: 'ans', prompt: `Use the rule on the last term:  ${expr} = ?`, answer: next, wrongs, expr, why, resultText: `next term: ${f(next)}` }),
    ], [`rule: ${rule}`, `next term = ${expr}`, `= ${f(next)}`]);
  }

  // ---- generate a sequence from its first term and its term-to-term rule (the notebook's opening exercise)
  const GEN_KINDS = ['add', 'sub', 'cross', 'dec', 'mul'];
  function seqGenerate(kind) {
    const kd = kind || pick(GEN_KINDS);
    let first, t, rule, op, wrongT;
    if (kd === 'mul') {
      const r = pick([2, 2, 3, 3, 4, 5, 10]); first = rand(1, r === 10 ? 9 : 5);
      t = [0, 1, 2, 3, 4].map((i) => first * Math.pow(r, i)); rule = `multiply by ${r}`; op = (v) => `${f(v)} × ${r}`;
      wrongT = arith(first, first * r - first, 5);
    } else {
      const d = kd === 'add' ? rand(2, 9) : kd === 'sub' ? -rand(2, 9) : kd === 'cross' ? -rand(3, 8) : pick([0.5, 1.5, 2.5, 0.2, 0.4, -0.5, -1.5]);
      first = kd === 'add' ? rand(1, 20) : kd === 'sub' ? rand(50, 99) : kd === 'cross' ? rand(4, 14) : d < 0 ? rand(4, 20) : rand(1, 12);
      t = arith(first, d, 5); rule = d > 0 ? `add ${f(d)}` : `subtract ${f(-d)}`; op = (v) => `${f(v)} ${d > 0 ? '+' : MI} ${f(Math.abs(d))}`;
      wrongT = arith(first, -d, 5);
    }
    const shifted = [...t.slice(1), kd === 'mul' ? t[4] * (t[1] / t[0]) : r1(2 * t[4] - t[3])];
    const slip = t.slice(); slip[4] = r1(t[4] + (kd === 'mul' ? t[1] : 1));
    return finish(`gen:${kd}:${f(first)}|${rule}`, `The first term of a sequence is ${f(first)}. The term-to-term rule is “${rule}”. Write down the first five terms.`, list(t), [
      nStep({ key: 't2', prompt: `The first term is given: ${f(first)}. Use the rule once for the 2nd term:  ${op(t[0])} = ?`, answer: t[1], wrongs: [wrongT[1], t[2], t[0]], expr: op(t[0]), why: `A term-to-term rule tells you how to get from each term to the next one. The first term is not changed: it is where you start.`, resultText: `2nd term: ${f(t[1])}` }),
      nStep({ key: 't3', prompt: `Use the rule again on the 2nd term:  ${op(t[1])} = ?`, answer: t[2], wrongs: [wrongT[2], t[3], t[1]], expr: op(t[1]), why: `Always apply the rule to the term you have just found, not to the first term again.` + (t[2] < 0 && t[1] >= 0 ? ` Going below zero is fine: keep counting down the number line.` : ''), resultText: `3rd term: ${f(t[2])}` }),
      sStep({ key: 'ans', prompt: 'Carry on twice more. Which list shows the first five terms?', answer: list(t), wrongs: [list(shifted), list(slip), list(wrongT)], hint: `${list(t)}.`,
        why: `Five terms means the first term and four uses of the rule. Leaving out the first term, ${list(shifted)}, is the common slip.`, resultText: list(t) }),
    ], [`rule: ${rule}`, ...[0, 1, 2, 3].map((i) => `${op(t[i])} = ${f(t[i + 1])}`), `first five terms: ${list(t)}`]);
  }

  // ---- missing terms: the book's three steps (difference, divide into steps, fill in)
  function seqMissing() {
    const d = pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, -2, -3, -4, -5, -6, -7, -9, -11, -20]), first = d > 0 ? rand(-9, 20) : rand(-5, 40);
    const t = arith(first, d, 5), [i, j] = pick([[0, 2], [0, 3], [1, 3], [1, 4], [0, 4], [2, 4]]);
    const blanks = [0, 1, 2, 3, 4].filter((x) => x !== i && x !== j), q = pick(blanks);
    const show = t.map((v, x) => (x === i || x === j ? f(v) : x === q ? '?' : BOX)).join(', ');
    const change = t[j] - t[i], k = j - i, ref = Math.abs(q - i) <= Math.abs(q - j) ? i : j, m = q - ref, am = Math.abs(m);
    const expr3 = `${f(t[ref])} ${m > 0 ? '+' : MI} ${am > 1 ? `${am} × ` : ''}${br(d)}`;
    const seen = [t[i], t[j]];
    return finish(`ms:${show}`, `This sequence goes up or down by the same amount each time. Find the term marked ?:   ${show}`, f(t[q]), [
      nStep({ key: 'chg', prompt: `Two terms are given: ${f(t[i])} and ${f(t[j])}. How much does the sequence change from one to the other?  ${f(t[j])} − ${br(t[i])} = ?`, answer: change, wrongs: [-change, t[j] + t[i], change + d],
        expr: `${f(t[j])} − ${br(t[i])}`, why: `Later term minus earlier term. A negative answer means the sequence is going DOWN.`, resultText: `change over ${k} steps: ${f(change)}` }),
      nStep({ key: 'd', prompt: `From ${f(t[i])} to ${f(t[j])} is ${k} steps (count the jumps, not the boxes). One step is ${f(change)} ÷ ${k} = ?`, answer: d, wrongs: [change, -d, Number.isInteger(change / (k + 1)) ? change / (k + 1) : NaN, d + 1],
        expr: `${f(change)} ÷ ${k}`, why: `The change is shared equally between the jumps. Count the jumps between the two given terms: there are ${k}, one more than the number of empty boxes between them.`, resultText: `common difference: ${f(d)}` }),
      nStep({ key: 'ans', prompt: `The ? is ${am} step${am > 1 ? 's' : ''} ${m > 0 ? 'after' : 'before'} ${f(t[ref])}.  ${expr3} = ?`, answer: t[q], wrongs: [t[q] + d, t[q] - d, t[ref] + m * change, t[ref] - m * d].filter((w) => !seen.includes(w)),
        expr: expr3, why: m > 0 ? `Going forwards, apply the common difference once for each step.` : `Going BACKWARDS, undo the common difference: subtract it once for each step.`, resultText: `? = ${f(t[q])}` }),
    ], [`${f(t[j])} − ${br(t[i])} = ${f(change)}, over ${k} steps`, `common difference = ${f(change)} ÷ ${k} = ${f(d)}`, `sequence: ${list(t)}`, `? = ${f(t[q])}`]);
  }

  // ---- which type? linear, geometric, quadratic, Fibonacci-type
  const TYPES = { lin: 'Linear (arithmetic)', geo: 'Geometric', fib: 'Fibonacci-type', quad: 'Quadratic' };
  function seqType(kind) {
    const kd = kind || pick(['lin', 'lin', 'geo', 'fib', 'quad']);
    let t, why;
    if (kd === 'lin') {
      let d; do { d = nz(-9, 9); } while (Math.abs(d) < 2);
      t = arith(d > 0 ? rand(1, 15) : rand(20, 60), d, 5);
      why = `The same number is ${d > 0 ? 'ADDED' : 'SUBTRACTED'} every time (${d > 0 ? '+' : MI}${Math.abs(d)}), so the sequence is linear, also called arithmetic. Geometric would mean MULTIPLYING by the same number each time.`;
    } else if (kd === 'geo') {
      const first = rand(1, 5), r = pick([2, 3, 3, 4, 5]);
      t = [0, 1, 2, 3, 4].map((i) => first * Math.pow(r, i));
      why = `Each term is the one before MULTIPLIED by ${r}: ${t[0]} × ${r} = ${t[1]}, ${t[1]} × ${r} = ${t[2]}. That makes it geometric. The gaps keep growing, so it cannot be linear.`;
    } else if (kd === 'fib') {
      const [a, b] = pick(FIB_STARTS);
      t = fibFrom(a, b, 5);
      why = `Each term is the sum of the two before it: ${t[0]} + ${t[1]} = ${t[2]}, ${t[1]} + ${t[2]} = ${t[3]}, ${t[2]} + ${t[3]} = ${t[4]}. That is a Fibonacci-type sequence.`;
    } else {
      for (;;) {
        const s = rand(1, 6), e = rand(1, 5), c = pick([1, 2, 2, 3]);
        t = [s]; for (let x = 0; x < 4; x++) t.push(t[x] + e + x * c);
        if (!(t[2] === t[0] + t[1])) { why = `The gaps are ${list(gaps(t))}: not equal, but they go up by ${c} each time. When the SECOND differences are constant the sequence is quadratic (its nth term has n² in it).`; break; }
      }
    }
    const g = gaps(t), same = g.every((v) => v === g[0]);
    return finish(`ty:${list(t)}`, `Is this sequence linear, geometric, quadratic or Fibonacci-type?   ${list(t)}, …`, TYPES[kd], [
      sStep({ key: 'gaps', prompt: 'Start with the gaps. Take each term from the one after it. What are the four gaps?', answer: list(g), wrongs: [list(g.map((v) => v + 1)), same ? list(g.map((v, x) => v + x)) : list(g.map(() => g[0])), list(t.slice(0, 4)), list(g.map((v) => v - 1))],
        hint: `${f(t[1])} − ${br(t[0])} = ${f(g[0])}, then ${f(g[1])}, ${f(g[2])}, ${f(g[3])}.`, why: `The gaps decide most of it. All equal means linear. If they are not equal, look for multiplying (geometric), for gaps that grow steadily (quadratic), or for each term being the sum of the two before (Fibonacci-type).`, resultText: `gaps: ${list(g)}` }),
      sStep({ key: 'ans', prompt: `The gaps are ${list(g)}. Which type of sequence is it?`, answer: TYPES[kd], wrongs: Object.values(TYPES).filter((v) => v !== TYPES[kd]), hint: `${TYPES[kd]}.`, why }),
    ], [`gaps: ${list(g)}`, why, `type = ${TYPES[kd]}`]);
  }

  // ---- square, cube and triangular numbers
  function seqSpecial(kind) {
    const kd = kind || pick(['sqn', 'cbn', 'trn', 'name']);
    if (kd === 'sqn') {
      const k = rand(4, 12), v = k * k;
      return finish(`sp:sqn:${k}`, `What is the ${ord(k)} square number?`, v, [
        nStep({ key: 'ans', prompt: `The ${ord(k)} square number is ${k} × ${k} = ?`, answer: v, wrongs: [2 * k, v + k, v - k], expr: `${k} × ${k}`,
          why: `Square numbers come from a number times ITSELF: 1 × 1, 2 × 2, 3 × 3, … The ${ord(k)} one is ${k} × ${k}. It is not ${k} × 2.`, resultText: `${k}² = ${v}` }),
      ], [`${k}² = ${k} × ${k}`, `= ${v}`]);
    }
    if (kd === 'cbn') {
      const k = pick([2, 3, 4, 5, 6, 10]), s = k * k, v = s * k;
      return finish(`sp:cbn:${k}`, `What is the ${ord(k)} cube number?`, v, [
        nStep({ key: 'sq', prompt: `The ${ord(k)} cube number is ${k} × ${k} × ${k}. Start with ${k} × ${k} = ?`, answer: s, wrongs: [2 * k, 3 * k, s + k], expr: `${k} × ${k}`,
          why: `A cube number is a number multiplied by itself, and then by itself again: three ${k}'s multiplied, not ${k} × 3.`, resultText: `${k} × ${k} = ${s}` }),
        nStep({ key: 'ans', prompt: `Now once more: ${s} × ${k} = ?`, answer: v, wrongs: [3 * k, s, s + k, s * 3], expr: `${s} × ${k}`, why: `${k}³ means ${k} × ${k} × ${k}. The cube numbers start 1, 8, 27, 64, 125.`, resultText: `${k}³ = ${v}` }),
      ], [`${k}³ = ${k} × ${k} × ${k}`, `= ${s} × ${k}`, `= ${v}`]);
    }
    if (kd === 'trn') {
      const k = rand(4, 8), v = TRI(k), sum = Array.from({ length: k }, (_, i) => i + 1).join(' + ');
      return finish(`sp:trn:${k}`, `What is the ${ord(k)} triangular number?`, v, [
        nStep({ key: 'ans', prompt: `The ${ord(k)} triangular number is  ${sum} = ?`, answer: v, wrongs: [k * k, TRI(k - 1), TRI(k + 1), 3 * k], expr: sum,
          why: `Triangular numbers count the dots in a triangle, where each new row is one dot longer: 1, 3, 6, 10, 15, … (add 2, add 3, add 4, …). The ${ord(k)} one is the sum of the whole numbers from 1 to ${k}.`, resultText: `${ord(k)} triangular number = ${v}` }),
      ], [`${sum}`, `= ${v}`]);
    }
    const which = pick(['Square numbers', 'Cube numbers', 'Triangular numbers']);
    const t = [1, 2, 3, 4, 5].map((k) => (which[0] === 'S' ? k * k : which[0] === 'C' ? k * k * k : TRI(k)));
    const why = which[0] === 'S' ? `1 = 1 × 1, 4 = 2 × 2, 9 = 3 × 3, 16 = 4 × 4, 25 = 5 × 5: each is a number times itself.` : which[0] === 'C' ? `1 = 1 × 1 × 1, 8 = 2 × 2 × 2, 27 = 3 × 3 × 3, 64 = 4 × 4 × 4: each is a number multiplied by itself three times.` : `1, 1 + 2 = 3, 1 + 2 + 3 = 6, 1 + 2 + 3 + 4 = 10: each one adds the next whole number, like rows of dots in a triangle.`;
    return finish(`sp:name:${which}`, `What are these numbers called?   ${list(t)}, …`, which, [
      sStep({ key: 'ans', prompt: 'Choose the name.', answer: which, wrongs: ['Square numbers', 'Cube numbers', 'Triangular numbers', 'Prime numbers'].filter((v) => v !== which), hint: `${which}.`, why }),
    ], [why, `= ${which}`]);
  }

  // ============================================================ using the nth term
  function ruleOf(kind) {
    if (kind === 'lin') {
      const a = rand(2, 9); let b; do { b = nz(-6, 12); } while (b === a || a + b < -3);
      return { kind, form: 'lin', a, b, text: nth(a, b), fn: (n) => a * n + b, sub: (n) => `${a} × ${n} ${sgn(b)} ${Math.abs(b)}`,
        alts: [(n) => a * (n - 1) + b, (n) => a + b + (n - 1) * b, (n) => a * n] };
    }
    if (kind === 'neg') {
      const k = rand(2, 5);
      if (Math.random() < 0.5) {
        const c = pick([20, 30, 50, 100]);
        return { kind, form: 'c-kn', k, c, text: `${c} ${MI} ${k}n`, fn: (n) => c - k * n, sub: (n) => `${c} ${MI} ${k} × ${n}`, alts: [(n) => c - k * (n - 1), (n) => (c - k) * n, (n) => c + k * n] };
      }
      const c = rand(k + 3, 20);
      return { kind, form: '-kn+c', k, c, text: nth(-k, c), fn: (n) => c - k * n, sub: (n) => `${MI}${k} × ${n} + ${c}`, alts: [(n) => c - k * (n - 1), (n) => k * n + c, (n) => k * n - c] };
    }
    const form = pick(['n2+c', 'n2+c', 'an2+c', 'an2+c', 'n(n-1)', 'n(n+1)', 'n2+an']);
    if (form === 'n2+c') { const c = pick([1, 2, 3, 4, 5, 7, 10, -1]); return { kind, form, c, text: `n² ${sgn(c)} ${Math.abs(c)}`, fn: (n) => n * n + c, sub: (n) => `${n} × ${n} ${sgn(c)} ${Math.abs(c)}`, alts: [(n) => 2 * n + c, (n) => (n - 1) * (n - 1) + c, (n) => n * n] }; }
    if (form === 'an2+c') { const a = pick([2, 3]), c = pick([1, 5, -1, 3]); return { kind, form, a, c, text: `${a}n² ${sgn(c)} ${Math.abs(c)}`, fn: (n) => a * n * n + c, sub: (n) => `${a} × ${n} × ${n} ${sgn(c)} ${Math.abs(c)}`, alts: [(n) => a * n * a * n + c, (n) => a * 2 * n + c, (n) => a * (n - 1) * (n - 1) + c] }; }
    if (form === 'n(n-1)') return { kind, form, text: `n(n ${MI} 1)`, fn: (n) => n * (n - 1), sub: (n) => `${n} × (${n} ${MI} 1)`, alts: [(n) => n * n - 1, (n) => 2 * n - 1, (n) => n * (n + 1)] };
    if (form === 'n(n+1)') return { kind, form, text: 'n(n + 1)', fn: (n) => n * (n + 1), sub: (n) => `${n} × (${n} + 1)`, alts: [(n) => n * n + 1, (n) => 2 * n + 1, (n) => n * (n - 1)] };
    const a = pick([2, 3]);
    return { kind, form, a, text: `n² + ${a}n`, fn: (n) => n * n + a * n, sub: (n) => `${n} × ${n} + ${a} × ${n}`, alts: [(n) => 2 * n + a * n, (n) => n * n + a, (n) => (n - 1) * (n - 1) + a * (n - 1)] };
  }
  const N_IS = `n is the POSITION of a term: n = 1 for the 1st term, n = 2 for the 2nd, and so on. Every n in the rule is swapped for that number.`;

  // the first five terms (three, when the rule has n² in it)
  function seqFirst(kind) {
    const R = ruleOf(kind || pick(['lin', 'lin', 'neg', 'sq'])), count = R.kind === 'sq' ? 3 : 5, ns = Array.from({ length: count }, (_, i) => i + 1);
    const terms = ns.map(R.fn), right = list(terms);
    const listWhy = R.kind === 'lin' ? `The terms go up by ${R.a} each time, the number in FRONT of n. Finding the first term and then going up by ${Math.abs(R.b)}, the number at the end, is the usual slip.`
      : R.kind === 'neg' ? `The n-term is being subtracted, so the terms go DOWN by ${R.k} each time.`
      : `With n² or a bracket in the rule the gaps are not all the same, so every term has to be worked out by substituting.`;
    return finish(`ff:${R.text}`, `The nth term of a sequence is ${R.text}. Find the first ${count === 5 ? 'five' : 'three'} terms.`, right, [
      nStep({ key: 't1', prompt: `For the 1st term put n = 1:   ${R.sub(1)} = ?`, answer: R.fn(1), wrongs: R.alts.map((g) => g(1)), expr: R.sub(1), why: N_IS, resultText: `1st term: ${f(R.fn(1))}` }),
      nStep({ key: 't2', prompt: `For the 2nd term put n = 2:   ${R.sub(2)} = ?`, answer: R.fn(2), wrongs: R.alts.map((g) => g(2)), expr: R.sub(2), why: `Substitute again. Do not guess the step from the first term: work the rule out with n = 2.`, resultText: `2nd term: ${f(R.fn(2))}` }),
      sStep({ key: 'ans', prompt: `Carry on with n = 3${count === 5 ? ', 4 and 5' : ''}. Which list is right?`, answer: right, wrongs: [...R.alts.map((g) => list(ns.map(g))), list(terms.map((v) => v + 1))], hint: `${right}.`, why: listWhy }),
    ], [...ns.map((n) => `n = ${n}:  ${R.sub(n)} = ${f(R.fn(n))}`), `terms = ${right}`]);
  }

  // one term, a long way along: the 15th term of 6n − 2
  function termSteps(R, P) {
    const v = R.fn(P);
    if (R.form === 'lin') {
      const m = R.a * P;
      return [
        nStep({ key: 'mul', prompt: `${R.a}n means ${R.a} × n. For the ${ord(P)} term n = ${P}:   ${R.a} × ${P} = ?`, answer: m, wrongs: [R.a + P, Number(`${R.a}${P}`), R.a * (P - 1)], expr: `${R.a} × ${P}`,
          why: `The ${ord(P)} term comes straight from the rule with n = ${P}. There is no need to write out all ${P} terms. ${R.a}n is ${R.a} TIMES n, not the digits side by side.`, resultText: `${R.a}n = ${m}` }),
        nStep({ key: 'ans', prompt: `Now finish:   ${m} ${sgn(R.b)} ${Math.abs(R.b)} = ?`, answer: v, wrongs: [m - R.b, R.a * (P + R.b), R.a + P + R.b], expr: `${m} ${sgn(R.b)} ${Math.abs(R.b)}`, why: `Multiplying comes before adding and subtracting, so the ${Math.abs(R.b)} is dealt with last.`, resultText: `${ord(P)} term = ${f(v)}` }),
      ];
    }
    if (R.form === 'c-kn') {
      const m = R.k * P;
      return [
        nStep({ key: 'mul', prompt: `${R.k}n means ${R.k} × n. With n = ${P}:   ${R.k} × ${P} = ?`, answer: m, wrongs: [R.k + P, (R.c - R.k) * P, m + R.k], expr: `${R.k} × ${P}`, why: `Multiply first. Doing ${R.c} − ${R.k} first and then multiplying breaks the order of operations.`, resultText: `${R.k}n = ${m}` }),
        nStep({ key: 'ans', prompt: `Now   ${R.c} ${MI} ${m} = ?`, answer: v, wrongs: [m - R.c, R.c + m, (R.c - R.k) * P], expr: `${R.c} ${MI} ${m}`, why: `The order of a subtraction matters: it is ${R.c} take away ${m}` + (v < 0 ? `, which goes below zero. ${m} − ${R.c} = ${m - R.c}, so the answer is ${f(v)}.` : '.'), resultText: `${ord(P)} term = ${f(v)}` }),
      ];
    }
    if (R.form === '-kn+c') {
      const m = R.k * P;
      return [
        nStep({ key: 'mul', prompt: `${MI}${R.k}n means ${MI}${R.k} × n. With n = ${P}:   ${MI}${R.k} × ${P} = ?`, answer: -m, wrongs: [m, -(R.k + P), -m - R.k], expr: `${MI}${R.k} × ${P}`, why: `A negative times a positive is negative.`, resultText: `${MI}${R.k}n = ${f(-m)}` }),
        nStep({ key: 'ans', prompt: `Now   ${f(-m)} + ${R.c} = ?`, answer: v, wrongs: [-m - R.c, m + R.c, m - R.c], expr: `${f(-m)} + ${R.c}`, why: `Start at ${f(-m)} on the number line and move ${R.c} to the right.`, resultText: `${ord(P)} term = ${f(v)}` }),
      ];
    }
    const sq = P * P, sqStep = nStep({ key: 'sq', prompt: `Powers first. n² means n × n, and n = ${P}:   ${P} × ${P} = ?`, answer: sq, wrongs: [2 * P, P + 2, sq + P], expr: `${P} × ${P}`, why: `n² is n × n, not n × 2.`, resultText: `n² = ${sq}` });
    if (R.form === 'n2+c') return [sqStep, nStep({ key: 'ans', prompt: `Now   ${sq} ${sgn(R.c)} ${Math.abs(R.c)} = ?`, answer: v, wrongs: [2 * P + R.c, sq - R.c, sq], expr: `${sq} ${sgn(R.c)} ${Math.abs(R.c)}`, why: `The power is done before the adding or subtracting.`, resultText: `${ord(P)} term = ${f(v)}` })];
    if (R.form === 'an2+c') {
      const m = R.a * sq;
      return [sqStep,
        nStep({ key: 'mul', prompt: `${R.a}n² means ${R.a} × n². So   ${R.a} × ${sq} = ?`, answer: m, wrongs: [R.a * P * R.a * P, R.a + sq, R.a * 2 * P], expr: `${R.a} × ${sq}`, why: `Only the n is squared. The ${R.a} multiplies afterwards: squaring ${R.a} × ${P} as a whole would give ${R.a * P * R.a * P}.`, resultText: `${R.a}n² = ${m}` }),
        nStep({ key: 'ans', prompt: `Now   ${m} ${sgn(R.c)} ${Math.abs(R.c)} = ?`, answer: v, wrongs: [m - R.c, R.a * P * R.a * P + R.c, m], expr: `${m} ${sgn(R.c)} ${Math.abs(R.c)}`, why: `Powers, then multiplying, then adding and subtracting.`, resultText: `${ord(P)} term = ${f(v)}` })];
    }
    if (R.form === 'n(n-1)' || R.form === 'n(n+1)') {
      const up = R.form === 'n(n+1)', inner = up ? P + 1 : P - 1;
      return [
        nStep({ key: 'br', prompt: `Brackets first, with n = ${P}:   ${P} ${up ? '+' : MI} 1 = ?`, answer: inner, wrongs: [up ? P - 1 : P + 1, P, 2 * P], expr: `${P} ${up ? '+' : MI} 1`, why: `The bracket is worked out before the n outside multiplies it.`, resultText: `bracket = ${inner}` }),
        nStep({ key: 'ans', prompt: `${R.text} means n × the bracket:   ${P} × ${inner} = ?`, answer: v, wrongs: [up ? P * P + 1 : P * P - 1, P + inner, R.alts[2](P)], expr: `${P} × ${inner}`, why: `A letter written against a bracket multiplies it.`, resultText: `${ord(P)} term = ${f(v)}` }),
      ];
    }
    const m = R.a * P;
    return [sqStep,
      nStep({ key: 'mul', prompt: `${R.a}n means ${R.a} × n:   ${R.a} × ${P} = ?`, answer: m, wrongs: [R.a + P, m + R.a, sq], expr: `${R.a} × ${P}`, why: `Each n in the rule is replaced by ${P}: the one that is squared, and this one too.`, resultText: `${R.a}n = ${m}` }),
      nStep({ key: 'ans', prompt: `Add the two parts:   ${sq} + ${m} = ?`, answer: v, wrongs: [2 * P + m, sq + R.a, sq * m], expr: `${sq} + ${m}`, why: `Adding comes last, after the power and the multiplication.`, resultText: `${ord(P)} term = ${f(v)}` })];
  }
  function seqTerm(kind) {
    const R = ruleOf(kind || pick(['lin', 'lin', 'neg', 'sq'])), P = pick(R.kind === 'lin' ? [10, 12, 15, 20, 30, 50, 100] : R.kind === 'neg' ? [3, 10, 20, 30, 40] : [4, 5, 6, 10]);
    return finish(`tm:${R.text}:${P}`, `The nth term of a sequence is ${R.text}. Work out the ${ord(P)} term.`, f(R.fn(P)), termSteps(R, P), [`${ord(P)} term: n = ${P}`, `${R.text} = ${R.sub(P)}`, `= ${f(R.fn(P))}`]);
  }

  // ============================================================ finding the nth term
  // the last step, built from cards. Both signs are on the table, and so is the first term.
  function nthCards(a, b, t, prompt) {
    const ans = nth(a, b), first = t[0], mult = [1, 2, 3, 4].map((n) => a * n);
    const posAn = an(Math.abs(a)), accept = [ans];
    if (b > 0) accept.push(`${f(b)} + ${an(a)}`);
    if (a < 0 && b > 0) accept.push(`${f(b)} ${MI} ${posAn}`);
    const flipped = `${an(a)} ${b < 0 ? '+' : MI} ${f(Math.abs(b))}`;
    const pieces = ans.split(' ');
    const af = Math.abs(first), distractors = uniq([b < 0 ? '+' : MI, af ? f(af) : '', af > 1 ? `${f(af)}n` : '', a < 0 ? posAn : '', 'n']).filter((x) => x && !pieces.includes(x));
    const how = `Compare ${an(a)} (${list(mult)}) with the sequence (${list(t)}): each term is ${b > 0 ? `${f(b)} MORE` : `${f(-b)} LESS`}.`;
    return buildStep({ key: 'ans', prompt, pieces, distractors, solution: ans, hint: `${how} So the nth term is ${ans}.`,
      why: `The number in front of n is the difference. The number after it is whatever turns the ${f(a)} times table into the sequence, and its SIGN matters: check with n = 1. ${ans} gives ${f(a + b)}, the first term. ${flipped} would give ${f(a - b)}.`,
      resultText: `nth term = ${ans}`,
      check: (raw) => {
        const got = norm(raw);
        if (accept.map(norm).includes(got)) return { correct: true };
        if (got === norm(flipped)) return say(`Right numbers, wrong sign. Test it with n = 1: ${flipped} gives ${f(a - b)}, but the first term is ${f(first)}. ${how}`);
        return say(`Not yet. The difference is ${f(a)}, so it starts ${an(a)}. ${how}`);
      } });
  }
  const NTH_KINDS = ['mult', 'up', 'upneg', 'neg', 'down', 'downneg', 'one', 'dec'];
  function nthParams(kd) {
    if (kd === 'mult') return [rand(2, 12), 0];
    if (kd === 'up') return [rand(2, 9), rand(1, 9)];
    if (kd === 'upneg') { const a = pick([3, 4, 5, 6, 7, 8, 9, 10, 20]); return [a, -rand(1, a - 1)]; }
    if (kd === 'neg') { const a = rand(2, 7); return [a, -rand(a + 2, a + 15)]; }
    if (kd === 'down') { const a = -rand(2, 10); return [a, -a + rand(3, 25)]; }
    if (kd === 'downneg') { const a = -rand(2, 7); return [a, Math.random() < 0.5 ? -rand(1, 12) : rand(1, -a - 1)]; }
    if (kd === 'one') return Math.random() < 0.6 ? [1, rand(2, 12)] : [-1, rand(5, 12)];
    return [pick([0.5, 1.5, 2.5, -0.5]), rand(1, 5)];
  }
  function nthSteps(a, b, t, firstPrompt) {
    const mult = [1, 2, 3, 4].map((n) => r1(a * n)), first = t[0];
    const adj = b > 0 ? `add ${f(b)}` : b < 0 ? `subtract ${f(-b)}` : 'nothing, they already match';
    const adjWrongs = b === 0 ? [`add ${f(Math.abs(a))}`, `subtract ${f(Math.abs(a))}`, 'add 1']
      : [b > 0 ? `subtract ${f(b)}` : `add ${f(-b)}`, first >= 0 ? `add ${f(first)}` : `subtract ${f(-first)}`, `add ${f(Math.abs(a))}`, 'nothing, they already match'];
    const s = [
      nStep({ key: 'd', prompt: firstPrompt || `Find the difference: what is added each time to get the next term?  (${f(t[1])} − ${br(t[0])})`, answer: a, wrongs: [-a, first, a + 1, a - 1], expr: `${f(t[1])} − ${br(t[0])}`,
        why: `The common difference is the number in front of n. ${a < 0 ? 'The sequence goes DOWN, so the difference is negative and so is the number in front of n.' : `Going up in ${f(a)}s is what the ${f(a)} times table does, so the rule starts ${an(a)}.`}`, resultText: `difference ${f(a)}, so it starts ${an(a)}` }),
      sStep({ key: 'adj', prompt: `Write ${an(a)} underneath:   ${list(mult)}\nThe sequence is:   ${list(t)}\nWhat do you do to ${f(mult[0])} to get ${f(first)}, to ${f(mult[1])} to get ${f(t[1])}, and so on?`, answer: adj, wrongs: adjWrongs,
        hint: b === 0 ? `They are the same numbers already.` : `${f(mult[0])} ${b > 0 ? '+' : MI} ${f(Math.abs(b))} = ${f(first)}.`,
        why: b === 0 ? `The sequence IS the ${f(a)} times table, so nothing needs adding.` : `Go from the times table TO the sequence, not the other way round. ${f(mult[0])} to ${f(first)} is ${b > 0 ? `up ${f(b)}, so add` : `down ${f(-b)}, so subtract`}. Getting this direction backwards is what turns ${nth(a, b)} into ${an(a)} ${b < 0 ? '+' : MI} ${f(Math.abs(b))}.`, resultText: b === 0 ? 'nothing to add' : `${adj} each time` }),
    ];
    if (b === 0) s.push(buildStep({ key: 'ans', prompt: 'Build the nth term.', pieces: [an(a)], distractors: ['+', MI, f(Math.abs(a)), 'n'], solution: an(a), hint: `The sequence is the ${f(a)} times table, so the nth term is ${an(a)}.`,
      why: `The 1st term is ${f(a)} × 1, the 2nd is ${f(a)} × 2, so the nth is ${f(a)} × n, written ${an(a)}. Nothing is added: with n = 1, ${an(a)} + ${f(a)} would give ${f(2 * a)}, not ${f(a)}.`, resultText: `nth term = ${an(a)}`,
      check: (raw) => (norm(raw) === an(a) ? { correct: true } : say(`Not that. The sequence already IS the ${f(a)} times table, so there is nothing to add or take away: the nth term is ${an(a)}.`)) }));
    else s.push(nthCards(a, b, t, 'Build the nth term.'));
    return s;
  }
  const nthLines = (a, b, t) => [`difference = ${f(a)}, so it starts ${an(a)}`, `${an(a)} gives:  ${list([1, 2, 3, 4].map((n) => r1(a * n)))}`, `sequence:  ${list(t)}`, b === 0 ? 'they match' : `each term is ${b > 0 ? `${f(b)} more` : `${f(-b)} less`}`, `nth term = ${nth(a, b)}`];
  function seqNth(kind) {
    const kd = kind || pick(NTH_KINDS), [a, b] = nthParams(kd), t = [1, 2, 3, 4].map((n) => r1(a * n + b));
    return finish(`nt:${kd}:${list(t)}`, `Find the nth term of this sequence:   ${list(t)}, …`, nth(a, b), nthSteps(a, b, t), nthLines(a, b, t));
  }

  // ============================================================ which term? is it in the sequence?
  function solveSteps(a, b, v) {
    const u = v - b, n = u / a, op = b > 0 ? MI : '+', ab = Math.abs(b);
    return [
      nStep({ key: 'inv', prompt: `${nth(a, b)} = ${v}. Undo the “${sgn(b)} ${ab}” on both sides:   ${v} ${op} ${ab} = ?`, answer: u, wrongs: [v + b, v, u + a], expr: `${v} ${op} ${ab}`,
        why: `Whatever was done last is undone first, with the OPPOSITE operation: ${b > 0 ? 'a + is undone by a −' : 'a − is undone by a +'}.`, resultText: `${a}n = ${u}` }),
      nStep({ key: 'div', prompt: `${a}n = ${u}. ${a}n means ${a} × n, so divide:   ${u} ÷ ${a} = ?`, answer: n, wrongs: [u, n + 1, n - 1, Number.isInteger((v + b) / a) ? (v + b) / a : NaN], expr: `${u} ÷ ${a}`, why: `Multiplying by ${a} is undone by dividing by ${a}.`, resultText: `n = ${f(n)}` }),
    ];
  }
  const eqStep = (a, b, v, what) => sStep({ key: 'eq', prompt: `${what} Which equation says that?`, answer: `${nth(a, b)} = ${v}`, wrongs: [`${a} × ${v} ${sgn(b)} ${Math.abs(b)}`, `n = ${v}`, `${a}n = ${v}`],
    hint: `${nth(a, b)} = ${v}.`, why: `${v} is the VALUE of a term, not its position. So ${v} does not go in place of n: the whole rule is set equal to ${v}, and n is what you solve for.`, resultText: `${nth(a, b)} = ${v}` });
  function seqPosition() {
    const a = rand(2, 9), b = nz(-9, 20), n = rand(5, 30), v = a * n + b;
    return finish(`ps:${nth(a, b)}:${v}`, `The nth term of a sequence is ${nth(a, b)}. Which term of the sequence is equal to ${v}? Give its position, n.`, f(n),
      [eqStep(a, b, v, `Some term is equal to ${v}.`), ...solveSteps(a, b, v)], [`${nth(a, b)} = ${v}`, `${a}n = ${v - b}`, `n = ${n}`]);
  }
  const NO = 'No, n would not be a whole number';
  function isInSteps(a, b, v, yesText, tooBig) {
    const u = v - b, q = Math.floor(u / a), r = u - a * q, yes = r === 0, ans = yes ? yesText(q) : NO;
    return { ans, yes, q, r, steps: [
      solveSteps(a, b, v)[0],
      sStep({ key: 'div', prompt: `${a}n = ${u}, so n = ${u} ÷ ${a}. How does that division come out?`, answer: yes ? `${q} exactly` : `${q} remainder ${r}`,
        wrongs: yes ? [`${q} remainder 1`, `${q + 1} exactly`, `${q - 1} exactly`] : [`${q} exactly`, `${q + 1} exactly`, `${q} remainder ${r === 1 ? 2 : r - 1}`],
        hint: `${a} × ${q} = ${a * q}${yes ? '' : `, and ${u} − ${a * q} = ${r} left over`}.`, why: `${a} × ${q} = ${a * q}. ${yes ? `That is exactly ${u}, with nothing left over.` : `That leaves ${r} over, so ${u} is not in the ${a} times table.`}`, resultText: yes ? `n = ${q}` : `n = ${q} remainder ${r}` }),
      sStep({ key: 'ans', prompt: `n is the POSITION of a term, so it has to be a whole number. Is ${v} in the sequence?`, answer: ans, wrongs: yes ? [NO, yesText(q + 1), tooBig] : [yesText(q), yesText(q + 1), tooBig], hint: `${ans}.`,
        why: yes ? `n came out as the whole number ${q}, so ${v} really is a term: the ${ord(q)} one.` : `There is a 1st term and a 2nd term, but no term number ${q}-and-a-bit. A number is in the sequence only when solving gives a whole n.` }),
    ], lines: [`${nth(a, b)} = ${v}`, `${a}n = ${u}`, yes ? `n = ${q}, a whole number: yes` : `n = ${u} ÷ ${a} = ${q} remainder ${r}: not a whole number, so no`] };
  }
  function seqIsIn(yes) {
    const want = yes == null ? Math.random() < 0.5 : yes, a = rand(3, 9), b = nz(-6, 9), n = rand(8, 40), v = a * n + b + (want ? 0 : rand(1, a - 1));
    const S = isInSteps(a, b, v, (q) => `Yes, it is the ${ord(q)} term`, `No, ${v} is too big`);
    return finish(`in:${nth(a, b)}:${v}`, `The nth term of a sequence is ${nth(a, b)}. Is ${v} a term in this sequence?`, S.ans, S.steps, S.lines);
  }

  // ============================================================ picture sequences
  const SQ3 = Math.sqrt(3);
  const SHAPES = {
    tri: { a: 2, b: 1, per: 3, one: 'triangle', width: (n) => (n + 1) * 13, height: 22.5,
      edges(n) { const v = Array.from({ length: n + 2 }, (_, k) => [k * 13, k % 2 ? 0 : 22.5]), e = []; for (let k = 0; k <= n; k++) e.push([v[k], v[k + 1]]); for (let k = 0; k < n; k++) e.push([v[k], v[k + 2]]); return e; } },
    sq: { a: 3, b: 1, per: 4, one: 'square', width: (n) => n * 24, height: 24,
      edges(n) { const e = []; for (let i = 0; i <= n; i++) e.push([[i * 24, 0], [i * 24, 24]]); for (let i = 0; i < n; i++) { e.push([[i * 24, 0], [i * 24 + 24, 0]]); e.push([[i * 24, 24], [i * 24 + 24, 24]]); } return e; } },
    hex: { a: 5, b: 1, per: 6, one: 'hexagon', width: (n) => n * 14 * SQ3, height: 28,
      edges(n) { const s = 14, w = s * SQ3, e = []; for (let i = 0; i < n; i++) { const cx = w / 2 + i * w, P = [[cx, 0], [cx + w / 2, s / 2], [cx + w / 2, 1.5 * s], [cx, 2 * s], [cx - w / 2, 1.5 * s], [cx - w / 2, s / 2]]; for (let k = 0; k < 6; k++) if (!(k === 4 && i > 0)) e.push([P[k], P[(k + 1) % 6]]); } return e; } },
  };
  function picture(key) {
    const S = SHAPES[key]; let x = 12, body = '';
    for (let n = 1; n <= 3; n++) {
      const w = S.width(n), slot = Math.max(w, 58), ox = x + (slot - w) / 2;
      for (const [[x1, y1], [x2, y2]] of S.edges(n)) {
        const dx = x2 - x1, dy = y2 - y1, k = 0.13;
        body += `<line x1="${(ox + x1 + dx * k).toFixed(1)}" y1="${(10 + y1 + dy * k).toFixed(1)}" x2="${(ox + x2 - dx * k).toFixed(1)}" y2="${(10 + y2 - dy * k).toFixed(1)}" stroke="#12324a" stroke-width="3" stroke-linecap="round"/>`;
      }
      body += `<text x="${(x + slot / 2).toFixed(1)}" y="${S.height + 30}" font-size="11" fill="#12324a" font-weight="700" text-anchor="middle">Pattern ${n}</text>`;
      x += slot + 16;
    }
    const Wd = Math.ceil(x - 4), H = Math.ceil(S.height + 38);
    return `<svg viewBox="0 0 ${Wd} ${H}" width="${Wd}" height="${H}" role="img" aria-label="The first three stick patterns">${body}</svg>`;
  }
  const PIC_INTRO = 'Here are the first three patterns in a sequence made from sticks.';
  const picT = (S, n) => S.a * n + S.b;
  const picD = (S) => nStep({ key: 'd', prompt: `Count the sticks: Pattern 1 has ${picT(S, 1)}, Pattern 2 has ${picT(S, 2)}, Pattern 3 has ${picT(S, 3)}. How many sticks are ADDED each time?`, answer: S.a, wrongs: [S.per, picT(S, 1), S.a - 1], expr: `${picT(S, 2)} − ${picT(S, 1)}`,
    why: `Each new ${S.one} shares a side with the one before it, so it needs only ${S.a} new sticks, not ${S.per}. Counting ${S.per} for every ${S.one} counts the shared sticks twice.`, resultText: `+${S.a} sticks each time` });
  const picNthPick = (S) => sStep({ key: 'nth', prompt: `The difference is ${S.a}, so compare with ${S.a}n:  ${list([1, 2, 3].map((n) => S.a * n))}. The sticks are  ${list([1, 2, 3].map((n) => picT(S, n)))}. What is the nth term?`, answer: nth(S.a, S.b),
    wrongs: [`${S.per}n`, nth(S.a, -S.b), nth(S.a, picT(S, 1)), `n + ${S.a}`], hint: `${nth(S.a, S.b)}.`, why: `Each number of sticks is ${S.b} more than the ${S.a} times table, so the rule is ${nth(S.a, S.b)}. Check with n = 1: ${S.a} + ${S.b} = ${picT(S, 1)} sticks. The +${S.b} is the one stick that closes the first ${S.one}.`, resultText: `sticks = ${nth(S.a, S.b)}` });
  function seqPicture(kind, shape) {
    const kd = kind || pick(['count', 'nth', 'big']), key = shape || pick(Object.keys(SHAPES)), S = SHAPES[key], extra = { diagram: picture(key) };
    const t = [1, 2, 3].map((n) => picT(S, n));
    if (kd === 'count') {
      const k = pick([4, 5, 6]), v = picT(S, k);
      return finish(`pc:count:${key}:${k}`, `${PIC_INTRO} How many sticks are in Pattern ${k}?`, v, [
        nStep({ key: 'c3', prompt: 'Count the sticks in Pattern 3.', answer: t[2], wrongs: [3 * S.per, t[2] + 1, t[1]], expr: 'the sticks in Pattern 3', hint: `Pattern 3 has ${t[2]} sticks.`,
          why: `Count every stick once. Three separate ${S.one}s would need ${3 * S.per}, but here neighbours share a stick, so there are fewer.`, resultText: `Pattern 3: ${t[2]} sticks` }),
        picD(S),
        nStep({ key: 'ans', prompt: `Carry on from Pattern 3 (${t[2]} sticks), adding ${S.a} each time. Pattern ${k} has ?`, answer: v, wrongs: [picT(S, k - 1), S.per * k, v + 1, picT(S, k + 1)], expr: `${t[2]} + ${k - 3} × ${S.a}`,
          why: `Pattern ${k} is ${k - 3} step${k - 3 > 1 ? 's' : ''} after Pattern 3, and each step adds ${S.a} sticks.`, resultText: `Pattern ${k}: ${v} sticks` }),
      ], [`sticks: ${list(t)}  (+${S.a} each time)`, `Pattern ${k} = ${t[2]} + ${k - 3} × ${S.a}`, `= ${v}`], extra);
    }
    if (kd === 'nth') {
      return finish(`pc:nth:${key}`, `${PIC_INTRO} Find the nth term for the number of sticks.`, nth(S.a, S.b), nthSteps(S.a, S.b, [1, 2, 3, 4].map((n) => picT(S, n)), picD(S).prompt), nthLines(S.a, S.b, [1, 2, 3, 4].map((n) => picT(S, n))), extra);
    }
    const k = pick([10, 12, 15, 20, 30, 50]), m = S.a * k, v = m + S.b;
    return finish(`pc:big:${key}:${k}`, `${PIC_INTRO} How many sticks are in Pattern ${k}?`, v, [
      picD(S), picNthPick(S),
      nStep({ key: 'mul', prompt: `Pattern ${k} means n = ${k}.   ${S.a} × ${k} = ?`, answer: m, wrongs: [S.a + k, S.per * k, m + S.a], expr: `${S.a} × ${k}`, why: `Finding the ${ord(k)} pattern means substituting ${k} into the nth term. Nobody draws ${k} patterns.`, resultText: `${S.a}n = ${m}` }),
      nStep({ key: 'ans', prompt: `Now add the ${S.b}:   ${m} + ${S.b} = ?`, answer: v, wrongs: [S.per * k, m, m - S.b, picT(S, 3) * Math.round(k / 3)], expr: `${m} + ${S.b}`, why: `Multiply first, then add. Scaling up a small pattern (Pattern ${k} is not ${k} lots of Pattern 1) does not work, because the shared sticks spoil it.`, resultText: `Pattern ${k}: ${v} sticks` }),
    ], [`sticks: ${list(t)}  (+${S.a} each time)`, `nth term = ${nth(S.a, S.b)}`, `Pattern ${k} = ${S.a} × ${k} + ${S.b}`, `= ${v}`], extra);
  }

  // ============================================================ ten guided problems
  function pWhich(shape) {
    const key = shape || pick(Object.keys(SHAPES)), S = SHAPES[key], n = rand(12, 30), v = picT(S, n);
    return finish(`pw:${key}:${v}`, `${PIC_INTRO} Which pattern number uses exactly ${v} sticks?`, f(n), [picD(S), picNthPick(S), ...solveSteps(S.a, S.b, v)],
      [`nth term = ${nth(S.a, S.b)}`, `${nth(S.a, S.b)} = ${v}`, `${S.a}n = ${v - S.b}`, `n = ${n}`], { diagram: picture(key) });
  }
  function pPicIsIn(shape) {
    const key = shape || pick(Object.keys(SHAPES)), S = SHAPES[key], n = rand(8, 25), v = picT(S, n) + (Math.random() < 0.6 ? rand(1, S.a - 1) : 0);
    const R = isInSteps(S.a, S.b, v, (q) => `Yes, Pattern ${q}`, 'No, that is too many sticks');
    return finish(`pi:${key}:${v}`, `${PIC_INTRO} Can a pattern in this sequence be made with exactly ${v} sticks, with none left over?`, R.ans, [picNthPick(S), ...R.steps], [`nth term = ${nth(S.a, S.b)}`, ...R.lines], { diagram: picture(key) });
  }
  const NAMES = ['Sara', 'Omar', 'Lina', 'Yusuf', 'Maya', 'Adam', 'Noor', 'Zayd'];
  const CTX = [
    { ab: () => [rand(3, 9), rand(2, 15)], intro: (A, t) => `${A} saves the same amount every week. After week 1 ${A} has £${t[0]}, after week 2 £${t[1]} and after week 3 £${t[2]}.`, ask: (A, k) => `How many pounds will ${A} have after week ${k}?`, when: (A, v) => `After which week will ${A} have exactly £${v}?`, thing: 'pounds' },
    { ab: () => [rand(2, 6), rand(3, 12)], intro: (A, t) => `A sunflower grows by the same amount every week. In week 1 it is ${t[0]} cm tall, in week 2 it is ${t[1]} cm and in week 3 it is ${t[2]} cm.`, ask: (A, k) => `How tall, in cm, will it be in week ${k}?`, when: (A, v) => `In which week will it be exactly ${v} cm tall?`, thing: 'cm' },
    { ab: () => [pick([2, 4]), 2], intro: (A, t) => `Tables are pushed together in a row. 1 table seats ${t[0]} people, 2 tables seat ${t[1]} and 3 tables seat ${t[2]}.`, ask: (A, k) => `How many people can sit at a row of ${k} tables?`, when: (A, v) => `How many tables are needed to seat exactly ${v} people?`, thing: 'seats' },
    { ab: () => [pick([3, 4, 5]), pick([1, 2, 3])], intro: (A, t) => `A bracelet is made of links. 1 link uses ${t[0]} lengths of silver, 2 links use ${t[1]} and 3 links use ${t[2]}.`, ask: (A, k) => `How many lengths of silver are needed for ${k} links?`, when: (A, v) => `How many links can be made from exactly ${v} lengths of silver?`, thing: 'lengths' },
  ];
  function ctxStart(idx) {
    const i = idx == null ? rand(0, CTX.length - 1) : idx, C = CTX[i], [a, b] = C.ab(), A = pick(NAMES), t = [1, 2, 3].map((n) => a * n + b);
    const dStep = nStep({ key: 'd', prompt: `The numbers are ${list(t)}. How much is added each time?`, answer: a, wrongs: [t[0], b, a + 1], expr: `${t[1]} − ${t[0]}`, why: `The same amount is added every time, so this is a linear sequence and the difference is the number in front of n.`, resultText: `+${a} each time` });
    const nthStep = sStep({ key: 'nth', prompt: `Compare ${a}n (${list([1, 2, 3].map((n) => a * n))}) with ${list(t)}. What is the nth term?`, answer: nth(a, b), wrongs: [nth(a, -b), nth(b, a), nth(a, t[0]), `n + ${a}`], hint: `${nth(a, b)}.`,
      why: `Each number is ${b} more than the ${a} times table. Check with n = 1: ${a} + ${b} = ${t[0]}.`, resultText: `nth term = ${nth(a, b)}` });
    return { i, C, a, b, A, t, dStep, nthStep };
  }
  function pCtxTerm(idx) {
    const X = ctxStart(idx), { a, b, C, A, t } = X, k = pick([10, 12, 15, 20, 25, 30]), m = a * k, v = m + b;
    return finish(`cx:term:${X.i}:${a},${b},${k}`, `${C.intro(A, t)} ${C.ask(A, k)}`, v, [X.dStep, X.nthStep,
      nStep({ key: 'mul', prompt: `Put n = ${k} into ${nth(a, b)}.   ${a} × ${k} = ?`, answer: m, wrongs: [a + k, t[0] * k, m + a], expr: `${a} × ${k}`, why: `The rule turns a position straight into its number. There is no need to list every one up to ${k}.`, resultText: `${a}n = ${m}` }),
      nStep({ key: 'ans', prompt: `${m} + ${b} = ?`, answer: v, wrongs: [t[0] * k, m, m - b, (a + b) * k + 1], expr: `${m} + ${b}`, why: `Multiplying the first number by ${k} (${t[0]} × ${k} = ${t[0] * k}) is wrong: the ${b} is only counted once, not ${k} times.`, resultText: `${v} ${C.thing}` }),
    ], [`${list(t)}: +${a} each time`, `nth term = ${nth(a, b)}`, `n = ${k}:  ${a} × ${k} + ${b}`, `= ${v}`]);
  }
  function pCtxWhen(idx) {
    const X = ctxStart(idx), { a, b, C, A, t } = X, n = rand(9, 30), v = a * n + b;
    return finish(`cx:when:${X.i}:${a},${b},${v}`, `${C.intro(A, t)} ${C.when(A, v)}`, f(n), [X.dStep, X.nthStep, ...solveSteps(a, b, v)],
      [`${list(t)}: +${a} each time`, `nth term = ${nth(a, b)}`, `${nth(a, b)} = ${v}`, `${a}n = ${v - b}`, `n = ${n}`]);
  }
  function pTwoTerms() {
    const d = pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]), i = pick([2, 3]), j = i + pick([2, 3, 4]), k = pick([10, 12, 20]), first = d > 0 ? rand(-5, 15) : rand(20, 60);
    const tm = (n) => first + (n - 1) * d, change = tm(j) - tm(i), more = k - j, v = tm(k);
    return finish(`tt:${i},${tm(i)},${j},${tm(j)},${k}`, `In a linear sequence the ${ord(i)} term is ${f(tm(i))} and the ${ord(j)} term is ${f(tm(j))}. Find the ${ord(k)} term.`, f(v), [
      nStep({ key: 'chg', prompt: `How much does the sequence change between those two terms?   ${f(tm(j))} − ${br(tm(i))} = ?`, answer: change, wrongs: [-change, tm(j) + tm(i), change + d], expr: `${f(tm(j))} − ${br(tm(i))}`, why: `Later term minus earlier term. Negative means the sequence is going down.`, resultText: `change: ${f(change)}` }),
      nStep({ key: 'd', prompt: `From the ${ord(i)} term to the ${ord(j)} term is ${j - i} steps. One step is ${f(change)} ÷ ${j - i} = ?`, answer: d, wrongs: [change, -d, d + 1], expr: `${f(change)} ÷ ${j - i}`, why: `${j} − ${i} = ${j - i} jumps, and in a linear sequence every jump is the same size.`, resultText: `common difference: ${f(d)}` }),
      nStep({ key: 'ans', prompt: `The ${ord(k)} term is ${more} steps after the ${ord(j)} term.   ${f(tm(j))} + ${more} × ${br(d)} = ?`, answer: v, wrongs: [tm(k - 1), tm(k + 1), tm(j) + more * change, d * k], expr: `${f(tm(j))} + ${more} × ${br(d)}`, why: `${k} − ${j} = ${more} more jumps of ${f(d)} each. Multiply first, then add.`, resultText: `${ord(k)} term = ${f(v)}` }),
    ], [`${f(tm(j))} − ${br(tm(i))} = ${f(change)}, over ${j - i} steps`, `common difference = ${f(d)}`, `${ord(k)} term = ${f(tm(j))} + ${more} × ${br(d)}`, `= ${f(v)}`]);
  }
  function pFirstOver() {
    let a, b, L; do { a = rand(3, 9); b = nz(-6, 9); L = pick([50, 100, 150, 200]); } while ((L - b) % a === 0);
    const u = L - b, q = Math.floor(u / a), r = u - a * q, n = q + 1, v = a * n + b;
    return finish(`fo:${nth(a, b)}:${L}`, `The nth term of a sequence is ${nth(a, b)}. Find the first term in the sequence that is greater than ${L}.`, f(v), [
      nStep({ key: 'inv', prompt: `Find where the sequence reaches ${L}. Set ${nth(a, b)} = ${L} and undo the “${sgn(b)} ${Math.abs(b)}”:   ${L} ${b > 0 ? MI : '+'} ${Math.abs(b)} = ?`, answer: u, wrongs: [L + b, L, u + a], expr: `${L} ${b > 0 ? MI : '+'} ${Math.abs(b)}`, why: `Solving the equation shows whereabouts in the sequence ${L} would sit.`, resultText: `${a}n = ${u}` }),
      nStep({ key: 'n', prompt: `${u} ÷ ${a} = ${q} remainder ${r}, so ${L} falls between the ${ord(q)} and ${ord(q + 1)} terms. Which n gives the first term GREATER than ${L}?`, answer: n, wrongs: [q, q - 1, n + 1], expr: `${q} + 1`, hint: `The ${ord(q)} term is still below ${L}, so it is n = ${n}.`, why: `n must be a whole number. The ${ord(q)} term is ${f(a * q + b)}, just under ${L}. The next one is the first to pass it.`, resultText: `n = ${n}` }),
      nStep({ key: 'ans', prompt: `The question asks for the TERM, not its position.   ${a} × ${n} ${sgn(b)} ${Math.abs(b)} = ?`, answer: v, wrongs: [a * q + b, n, v + a, L + 1], expr: `${a} × ${n} ${sgn(b)} ${Math.abs(b)}`, why: `Substitute n = ${n} back into the rule. Read the question again at the end: it wants the term itself.`, resultText: `first term over ${L}: ${f(v)}` }),
    ], [`${nth(a, b)} = ${L}`, `${a}n = ${u}, n = ${q} remainder ${r}`, `so n = ${n}`, `term = ${a} × ${n} ${sgn(b)} ${Math.abs(b)} = ${f(v)}`]);
  }
  function pFib() {
    const [a, b] = pick(FIB_STARTS.filter((s) => s[0] !== s[1])), k = pick([7, 7, 8]), t = fibFrom(a, b, k);
    return finish(`fb:${a},${b},${k}`, `In a Fibonacci-type sequence each term is the sum of the two terms before it. The sequence starts ${a}, ${b}, … Find the ${ord(k)} term.`, t[k - 1], [
      nStep({ key: 't3', prompt: `The 3rd term is the first two added:   ${a} + ${b} = ?`, answer: t[2], wrongs: [b + (b - a), a * b, t[2] + a], expr: `${a} + ${b}`, why: `The rule is not “add ${b - a}”. Each term is the sum of the TWO before it.`, resultText: `${list(t.slice(0, 3))}` }),
      nStep({ key: 't5', prompt: `The 4th term is ${b} + ${t[2]} = ${t[3]}. Now the 5th:   ${t[2]} + ${t[3]} = ?`, answer: t[4], wrongs: [t[3] + (t[3] - t[2]) + 1, t[3] * 2, t[4] + 1], expr: `${t[2]} + ${t[3]}`, why: `Always the last two terms. Write the sequence down as you go, so nothing has to be held in your head.`, resultText: `${list(t.slice(0, 5))}` }),
      nStep({ key: 'ans', prompt: `Keep going: ${list(t.slice(0, k - 1))}. The ${ord(k)} term is   ${t[k - 3]} + ${t[k - 2]} = ?`, answer: t[k - 1], wrongs: [t[k - 2], t[k - 1] + t[k - 2], t[k - 2] * 2, t[k - 2] + (t[k - 2] - t[k - 3]) + 1], expr: `${t[k - 3]} + ${t[k - 2]}`, why: `Count the positions carefully: the ${ord(k)} term is the ${ord(k)} number in the list, counting the two you were given.`, resultText: `${ord(k)} term = ${t[k - 1]}` }),
    ], [`${list(t)}`, `${ord(k)} term = ${t[k - 3]} + ${t[k - 2]}`, `= ${t[k - 1]}`]);
  }
  const PROBLEMS = [() => seqPicture('count'), () => seqPicture('nth'), () => seqPicture('big'), () => pWhich(), () => pCtxTerm(), () => pCtxWhen(), pTwoTerms, () => pPicIsIn(), pFirstOver, pFib];
  let pi = 0;
  const seqProblems = () => PROBLEMS[pi++ % PROBLEMS.length]();

  // ============================================================ the exam: 20 + 2
  const EXAM_MAIN = (k) => [
    () => seqGenerate(['add', 'sub', 'cross', 'dec', 'mul', 'cross'][k - 1]), () => seqNext(pick(['up', 'down', 'neg'])), () => seqNext('dec'), seqMissing, () => seqNext('fib'),
    () => seqNext(pick(['tri', 'sq', 'geo'])), () => seqSpecial(), () => seqType(pick(['lin', 'geo'])), () => seqType(pick(['fib', 'quad', 'lin'])), () => seqFirst('lin'),
    () => seqTerm('lin'), () => seqTerm('neg'), () => (k % 2 ? seqTerm('sq') : seqFirst('sq')), () => seqNth(pick(['up', 'mult', 'one'])), () => seqNth('upneg'),
    () => seqNth(pick(['neg', 'upneg'])), () => seqNth(pick(['down', 'downneg'])), seqPosition, () => seqIsIn(), () => seqPicture(k % 2 ? 'nth' : 'big'),
  ];
  const BONUS_A = [() => seqPicture('big'), () => pCtxTerm(), pTwoTerms, () => pCtxTerm(), pFib, pTwoTerms];
  const BONUS_B = [() => pWhich(), pFirstOver, () => pCtxWhen(), () => pPicIsIn(), () => pWhich(), pFirstOver];
  function seqExamPaper(k) {
    const i = ((k - 1) % 6 + 6) % 6;
    return T().examPaper({ typed: true, main: EXAM_MAIN(i + 1), bonus: [BONUS_A[i], BONUS_B[i]] });
  }

  const api = { seqGenerate, _seqGenKinds: GEN_KINDS, seqNext, seqMissing, seqType, seqSpecial, seqFirst, seqTerm, seqNth, seqPosition, seqIsIn, seqPicture, seqProblems, seqExamPaper,
    pWhich, pPicIsIn, pCtxTerm, pCtxWhen, pTwoTerms, pFirstOver, pFib,
    _seqProblems: PROBLEMS, _seqShapes: SHAPES, _seqNextKinds: NEXT_KINDS, _seqNthKinds: NTH_KINDS, _seqCtx: CTX.length };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
