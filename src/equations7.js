/* equations7.js — Year 7, Topic 7: Linear equations.

   The three learning intentions of the topic:
     LI1  solve equations with the unknown on one side   x + 7 = 12, 3x − 4 = 11, x/4 + 3 = 8, 3(x + 4) = 27
     LI2  solve equations with unknowns on both sides    5x + 3 = 2x + 18, 3(x + 2) = x + 14
     LI3  form and solve equations                       from angles on parallel lines, shapes and words

   The method is the one in the class book: a line down the middle, and whatever is done to
   one side is done to the other. So every solving step names the move ("take 5 from BOTH
   sides") and asks only for what the number side becomes. The last thing done to the letter
   is the first thing undone.

   Forming starts where the class started it: two angles on parallel lines, name the pair,
   write the equation, solve, check. Those drawings come from geometry7.js.

   The slips this is built against: undoing + with + (3x + 5 = 20 giving 3x = 25), dividing
   before the number has been moved, losing the minus in 20 − 3x, multiplying only the first
   term in a bracket, adding the x terms when they sit on opposite sides, and doubling only
   one side of a rectangle for its perimeter.

   The exam (eqExamPaper) is 20 questions + 2 bonus, the format in unaided.js. */
(function (root) {
  const W = root.WAC || require('./topics.js');
  const pickStep = W._pickStep;
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const nz = (a, b) => { let v = 0; while (v === 0) v = rand(a, b); return v; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const T = () => root.WAC;
  const MI = '−';
  const r1 = (v) => Math.round(v * 100) / 100;
  const f = (v) => { const r = r1(v); return r < 0 ? MI + Math.abs(r) : String(Math.abs(r)); };
  const br = (v) => (v < 0 ? `(${f(v)})` : f(v));
  const SUBJ = 'y7eq';
  const LETTERS = ['x', 'x', 'x', 'x', 'y', 'n', 'p', 't', 'k', 'm', 'w'];
  const NAMES = ['Aisha', 'Omar', 'Maya', 'Yusuf', 'Leila', 'Noah', 'Sara', 'Adam'];

  const lx = (a, L) => (a === 1 ? L : a === -1 ? MI + L : f(a) + L);
  const lin = (a, b, L) => (b === 0 ? lx(a, L) : `${lx(a, L)} ${b < 0 ? MI : '+'} ${f(Math.abs(b))}`);
  const sg = (b) => (b < 0 ? MI : '+');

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

  // ============================================================ the balance method
  /* aL + b = c, one move at a time. With flip the letter sits on the right: c = aL + b. */
  function undo(a, b, c, L, flip) {
    const u = c - b, x = r1(u / a), steps = [], lines = [];
    const show = (l, r) => (flip ? `${r} = ${l}` : `${l} = ${r}`);
    if (b !== 0) {
      const ab = Math.abs(b), op = b > 0 ? MI : '+';
      steps.push(nStep({ key: 'inv', prompt: `${show(lin(a, b, L), f(c))}\n${b > 0 ? `Take ${f(ab)} from` : `Add ${f(ab)} to`} BOTH sides. What does the number side become?   ${f(c)} ${op} ${f(ab)} = ?`,
        answer: u, wrongs: [c + b, -u, c, u + a], expr: `${f(c)} ${op} ${f(ab)}`,
        why: `The “${sg(b)} ${f(ab)}” is undone by its opposite, “${op} ${f(ab)}”. Doing the same to both sides keeps the equation balanced: that is the line down the middle in the class book. Using “${sg(b)} ${f(ab)}” again would give ${f(c + b)}, which is the slip to watch.`,
        resultText: show(lx(a, L), f(u)) }));
      lines.push(show(lx(a, L), f(u)));
    }
    if (a !== 1) {
      steps.push(nStep({ key: 'div', prompt: `${show(lx(a, L), f(u))}\n${lx(a, L)} means ${br(a)} × ${L}. Divide BOTH sides by ${br(a)}:   ${f(u)} ÷ ${br(a)} = ?`,
        answer: x, wrongs: [u - a, -x, Math.abs(u * a) < 400 ? u * a : NaN, x + 1], expr: `${f(u)} ÷ ${br(a)}`,
        why: `Multiplying by ${f(a)} is undone by dividing by ${f(a)}.` + (x < 0 ? ' A negative answer is fine: the signs tell you so.' : '') + (Number.isInteger(x) ? '' : ' The answer does not have to be a whole number.'),
        resultText: `${L} = ${f(x)}` }));
      lines.push(`${L} = ${f(x)}`);
    }
    return { steps, lines, x };
  }
  const moveStep = (answer, wrongs, prompt, why) => sStep({ key: 'op', prompt, answer, wrongs, hint: `${answer[0].toUpperCase()}${answer.slice(1)}.`, why, resultText: answer });

  // ============================================================ LI1: one step
  const ONE = ['add', 'sub', 'mul', 'div', 'neg', 'flip', 'minusx', 'dec'];
  function eqOne(kind) {
    const kd = kind || pick(ONE), L = pick(LETTERS);
    const ask = `What do you do to BOTH sides to leave ${L} on its own?`;
    const opts = (k) => [`add ${f(k)}`, `subtract ${f(k)}`, `multiply by ${f(k)}`, `divide by ${f(k)}`];
    let eq, U, x, mv, why;
    const addForm = (a, c, flip) => { U = undo(1, a, c, L, flip); x = U.x; eq = flip ? `${f(c)} = ${lin(1, a, L)}` : `${lin(1, a, L)} = ${f(c)}`; mv = a > 0 ? 1 : 0; why = a > 0 ? `${Math.abs(a)} was ADDED to ${L}, so take it away again.` : `${Math.abs(a)} was TAKEN from ${L}, so add it back.`; return Math.abs(a); };
    const mulForm = (a, c, flip) => { U = undo(a, 0, c, L, flip); x = U.x; eq = flip ? `${f(c)} = ${lx(a, L)}` : `${lx(a, L)} = ${f(c)}`; mv = 3; why = `${lx(a, L)} is ${br(a)} × ${L}. The opposite of multiplying is dividing.`; return a; };
    let k;
    if (kd === 'add') { const a = rand(3, 30); k = addForm(a, a + rand(2, 40)); }
    else if (kd === 'sub') { const a = rand(2, 30); k = addForm(-a, rand(0, 30)); }
    else if (kd === 'mul') { const a = rand(2, 12); k = mulForm(a, a * rand(2, 12)); }
    else if (kd === 'neg') {
      const v = pick([0, 1, 2, 3]);
      if (v === 0) { const a = rand(8, 25); k = addForm(a, rand(1, a - 2)); }
      else if (v === 1) { const a = rand(2, 9); k = addForm(-a, -rand(a + 1, a + 12)); }
      else if (v === 2) { const a = rand(2, 9); k = mulForm(a, -a * rand(2, 9)); }
      else { const a = rand(2, 9); k = mulForm(-a, a * rand(2, 9)); why += ` Dividing a positive number by a negative one gives a negative answer.`; }
    } else if (kd === 'dec') {
      // CGP 9.1: x + 2.5 = 2, and 4x = 6
      if (Math.random() < 0.5) { const a = (rand(1, 9) * 10 + rand(1, 9)) / 10; k = addForm(Math.random() < 0.5 ? a : -a, rand(5, 90) / 10); } else { const a = pick([2, 4, 6, 8]); k = mulForm(a, a * (rand(0, 9) + 0.5)); }
    } else if (kd === 'minusx') {
      // CGP 9.1 Example 2: 15 − x = 7. Add x to both sides, so there is no minus in front of it.
      const b = rand(5, 40), xv = Math.random() < 0.7 ? rand(1, b - 1) : -rand(1, 9), c = b - xv; eq = `${b} ${MI} ${L} = ${c}`;
      const mid = `${b} = ${L} + ${c}`;
      return finish(`e1:minusx:${eq}`, `Solve:   ${eq}`, f(xv), [
        sStep({ key: 'move', prompt: `${eq}\nThe ${L} is being TAKEN AWAY. Add ${L} to BOTH sides, so there is no minus sign in front of it. What is the equation now?`, answer: mid, wrongs: [`${b} = ${c}`, `${L} = ${b} + ${c}`, `${b} + ${L} = ${c}`],
          hint: `On the left, ${MI} ${L} and + ${L} cancel. On the right, ${L} is added to the ${c}.`, why: `A letter with a minus in front is awkward. Adding ${L} to both sides moves it to the other side, where it is positive.`, resultText: mid }),
        nStep({ key: 'ans', prompt: `${mid}\nTake ${c} from BOTH sides:   ${b} ${MI} ${c} = ?`, answer: xv, wrongs: [b + c, c - b, xv + 1], expr: `${b} ${MI} ${c}`, why: `Check in the original: ${b} ${MI} ${br(xv)} = ${c}.` + (xv < 0 ? ` Taking away a negative number makes the total bigger, which is why ${c} is more than ${b}.` : ''), resultText: `${L} = ${f(xv)}` }),
      ], [eq, mid, `${L} = ${f(xv)}`]);
    } else if (kd === 'flip') {
      if (Math.random() < 0.5) { const a = nz(-15, 20); k = addForm(a, a + rand(2, 30), true); } else { const a = rand(2, 9); k = mulForm(a, a * rand(2, 12), true); }
      why += ` The letter being on the right changes nothing: an equation reads the same both ways.`;
    } else {
      const a = rand(2, 9), c = rand(2, 12); x = a * c; eq = `${L}/${a} = ${c}`;
      return finish(`e1:div:${eq}`, `Solve:   ${eq}`, f(x), [
        moveStep(`multiply by ${a}`, [`divide by ${a}`, `add ${a}`, `subtract ${a}`], `${eq}\n${ask}`, `${L}/${a} means ${L} ÷ ${a}. The opposite of dividing is multiplying.`),
        nStep({ key: 'ans', prompt: `Multiply BOTH sides by ${a}:   ${c} × ${a} = ?`, answer: x, wrongs: [c + a, c - a, Number.isInteger(c / a) ? c / a : NaN, x + a], expr: `${c} × ${a}`, why: `${L} was divided by ${a} to make ${c}, so ${L} is ${a} times as big as ${c}. Check: ${x} ÷ ${a} = ${c}.`, resultText: `${L} = ${x}` }),
      ], [eq, `${L} = ${c} × ${a}`, `${L} = ${x}`]);
    }
    const o = opts(k), ans = o[mv];
    return finish(`e1:${kd}:${eq}`, `Solve:   ${eq}`, f(x), [moveStep(ans, o.filter((v) => v !== ans), `${eq}\n${ask}`, why), ...U.steps], [eq, ...U.lines]);
  }

  // ============================================================ LI1: two steps
  const TWO = ['plus', 'minus', 'rev', 'div', 'neg', 'take', 'half', 'fracx'];
  function eqTwo(kind) {
    const kd = kind || pick(TWO), L = pick(LETTERS);
    if (kd === 'div') {
      const a = rand(2, 9), q = rand(2, 10), b = nz(-9, 12), c = q + b, x = a * q, ab = Math.abs(b), eq = `${L}/${a} ${sg(b)} ${ab} = ${f(c)}`;
      const first = b > 0 ? `subtract ${ab}` : `add ${ab}`;
      return finish(`e2:div:${eq}`, `Solve:   ${eq}`, f(x), [
        moveStep(first, [b > 0 ? `add ${ab}` : `subtract ${ab}`, `multiply by ${a}`, `divide by ${a}`], `${eq}\n${L} was divided by ${a}, and then ${b > 0 ? `${ab} was added` : `${ab} was taken away`}. Undo the LAST thing first. What do you do to both sides?`, `Getting dressed, socks go on before shoes; undressing, shoes come off first. The “${sg(b)} ${ab}” was done last, so it is undone first.`),
        nStep({ key: 'inv', prompt: `${b > 0 ? `Take ${ab} from` : `Add ${ab} to`} BOTH sides. What does the number side become?   ${f(c)} ${b > 0 ? MI : '+'} ${ab} = ?`, answer: q, wrongs: [c + b, c * a, c], expr: `${f(c)} ${b > 0 ? MI : '+'} ${ab}`, why: `The opposite of “${sg(b)} ${ab}” is “${b > 0 ? MI : '+'} ${ab}”, done to both sides.`, resultText: `${L}/${a} = ${q}` }),
        nStep({ key: 'ans', prompt: `${L}/${a} = ${q}\nMultiply BOTH sides by ${a}:   ${q} × ${a} = ?`, answer: x, wrongs: [c * a, q + a, Number.isInteger(q / a) ? q / a : NaN, x + a], expr: `${q} × ${a}`, why: `Dividing by ${a} is undone by multiplying by ${a}. Multiplying before the ${ab} had been moved would have given ${f(c * a)}.`, resultText: `${L} = ${x}` }),
      ], [eq, `${L}/${a} = ${q}`, `${L} = ${x}`]);
    }
    if (kd === 'fracx') {
      // CGP 9.1 Example 6: 3x/4 = 6
      const [a, d] = pick([[2, 3], [2, 5], [3, 2], [3, 4], [3, 5], [4, 3], [4, 5], [5, 2], [5, 3], [5, 6], [2, 7], [3, 7]]), m = rand(1, 6), x = d * m, c = a * m, eq = `${a}${L}/${d} = ${c}`;
      return finish(`e2:fracx:${eq}`, `Solve:   ${eq}`, f(x), [
        moveStep(`multiply by ${d}`, [`divide by ${d}`, `multiply by ${a}`, `subtract ${d}`], `${eq}\n${L} was multiplied by ${a} and then divided by ${d}. Undo the LAST thing first. What do you do to both sides?`, `The dividing by ${d} was done last, so it is undone first, by multiplying by ${d}.`),
        nStep({ key: 'inv', prompt: `Multiply BOTH sides by ${d}:   ${c} × ${d} = ?`, answer: c * d, wrongs: [c + d, c * a, c], expr: `${c} × ${d}`, why: `That removes the ${d} from underneath and leaves ${lx(a, L)} on the left.`, resultText: `${lx(a, L)} = ${c * d}` }),
        nStep({ key: 'div', prompt: `${lx(a, L)} = ${c * d}\nDivide BOTH sides by ${a}:   ${c * d} ÷ ${a} = ?`, answer: x, wrongs: [c * d - a, c * d * a, m, x + 1], expr: `${c * d} ÷ ${a}`, why: `Check: ${a} × ${x} = ${a * x}, and ${a * x} ÷ ${d} = ${c}.`, resultText: `${L} = ${x}` }),
      ], [eq, `${lx(a, L)} = ${c * d}`, `${L} = ${x}`]);
    }
    if (kd === 'take') {
      const a = rand(2, 9), x = rand(1, 9), b = Math.max(a * x + rand(-12, 20), 2), c = b - a * x, U = undo(-a, b, c, L), eq = `${b} ${MI} ${lx(a, L)} = ${f(c)}`;
      U.steps[0] = nStep({ key: 'inv', prompt: `${eq}\nTake ${b} from BOTH sides. The left side is then ${lx(-a, L)}, with its minus. What does the number side become?   ${f(c)} ${MI} ${b} = ?`, answer: c - b, wrongs: [b - c, c + b, c, c - b - a], expr: `${f(c)} ${MI} ${b}`,
        why: `The minus sign belongs to the ${lx(a, L)}. Taking the ${b} away leaves ${lx(-a, L)}, not ${lx(a, L)}. Losing that minus is the usual slip.`, resultText: `${lx(-a, L)} = ${f(c - b)}` });
      return finish(`e2:take:${eq}`, `Solve:   ${eq}`, f(x), [
        moveStep(`subtract ${b}`, [`add ${b}`, `divide by ${a}`, `subtract ${a}`], `${eq}\nThe ${b} is in the way. What do you do to both sides to remove it?`, `The ${b} is a plain positive number on the left, so it is taken away from both sides.`), ...U.steps,
      ], [eq, ...U.lines]);
    }
    let a, b, x, flip = false;
    if (kd === 'plus') { a = rand(2, 9); x = rand(2, 12); b = rand(1, 20); }
    else if (kd === 'minus') { a = rand(2, 9); x = rand(2, 12); b = -rand(1, Math.min(20, a * x - 1)); }
    else if (kd === 'rev') { a = rand(2, 9); x = rand(1, 12); b = nz(-12, 15); flip = true; }
    else if (kd === 'neg') { a = rand(2, 8); x = -rand(1, 9); b = Math.random() < 0.6 ? rand(-a * x + 1, -a * x + 15) : -rand(1, 12); }
    else { a = pick([2, 2, 4]); x = rand(1, 9) + 0.5; b = nz(-9, 12); }
    const c = a * x + b, ab = Math.abs(b), U = undo(a, b, c, L, flip), eq = flip ? `${f(c)} = ${lin(a, b, L)}` : `${lin(a, b, L)} = ${f(c)}`;
    const first = b > 0 ? `subtract ${ab}` : `add ${ab}`;
    return finish(`e2:${kd}:${eq}`, `Solve:   ${eq}`, f(x), [
      moveStep(first, [`divide by ${a}`, b > 0 ? `add ${ab}` : `subtract ${ab}`, `multiply by ${a}`], `${eq}\n${L} was multiplied by ${a}, and then ${b > 0 ? `${ab} was added` : `${ab} was taken away`}. Undo the LAST thing first. What do you do to both sides?`,
        `Dividing first would mean dividing EVERY term, the ${ab} as well. Moving the ${ab} first keeps it simple: the last thing done is the first thing undone.`), ...U.steps,
    ], [eq, ...U.lines]);
  }

  // ============================================================ LI1: brackets
  function eqBracket(kind) {
    const kd = kind || pick(['pos', 'neg']), L = pick(LETTERS), a = rand(2, 9), p = kd === 'pos' ? rand(1, 9) : -rand(1, 9), x = kd === 'pos' ? rand(1, 10) : rand(-p - 2, -p + 9);
    const c = a * (x + p), inner = lin(1, p, L), eq = `${a}(${inner}) = ${f(c)}`, U = undo(a, a * p, c, L);
    return finish(`eb:${kd}:${eq}`, `Solve:   ${eq}`, f(x), [
      sStep({ key: 'exp', prompt: `${eq}\nExpand the bracket first, with the grid from the class book. ${a}(${inner}) = ?`, answer: lin(a, a * p, L), wrongs: [lin(a, p, L), lin(1, a * p, L), lin(a, -a * p, L)],
        hint: `${a} × ${L} = ${lx(a, L)} and ${a} × ${br(p)} = ${f(a * p)}.`, why: `The ${a} multiplies EVERYTHING inside the bracket: ${a} × ${L} and ${a} × ${br(p)}. Multiplying only the first term is the slip named on the revision sheet.`, resultText: `${lin(a, a * p, L)} = ${f(c)}` }),
      ...U.steps,
    ], [eq, `${lin(a, a * p, L)} = ${f(c)}`, ...U.lines]);
  }

  // ============================================================ checking a solution
  function eqCheck(right) {
    const ok = right == null ? Math.random() < 0.4 : right, L = pick(LETTERS), a = rand(2, 9), x = rand(2, 12), b = nz(-15, 15), c = a * x + b, who = pick(NAMES);
    const slip = Number.isInteger((c + b) / a) && c + b !== c - b ? (c + b) / a : x + pick([-1, 1, 2]), v = ok ? x : slip, lhs = a * v + b;
    const yes = `Yes, both sides are ${f(c)}`, no = (n) => `No, the left side is ${f(n)}, not ${f(c)}`, cant = 'It cannot be checked without solving it again';
    const other = [a + v + b, lhs + 1, lhs - 1, lhs + 2].find((n) => n !== lhs && n !== c);
    const ans = ok ? yes : no(lhs), wrongs = ok ? [no(c - a), no(c + a), cant] : [yes, no(other), cant];
    return finish(`ck:${lin(a, b, L)}=${f(c)}:${f(v)}`, `${who} says that ${L} = ${f(v)} is the solution of ${lin(a, b, L)} = ${f(c)}. Check by substituting. Is that right?`, ans, [
      nStep({ key: 'sub', prompt: `Put ${L} = ${f(v)} into the left side.   ${a} × ${br(v)} ${sg(b)} ${Math.abs(b)} = ?`, answer: lhs, wrongs: [a + v + b, a * v, a * (v + b)], expr: `${a} × ${br(v)} ${sg(b)} ${Math.abs(b)}`,
        why: `${lx(a, L)} means ${a} × ${L}, so the ${L} is replaced by ${f(v)} and the multiplication is done before the ${b > 0 ? 'adding' : 'subtracting'}.`, resultText: `left side = ${f(lhs)}` }),
      sStep({ key: 'ans', prompt: `The left side comes to ${f(lhs)}. The right side is ${f(c)}. Is ${L} = ${f(v)} the solution?`, answer: ans, wrongs, hint: `${ans}.`,
        why: ok ? `A solution is the value that makes both sides equal. ${f(lhs)} = ${f(c)}, so it works.` : `A solution has to make both sides EQUAL. ${f(lhs)} is not ${f(c)}, so ${L} = ${f(v)} is wrong. The real solution is ${L} = ${f(x)}. Thirty seconds of checking is how marks are rescued in an exam.` }),
    ], [`${a} × ${br(v)} ${sg(b)} ${Math.abs(b)} = ${f(lhs)}`, ok ? `${f(lhs)} = ${f(c)}: yes` : `${f(lhs)} is not ${f(c)}: no. (${L} = ${f(x)})`]);
  }

  // ============================================================ LI2: unknowns on both sides
  /* aL + b = cL + d. The smaller amount of L is taken from both sides, so the letter that is
     left is never negative. */
  function bothSteps(a, b, c, d, L) {
    const eq = `${lin(a, b, L)} = ${lin(c, d, L)}`;
    if (a > c) {
      const k = a - c, U = undo(k, b, d, L), mid = `${lin(k, b, L)} = ${f(d)}`;
      return { eq, x: U.x, lines: [eq, mid, ...U.lines], steps: [
        sStep({ key: 'move', prompt: `${eq}\nThere is ${L} on both sides. Take ${lx(c, L)} from BOTH sides, so that ${L} is left on one side only. What is the equation now?`, answer: mid,
          wrongs: [`${lin(a + c, b, L)} = ${f(d)}`, `${lin(k, b, L)} = ${lin(c, d, L)}`, `${lx(k, L)} = ${f(d + b)}`], hint: `${lx(a, L)} ${MI} ${lx(c, L)} = ${lx(k, L)}, and the right side loses its ${lx(c, L)}.`,
          why: `${lx(c, L)} is the smaller amount of ${L}, so it is the one to remove. It comes OFF both sides: ${a} − ${c} = ${k}. Adding instead (${a} + ${c}) is the slip, and it only happens when the two terms are on the same side.`, resultText: mid }),
        ...U.steps] };
    }
    const k = c - a, U = undo(k, d, b, L, true), mid = `${f(b)} = ${lin(k, d, L)}`;
    return { eq, x: U.x, lines: [eq, mid, ...U.lines], steps: [
      sStep({ key: 'move', prompt: `${eq}\nThere is ${L} on both sides, and the left has fewer. Take ${lx(a, L)} from BOTH sides. What is the equation now?`, answer: mid,
        wrongs: [`${f(b)} = ${lin(a + c, d, L)}`, `${lin(a, b, L)} = ${lin(k, d, L)}`, `${lin(k, b, L)} = ${f(d)}`], hint: `${lx(c, L)} ${MI} ${lx(a, L)} = ${lx(k, L)}, and the left side loses its ${lx(a, L)}.`,
        why: `Removing the SMALLER amount of ${L} keeps the letter positive. Here that leaves the letter on the right, which is fine: ${f(b)} = ${lin(k, d, L)} says the same as ${lin(k, d, L)} = ${f(b)}.`, resultText: mid }),
      ...U.steps] };
  }
  const BOTH = ['pos', 'mix', 'small', 'negx', 'br', 'br2', 'frac'];
  function eqBoth(kind) {
    const kd = kind || pick(BOTH), L = pick(LETTERS);
    if (kd === 'negx') {
      const a = rand(2, 7), c = rand(1, 6), x = rand(1, 9), b = nz(-10, 12), d = (a + c) * x + b, eq = `${lin(a, b, L)} = ${d} ${MI} ${lx(c, L)}`, U = undo(a + c, b, d, L), mid = `${lin(a + c, b, L)} = ${d}`;
      return finish(`bo:negx:${eq}`, `Solve:   ${eq}`, f(x), [
        sStep({ key: 'move', prompt: `${eq}\nOn the right, ${lx(c, L)} is being TAKEN AWAY. Add ${lx(c, L)} to BOTH sides to remove it. What is the equation now?`, answer: mid,
          wrongs: [`${lin(a - c, b, L)} = ${d}`, `${lin(a + c, b, L)} = ${d} ${MI} ${lx(c, L)}`, `${lx(a + c, L)} = ${d + b}`], hint: `${lx(a, L)} + ${lx(c, L)} = ${lx(a + c, L)}, and on the right the ${MI} ${lx(c, L)} is cancelled.`,
          why: `“${MI} ${lx(c, L)}” is undone by “+ ${lx(c, L)}”, exactly as a number would be. So this time the two amounts of ${L} are added: ${a} + ${c} = ${a + c}.`, resultText: mid }),
        ...U.steps], [eq, mid, ...U.lines]);
    }
    if (kd === 'frac') {
      // CGP 9.2 Example 3: x/3 = 7 − 2x. Multiply both sides by 3 first.
      const a = rand(2, 5), c = rand(1, 3), m = rand(1, 4), x = a * m, b = m * (1 + a * c), eq = `${L}/${a} = ${b} ${MI} ${lx(c, L)}`, k = 1 + a * c;
      const mid = `${L} = ${a * b} ${MI} ${lx(a * c, L)}`, mid2 = `${lx(k, L)} = ${a * b}`;
      return finish(`bo:frac:${eq}`, `Solve:   ${eq}`, f(x), [
        sStep({ key: 'mul', prompt: `${eq}\nMultiply BOTH sides by ${a} to clear the fraction. Every term on the right is multiplied. What is the equation now?`, answer: mid, wrongs: [`${L} = ${a * b} ${MI} ${lx(c, L)}`, `${L} = ${b} ${MI} ${lx(a * c, L)}`, `${lx(a, L)} = ${b} ${MI} ${lx(c, L)}`],
          hint: `${a} × ${b} = ${a * b} and ${a} × ${lx(c, L)} = ${lx(a * c, L)}.`, why: `Multiplying a side by ${a} means multiplying ALL of it: think of the right side as sitting in a bracket, ${a}(${b} ${MI} ${lx(c, L)}).`, resultText: mid }),
        sStep({ key: 'move', prompt: `${mid}\nAdd ${lx(a * c, L)} to BOTH sides. What is the equation now?`, answer: mid2, wrongs: [`${lx(a * c, L)} = ${a * b}`, `${lx(k, L)} = ${a * b} ${MI} ${lx(a * c, L)}`, `${lx(k + 1, L)} = ${a * b}`],
          hint: `${L} + ${lx(a * c, L)} = ${lx(k, L)}.`, why: `${L} on its own is 1${L}, so 1 + ${a * c} = ${k} lots of ${L}.`, resultText: mid2 }),
        nStep({ key: 'div', prompt: `${mid2}\nDivide BOTH sides by ${k}:   ${a * b} ÷ ${k} = ?`, answer: x, wrongs: [a * b - k, m, x + 1], expr: `${a * b} ÷ ${k}`, why: `Check: ${x} ÷ ${a} = ${m}, and ${b} ${MI} ${c} × ${x} = ${m}.`, resultText: `${L} = ${x}` }),
      ], [eq, mid, mid2, `${L} = ${x}`]);
    }
    if (kd === 'br' || kd === 'br2') {
      let a, c, p, q, x, d, n = 0;
      do {
        a = rand(2, 6); c = rand(1, a - 1); p = nz(-5, 6); x = rand(1, 10); n++;
        if (kd === 'br') { d = (a - c) * x + a * p; q = 1; } else { c = Math.max(c, 2); if (c >= a) a = c + rand(1, 3); q = ((a - c) * x + a * p) / c; d = c * q; }
      } while ((d === 0 || !Number.isInteger(q) || Math.abs(q) > 15 || (kd === 'br2' && [q - p, q - a * p, d - p].includes((a - c) * x))) && n < 400);
      const left = `${a}(${lin(1, p, L)})`, right = kd === 'br' ? lin(c, d, L) : `${c}(${lin(1, q, L)})`, eq = `${left} = ${right}`, S = bothSteps(a, a * p, c, d, L);
      const exp = sStep(kd === 'br'
        ? { key: 'exp', prompt: `${eq}\nExpand the bracket first. What is the equation now?`, answer: S.eq, wrongs: [`${lin(a, p, L)} = ${right}`, `${lin(1, a * p, L)} = ${right}`, `${lin(a, -a * p, L)} = ${right}`],
          hint: `${a} × ${L} = ${lx(a, L)} and ${a} × ${br(p)} = ${f(a * p)}.`, why: `The ${a} multiplies both terms in the bracket. Only then can the terms be moved about.`, resultText: S.eq }
        : { key: 'exp', prompt: `${eq}\nExpand BOTH brackets. What is the equation now?`, answer: S.eq, wrongs: [`${lin(a, p, L)} = ${lin(c, q, L)}`, `${lin(a, a * p, L)} = ${lin(c, q, L)}`, `${lin(a, p, L)} = ${lin(c, d, L)}`],
          hint: `${a} × ${br(p)} = ${f(a * p)} and ${c} × ${br(q)} = ${f(d)}.`, why: `Each number in front multiplies both terms inside its own bracket.`, resultText: S.eq });
      return finish(`bo:${kd}:${eq}`, `Solve:   ${eq}`, f(S.x), [exp, ...S.steps], [eq, ...S.lines]);
    }
    let a, b, c, d, x;
    if (kd === 'pos') { a = rand(3, 9); c = rand(1, a - 1); x = rand(1, 10); b = rand(1, 15); d = (a - c) * x + b; }
    else if (kd === 'small') { c = rand(4, 9); a = rand(1, c - 1); x = rand(1, 9); d = rand(1, 10); b = (c - a) * x + d; }
    else { do { a = rand(3, 9); c = rand(1, a - 1); x = pick([-3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]); b = nz(-12, 12); d = (a - c) * x + b; } while (d === 0 || (b > 0 && d > 0) || Math.abs(d) > 40); }
    const S = bothSteps(a, b, c, d, L);
    return finish(`bo:${kd}:${S.eq}`, `Solve:   ${S.eq}`, f(S.x), S.steps, S.lines);
  }

  // ============================================================ LI3: forming equations
  // ---- I think of a number
  const THINK = ['mul', 'mulsub', 'br', 'div'];
  function eqThink(kind) {
    const kd = kind || pick(THINK), a = rand(2, 9), L = 'n';
    if (kd === 'div') {
      const q = rand(2, 9), b = rand(1, 12), c = q + b, x = a * q, eq = `n/${a} + ${b} = ${c}`;
      return finish(`th:div:${a},${b},${c}`, `I think of a number. I divide it by ${a}, then add ${b}. The answer is ${c}. What number did I think of?`, f(x), [
        sStep({ key: 'eq', prompt: `Call the number n. Which equation tells the story?`, answer: eq, wrongs: [`${a}n + ${b} = ${c}`, `n/${a + b} = ${c}`, `n/${a} = ${c + b}`], hint: `n divided by ${a} is n/${a}; then ${b} is added; the result is ${c}.`, why: `Write the story in the order it happens: first n/${a}, then “+ ${b}”, and “the answer is” becomes the equals sign.`, resultText: eq }),
        nStep({ key: 'inv', prompt: `Work backwards from the answer. Take ${b} from BOTH sides:   ${c} − ${b} = ?`, answer: q, wrongs: [c + b, c * a, c], expr: `${c} − ${b}`, why: `Adding ${b} was the last thing done, so it is the first thing undone.`, resultText: `n/${a} = ${q}` }),
        nStep({ key: 'ans', prompt: `n/${a} = ${q}\nMultiply BOTH sides by ${a}:   ${q} × ${a} = ?`, answer: x, wrongs: [c * a, q + a, x + a], expr: `${q} × ${a}`, why: `Check with the story: ${x} ÷ ${a} = ${q}, and ${q} + ${b} = ${c}.`, resultText: `n = ${x}` }),
      ], [eq, `n/${a} = ${q}`, `n = ${x}`]);
    }
    if (kd === 'br') {
      const p = rand(1, 9), x = rand(1, 12), c = a * (x + p), eq = `${a}(n + ${p}) = ${c}`, U = undo(a, a * p, c, L);
      return finish(`th:br:${a},${p},${c}`, `I think of a number. I add ${p}, then multiply the result by ${a}. The answer is ${c}. What number did I think of?`, f(x), [
        sStep({ key: 'eq', prompt: `Call the number n. Which equation tells the story?`, answer: eq, wrongs: [`${a}n + ${p} = ${c}`, `n + ${a * p} = ${c}`, `${a}n = ${c + p}`], hint: `The adding happens FIRST, so n + ${p} goes in a bracket before it is multiplied.`,
          why: `“Add ${p}, then multiply the RESULT by ${a}”: the bracket holds the result together, so the ${a} multiplies all of it. ${a}n + ${p} would mean multiply first.`, resultText: eq }),
        sStep({ key: 'exp', prompt: `Expand the bracket. ${a}(n + ${p}) = ?`, answer: lin(a, a * p, L), wrongs: [lin(a, p, L), lin(1, a * p, L), `${a * p}n`], hint: `${a} × n = ${a}n and ${a} × ${p} = ${a * p}.`, why: `The ${a} multiplies both terms in the bracket.`, resultText: `${lin(a, a * p, L)} = ${c}` }),
        ...U.steps], [eq, `${lin(a, a * p, L)} = ${c}`, ...U.lines]);
    }
    const x = rand(2, 12), b = kd === 'mul' ? rand(1, 20) : -rand(1, Math.min(20, a * x - 1)), c = a * x + b, ab = Math.abs(b), eq = `${lin(a, b, L)} = ${c}`, U = undo(a, b, c, L);
    return finish(`th:${kd}:${a},${b},${c}`, `I think of a number. I multiply it by ${a}, then ${b > 0 ? 'add' : 'subtract'} ${ab}. The answer is ${c}. What number did I think of?`, f(x), [
      sStep({ key: 'eq', prompt: `Call the number n. Which equation tells the story?`, answer: eq, wrongs: [`${a}(n ${sg(b)} ${ab}) = ${c}`, `n ${sg(b)} ${ab} = ${c}`, `${a}n = ${c} ${sg(b)} ${ab}`], hint: `n times ${a} is ${a}n; then ${ab} is ${b > 0 ? 'added' : 'taken away'}; the result is ${c}.`,
        why: `Write the story in the order it happens. “The answer is” becomes the equals sign, and the equation can then be solved like any other.`, resultText: eq }),
      ...U.steps], [eq, ...U.lines]);
  }

  // ---- two angles on parallel lines: name the pair, form the equation, solve
  const PAIR = { corresponding: 'Corresponding angles', alternate: 'Alternate angles', cointerior: 'Co-interior angles' };
  const PAIR_WHY = { corresponding: 'They sit in the same position at each crossing and make an F. Corresponding angles are EQUAL.', alternate: 'They sit between the parallel lines on opposite sides of the crossing line and make a Z. Alternate angles are EQUAL.',
    cointerior: 'They sit between the parallel lines on the same side of the crossing line and make a C. Co-interior angles ADD UP TO 180°.' };
  const PAR_GIVEN = 'The arrowed lines are parallel. Form an equation and find the value of x.';
  function eqAngle(kind) {
    const G = T()._g7, rel = kind || pick(['corresponding', 'alternate', 'cointerior']), L = 'x';
    let g, xk, th, a, b, x, v1, v2, n = 0;
    do { g = pick(G.KEYS); xk = pick(G.KEYS); } while (G.relation(g, xk) !== rel);
    do { th = rand(40, 140); v1 = G.valueOf(th, g); v2 = G.valueOf(th, xk); a = pick([1, 1, 2, 2, 3, 4, 5]); x = rand(5, 40); b = v2 - a * x; n++; } while ((Math.abs(th - 90) < 10 || Math.abs(b) > 60 || (a === 1 && b === 0)) && n < 600);
    const ex = lin(a, b, L), label = b === 0 ? `${ex}°` : `(${ex})°`, equal = rel !== 'cointerior';
    const d = G.parallel({ phi: pick([0, 0, -62, 18]), theta: th, labels: { [xk]: label, [g]: `${v1}°` } });
    const eqE = `${ex} = ${v1}`, eqS = `${ex} + ${v1} = 180`, U = undo(a, b, v2, L);
    const steps = [
      sStep({ key: 'pair', prompt: `Look at where the two marked angles sit. What is this angle pair called?`, answer: PAIR[rel], wrongs: [...Object.keys(PAIR).filter((k) => k !== rel).map((k) => PAIR[k]), 'Vertically opposite angles'], hint: `${PAIR[rel]}.`, why: PAIR_WHY[rel], resultText: PAIR[rel].toLowerCase() }),
      sStep({ key: 'eq', prompt: `${equal ? `${PAIR[rel]} are equal.` : 'Co-interior angles add up to 180°.'} Which equation says that about ${label} and ${v1}°?`, answer: equal ? eqE : eqS,
        wrongs: equal ? [eqS, `${ex} + ${v1} = 360`, `${ex} = ${180 - v1}`] : [eqE, `${ex} + ${v1} = 360`, `${ex} + ${v1} = 90`], hint: equal ? `Equal angles: one expression = the other.` : `Add the two angles and set the total equal to 180.`,
        why: `This is step 2 on the class sheet: turn the angle fact into an equation. After that it is solved like any other equation.`, resultText: equal ? eqE : eqS }),
    ];
    if (!equal) steps.push(nStep({ key: 'tidy', prompt: `${eqS}\nTake ${v1} from BOTH sides. What does the number side become?   180 − ${v1} = ?`, answer: v2, wrongs: [180 + v1, v1, 360 - v1], expr: `180 − ${v1}`, why: `That leaves the expression on its own: ${ex} = ${v2}.`, resultText: `${ex} = ${v2}` }));
    steps.push(...U.steps);
    return finish(`ag:${rel}:${ex}|${v1}`, PAR_GIVEN, f(x), steps, [equal ? eqE : eqS, ...(equal ? [] : [`${ex} = ${v2}`]), ...U.lines, `check: the angle is ${v2}°`], { diagram: d.svg, eqMeta: { g, xk, theta: th, a, b, label, v1 } });
  }
  // the same drawing with an expression at BOTH angles (unknowns on both sides), from geometry7.js
  function eqAngleBoth() { const p = T().parAlgebra(); return Object.assign({}, p, { subject: SUBJ, sig: `ab:${p.sig}`, given: PAR_GIVEN, answer: String(p.algebra.x0) }); }
  // the notebook's version does not stop at x: "work out the size of the marked angle"
  function eqAngleSize() {
    const p = T().parAlgebra(), A = p.algebra, e1 = p.sig.slice(3).split('|')[0], size = A.a * A.x0 + A.b;
    const steps = p.steps.slice(), xs = steps[steps.length - 1];
    xs.isAnswer = false;
    const expr = `${A.a} × ${A.x0} ${A.b < 0 ? MI : '+'} ${Math.abs(A.b)}`;
    const last = nStep({ key: 'size', prompt: `x = ${A.x0} is not the final answer here. Put it back into (${e1})°:   ${expr} = ?`, answer: size, wrongs: [A.x0, 180 - size, A.a * A.x0, A.a + A.x0 + A.b], expr,
      why: `The question asks for the angle, not for x. Substituting x back into the expression gives the size of the angle.`, resultText: `the angle is ${size}°` });
    last.isAnswer = true; last.longWay = `${xs.longWay || ''}\nangle = ${expr} = ${size}°`.trim();
    steps.push(last);
    return Object.assign({}, p, { subject: SUBJ, sig: `az:${p.sig}`, steps, given: `The arrowed lines are parallel. Form an equation, find x, then work out the size, in degrees, of the angle marked (${e1})°.`, answer: String(size) });
  }
  // angles on a line, round a point, in a triangle
  function eqShapeAngles() { const p = T().angAlgebra(); return Object.assign({}, p, { subject: SUBJ, sig: `as:${p.sig}`, given: p.given.replace('Find the value of x.', 'Form an equation and find the value of x.'), answer: String(p.algebra.x0) }); }

  // ---- perimeters and equal sides
  const INK = '#12324a';
  const txt = (x, y, s, anchor) => `<text x="${x}" y="${y}" font-size="14" fill="${INK}" font-weight="700" text-anchor="${anchor || 'middle'}">${s}</text>`;
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}<text x="${w - 6}" y="12" font-size="11" fill="#6b7c8c" text-anchor="end">Not drawn accurately</text></svg>`;
  const rectSVG = (top, right, bottom) => svg(320, 170, `<rect x="60" y="40" width="170" height="90" fill="#eef6fb" stroke="${INK}" stroke-width="2.5"/>${txt(145, 32, top)}${right ? txt(238, 90, right, 'start') : ''}${bottom ? txt(145, 150, bottom) : ''}`, 'A rectangle');
  const triSVG = (l, r, base) => svg(320, 190, `<polygon points="50,150 270,150 135,36" fill="#eef6fb" stroke="${INK}" stroke-width="2.5"/>${txt(84, 88, l, 'end')}${txt(212, 88, r, 'start')}${txt(160, 172, base)}`, 'A triangle');
  const PERIM = ['tri', 'rect', 'rect2', 'regular'];
  function eqPerimeter(kind) {
    const kd = kind || pick(PERIM), L = 'x';
    if (kd === 'regular') {
      // CGP 9.3 Q3: a regular hexagon with side (x + 4) cm and perimeter 180 cm
      const [n, name] = pick([[5, 'pentagon'], [6, 'hexagon'], [8, 'octagon'], [10, 'decagon']]), a = pick([1, 1, 2, 3]), x = rand(2, 12), b = rand(1, 9), P = n * (a * x + b), side = lin(a, b, L), eq = `${n}(${side}) = ${P}`, U = undo(n * a, n * b, P, L);
      return finish(`pm:regular:${n},${side},${P}`, `Each side of a regular ${name} is (${side}) cm long. Its perimeter is ${P} cm. Form an equation and find the value of x.`, f(U.x), [
        sStep({ key: 'eq', prompt: `A regular ${name} has ${n} equal sides. Which equation gives its perimeter?`, answer: eq, wrongs: [`${side} = ${P}`, `${lin(n * a, b, L)} = ${P}`, `${n} + ${side} = ${P}`], hint: `${n} sides, each (${side}).`, why: `“Regular” means every side is the same length, so the perimeter is ${n} times one side. The bracket keeps the whole side together.`, resultText: eq }),
        sStep({ key: 'exp', prompt: `Expand the bracket. ${n}(${side}) = ?`, answer: lin(n * a, n * b, L), wrongs: [lin(n * a, b, L), lin(a, n * b, L), lin(n + a, n + b, L)], hint: `${n} × ${lx(a, L)} = ${lx(n * a, L)} and ${n} × ${b} = ${n * b}.`, why: `The ${n} multiplies both terms in the bracket.`, resultText: `${lin(n * a, n * b, L)} = ${P}` }),
        ...U.steps], [eq, `${lin(n * a, n * b, L)} = ${P}`, ...U.lines], { eqMeta: { sides: Array.from({ length: n }, () => [a, b]), P } });
    }
    if (kd === 'rect2') {
      // CGP 9.3 Example 3: both sides are expressions
      let a, p, q, x; do { a = pick([1, 1, 2, 3]); x = rand(2, 12); p = rand(2, 12); q = nz(-3, 9); } while (x + q < 2 || a * x + p <= x + q);
      const P = 2 * (a * x + p) + 2 * (x + q), len = lin(a, p, L), wid = lin(1, q, L), sum = lin(2 * a + 2, 2 * p + 2 * q, L), U = undo(2 * a + 2, 2 * p + 2 * q, P, L);
      return finish(`pm:rect2:${len},${wid},${P}`, `A rectangle has length (${len}) cm and width (${wid}) cm. Its perimeter is ${P} cm. Form an equation and find the value of x.`, f(U.x), [
        sStep({ key: 'sum', prompt: `The perimeter is two lengths and two widths: (${len}) + (${wid}) + (${len}) + (${wid}). Collect like terms. Which expression is it?`, answer: sum, wrongs: [lin(a + 1, p + q, L), lin(2 * a + 2, p + q, L), lin(2 * a + 1, 2 * p + 2 * q, L)],
          hint: `The x terms: ${lx(a, L)} + x + ${lx(a, L)} + x = ${lx(2 * a + 2, L)}. The numbers: ${p} ${sg(q)} ${Math.abs(q)} + ${p} ${sg(q)} ${Math.abs(q)} = ${2 * p + 2 * q}.`, why: `All FOUR sides are added. Adding just one length and one width gives half the perimeter.`, resultText: `perimeter = ${sum}` }),
        ...withLead(U.steps, `The perimeter is ${P}, so ${sum} = ${P}.`)], [`2(${len}) + 2(${wid}) = ${P}`, `${sum} = ${P}`, ...U.lines], { diagram: rectSVG(`(${len}) cm`, `(${wid}) cm`), eqMeta: { sides: [[a, p], [1, q], [a, p], [1, q]], P } });
    }
    if (kd === 'rect') {
      let a, b, w, x; do { a = rand(1, 4); x = rand(2, 9); b = nz(-4, 9); w = rand(2, 9); } while (a * x + b < 2 || b + w === 0 || (a === 1 && b === 0));
      const P = 2 * (a * x + b) + 2 * w, len = lin(a, b, L), sum = lin(2 * a, 2 * b + 2 * w, L), U = undo(2 * a, 2 * b + 2 * w, P, L);
      return finish(`pm:rect:${len},${w},${P}`, `A rectangle has length (${len}) cm and width ${w} cm. Its perimeter is ${P} cm. Form an equation and find the value of x.`, f(U.x), [
        sStep({ key: 'sum', prompt: `The perimeter goes all the way round: two lengths and two widths. Which expression is the perimeter, in its simplest form?`, answer: sum, wrongs: [lin(a, b + w, L), lin(2 * a, 2 * b + w, L), lin(2 * a, b + 2 * w, L)],
          hint: `2 × (${len}) = ${lin(2 * a, 2 * b, L)}, and 2 × ${w} = ${2 * w}.`, why: `There are FOUR sides. Doubling only the length, or only the width, is the slip named on the algebra revision sheet.`, resultText: `perimeter = ${sum}` }),
        ...withLead(U.steps, `The perimeter is ${P}, so ${sum} = ${P}.`)], [`2(${len}) + 2 × ${w} = ${P}`, `${sum} = ${P}`, ...U.lines], { diagram: rectSVG(`(${len}) cm`, `${w} cm`), eqMeta: { sides: [[a, b], [0, w], [a, b], [0, w]], P } });
    }
    let s, x, k, cc, n = 0;
    do { x = rand(3, 12); s = [[rand(1, 3), nz(-5, 9)], [rand(1, 3), pick([0, 0, nz(-4, 8)])], [pick([1, 1, 2]), nz(-3, 9)]]; k = s[0][0] + s[1][0] + s[2][0]; cc = s[0][1] + s[1][1] + s[2][1]; n++; }
    while ((cc === 0 || s.some(([p, q]) => p * x + q < 2) || 2 * Math.max(...s.map(([p, q]) => p * x + q)) >= k * x + cc) && n < 600);
    const P = k * x + cc, e = s.map(([p, q]) => lin(p, q, L)), sum = lin(k, cc, L), U = undo(k, cc, P, L);
    return finish(`pm:tri:${e.join(',')},${P}`, `The sides of a triangle are ${e.map((v) => (/ /.test(v) ? `(${v})` : v)).join(' cm, ')} cm. Its perimeter is ${P} cm. Form an equation and find the value of x.`, f(U.x), [
      sStep({ key: 'sum', prompt: `Add the three sides and collect like terms.   ${e.map((v) => (/ /.test(v) ? `(${v})` : v)).join(' + ')} = ?`, answer: sum, wrongs: [lin(3, cc, L), lin(k, -cc, L), lin(k, cc + s[0][0], L), `${k + cc}x`],
        hint: `The x terms: ${s.map((v) => v[0]).join(' + ')} = ${k}. The numbers: ${s.map((v) => br(v[1])).filter((v, i) => s[i][1] !== 0).join(' + ')} = ${f(cc)}.`, why: `Collecting like terms: the x terms are counted together and the plain numbers are counted together. A side written just “x” is 1x.`, resultText: `perimeter = ${sum}` }),
      ...withLead(U.steps, `The perimeter is ${P}, so ${sum} = ${P}.`)], [`${e.join(' + ')} = ${P}`.replace(/\+ −/g, '− '), `${sum} = ${P}`, ...U.lines], { diagram: triSVG(`${e[0]}`, `${e[1]}`, `${e[2]}`), eqMeta: { sides: s, P } });
  }
  function withLead(steps, lead) { steps[0].prompt = `${lead}\n${steps[0].prompt}`; return steps; }
  function eqEqualSides() {
    const L = 'x'; let a, b, c, d, x;
    do { a = rand(2, 6); c = rand(1, a - 1); x = rand(2, 9); b = nz(-6, 6); d = (a - c) * x + b; } while (d === 0 || a * x + b < 3 || Math.abs(d) > 30);
    if (Math.random() < 0.4) { [a, c] = [c, a]; [b, d] = [d, b]; }
    const S = bothSteps(a, b, c, d, L), top = lin(a, b, L), bot = lin(c, d, L);
    S.steps.unshift(sStep({ key: 'eq', prompt: `The opposite sides of a rectangle are equal. Which equation says that about the top and the bottom?`, answer: S.eq, wrongs: [`${top} + ${bot} = 180`, `${top} + ${bot} = 0`, `${lin(a + c, b + d, L)} = 360`],
      hint: `Equal lengths: top = bottom.`, why: `A fact about the shape becomes an equation. Here the fact is that opposite sides of a rectangle have the same length.`, resultText: S.eq }));
    return finish(`es:${top}|${bot}`, `The top of this rectangle is (${top}) cm and the bottom is (${bot}) cm. Form an equation and find the value of x.`, f(S.x), S.steps, [...S.lines, `check: both sides are ${a * S.x + b} cm`], { diagram: rectSVG(`(${top}) cm`, '', `(${bot}) cm`), eqMeta: { a, b, c, d } });
  }

  // ---- words
  const WORDS = ['taxi', 'ages', 'consec', 'same', 'times'];
  function eqWord(kind) {
    const kd = kind || pick(WORDS), who = pick(NAMES), who2 = pick(NAMES.filter((v) => v !== who));
    if (kd === 'taxi') {
      const a = rand(2, 6), b = rand(4, 15), x = rand(4, 25), c = a * x + b, L = 'k', eq = `${lin(a, b, L)} = ${c}`, U = undo(a, b, c, L);
      return finish(`wd:taxi:${a},${b},${c}`, `A taxi charges a fixed £${b} plus £${a} for every kilometre. A journey costs £${c}. How many kilometres was it?`, f(x), [
        sStep({ key: 'eq', prompt: `Call the number of kilometres k. Which equation gives the cost of this journey?`, answer: eq, wrongs: [`${lin(b, a, L)} = ${c}`, `${a + b}k = ${c}`, `${a}(k + ${b}) = ${c}`], hint: `£${a} for EACH kilometre is ${a}k. The £${b} is paid once.`,
          why: `The amount that repeats goes with the letter: ${a}k. The fixed charge is added once, whatever k is.`, resultText: eq }),
        ...U.steps], [eq, ...U.lines, `${x} km`]);
    }
    if (kd === 'times') {
      // CGP 9.3 Example 4: three times as many leather sofas as fabric ones
      const k = rand(2, 6), x = rand(3, 15), S = (k + 1) * x, [A, B] = pick([['leather sofas', 'fabric sofas'], ['adult tickets', 'child tickets'], ['red pens', 'blue pens'], ['apples', 'pears']]), eq = `${k + 1}x = ${S}`;
      return finish(`wd:times:${k},${S}`, `A shop sells ${k} times as many ${A} as ${B}. Altogether it sells ${S} of them. How many ${B} does it sell?`, f(x), [
        sStep({ key: 'eq', prompt: `Call the number of ${B} x. Then the number of ${A} is ${k}x. Add them and collect like terms. Which equation is right?`, answer: eq, wrongs: [`${k}x = ${S}`, `x + ${k} = ${S}`, `${k + 2}x = ${S}`], hint: `x + ${k}x = ${k + 1}x.`,
          why: `x on its own is 1x, so x + ${k}x is ${k + 1} lots of x. Writing ${k}x forgets the ${B} themselves.`, resultText: eq }),
        nStep({ key: 'ans', prompt: `${eq}\nDivide BOTH sides by ${k + 1}:   ${S} ÷ ${k + 1} = ?`, answer: x, wrongs: [S / k, k * x, S - k - 1].filter(Number.isInteger), expr: `${S} ÷ ${k + 1}`, why: `Read the question again at the end: it asks for the ${B}, which is x. The ${A} would be ${k} × ${x} = ${k * x}.`, resultText: `${x} ${B}` }),
      ], [`x + ${k}x = ${S}`, eq, `x = ${x}`]);
    }
    if (kd === 'ages') {
      const d = rand(2, 9), x = rand(6, 20), S = 2 * x + d, L = 'x', eq = `${lin(2, d, L)} = ${S}`, U = undo(2, d, S, L);
      return finish(`wd:ages:${d},${S}`, `${who} is x years old. ${who2} is ${d} years older than ${who}. Their ages add up to ${S}. How old is ${who}?`, f(x), [
        sStep({ key: 'eq', prompt: `${who2}'s age is x + ${d}. Add the two ages and collect like terms. Which equation is right?`, answer: eq, wrongs: [`x + ${d} = ${S}`, `${2 * d}x = ${S}`, `${lin(2, 2 * d, L)} = ${S}`], hint: `x + (x + ${d}) = 2x + ${d}.`,
          why: `Both ages are written with the same letter: x and x + ${d}. Together that is two lots of x and one ${d}.`, resultText: eq }),
        ...U.steps], [`x + (x + ${d}) = ${S}`, eq, ...U.lines]);
    }
    if (kd === 'consec') {
      const x = rand(5, 40), S = 3 * x + 3, L = 'n', eq = `3n + 3 = ${S}`, U = undo(3, 3, S, L);
      return finish(`wd:consec:${S}`, `Three consecutive whole numbers add up to ${S}. Call the smallest one n. Form an equation and find n.`, f(x), [
        sStep({ key: 'eq', prompt: `Consecutive numbers go up in ones: n, n + 1, n + 2. Add them and collect like terms. Which equation is right?`, answer: eq, wrongs: [`3n = ${S}`, `n + 3 = ${S}`, `3n + 2 = ${S}`], hint: `n + (n + 1) + (n + 2) = 3n + 3.`,
          why: `Three lots of n, and the extras are 1 + 2 = 3. Writing only 3n forgets that the second and third numbers are bigger.`, resultText: eq }),
        ...U.steps], [`n + (n + 1) + (n + 2) = ${S}`, eq, ...U.lines, `the numbers are ${x}, ${x + 1}, ${x + 2}`]);
    }
    let a, b, c, d, x; do { a = rand(3, 8); c = rand(1, a - 1); x = rand(3, 12); b = rand(1, 9); d = (a - c) * x + b; } while (d > 60);
    const L = 'n', S = bothSteps(a, b, c, d, L);
    S.steps.unshift(sStep({ key: 'eq', prompt: `Call the number in a pack n. They have the SAME number of stickers. Which equation says that?`, answer: S.eq, wrongs: [`${lin(a, b, L)} + ${lin(c, d, L)} = 0`, `${lin(a + c, b + d, L)} = n`, `${a + b}n = ${c + d}n`],
      hint: `${who}: ${lin(a, b, L)}. ${who2}: ${lin(c, d, L)}. The same, so put one equal to the other.`, why: `${a} packs of n is ${a}n, and the loose ones are added on. “The same number” is the equals sign.`, resultText: S.eq }));
    return finish(`wd:same:${a},${b},${c},${d}`, `${who} has ${a} full packs of stickers and ${b} loose stickers. ${who2} has ${c} full ${c === 1 ? 'pack' : 'packs'} and ${d} loose stickers. Every pack holds the same number, and they both have the same number of stickers. How many stickers are in a pack?`, f(S.x), S.steps, S.lines);
  }

  // ============================================================ ten guided problems
  const PROBLEMS = [() => eqThink('mul'), () => eqThink('br'), () => eqAngle(pick(['corresponding', 'alternate'])), () => eqAngle('cointerior'), eqShapeAngles,
    () => eqPerimeter('tri'), () => eqPerimeter(pick(['rect', 'rect2', 'regular'])), () => eqWord(pick(['taxi', 'times'])), () => eqWord(pick(['ages', 'consec'])), () => pick([eqAngleBoth, eqAngleSize, eqEqualSides, () => eqWord('same')])()];
  let pi = 0;
  const eqProblems = () => PROBLEMS[pi++ % PROBLEMS.length]();

  // ============================================================ the exam: 20 + 2
  const EXAM_MAIN = (k) => [
    () => eqOne(pick(['add', 'sub'])), () => eqOne(pick(['mul', 'dec'])), () => eqOne('div'), () => eqOne(pick(['neg', 'minusx'])), () => eqOne('flip'),
    () => eqTwo('plus'), () => eqTwo('minus'), () => eqTwo('rev'), () => eqTwo('div'), () => eqTwo('neg'),
    () => eqTwo('take'), () => eqTwo(pick(['half', 'fracx'])), () => eqBracket('pos'), () => eqBracket('neg'), () => eqCheck(),
    () => eqBoth('pos'), () => eqBoth('mix'), () => eqBoth(['small', 'negx', 'frac'][k % 3]), () => eqBoth(k % 2 ? 'br' : 'br2'), () => eqThink(),
  ];
  const BONUS_A = [() => eqAngle(pick(['corresponding', 'alternate'])), () => eqPerimeter(pick(['rect', 'rect2'])), () => eqWord('taxi'), eqShapeAngles, () => eqPerimeter('tri'), eqAngleSize];
  const BONUS_B = [() => eqWord('same'), eqAngleSize, eqEqualSides, () => eqWord('ages'), () => (Math.random() < 0.5 ? eqWord('times') : eqPerimeter('regular')), () => eqWord('consec')];
  function eqExamPaper(k) {
    const i = ((k - 1) % 6 + 6) % 6;
    return T().examPaper({ typed: true, main: EXAM_MAIN(i + 1), bonus: [BONUS_A[i], BONUS_B[i]] });
  }

  const api = { eqAngleSize, eqOne, eqTwo, eqBracket, eqCheck, eqBoth, eqThink, eqAngle, eqAngleBoth, eqShapeAngles, eqPerimeter, eqEqualSides, eqWord, eqProblems, eqExamPaper,
    _eqProblems: PROBLEMS, _eqOne: ONE, _eqTwo: TWO, _eqBoth: BOTH, _eqThink: THINK, _eqWords: WORDS, _eqPerim: PERIM };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
