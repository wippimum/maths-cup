/* fracexam7.js — Year 7 fractions: the worksheet levels, guided problem solving, and the
   exam papers.

   Built from the five-level "Year 7 / Fractions Practice" worksheet (Dec 2026). Three
   things in it had no home in year7.js:

     Level 3  mixed ± mixed where NEITHER denominator divides the other (3 2/3 + 1 3/4,
              10 2/9 − 4 7/12). The older "Different denominators" level only ever adds
              a loose fraction whose denominator divides the other one.
     Level 4  mixed × mixed and mixed ÷ mixed with numbers big enough that cancelling
              before multiplying matters (6 3/7 × 2 5/12).
     Level 5  mixed operations and word problems.

   Two helpers do all of the arithmetic, one move per step, and every question here is
   composed from them:

     addSub(A, B, op)  the class's own method: common denominator, borrow if the fraction
                       is too small, fractions, wholes, carry if the fraction spills over,
                       simplest form.
     mulDiv(A, B, op)  improper fractions, reciprocal for ÷, cancel diagonally, multiply
                       across, back to a mixed number.

   A two-step problem is two of those runs laid end to end, with a "what do you do first?"
   step in front, so a word problem is taught with exactly the moves the plain sums use.

   THE EXAM (y7ExamPaper) follows the format in unaided.js: 20 questions that climb in
   the order the worksheet climbs, then 2 bonus problem-solving questions, every one
   bare (see examFrom in year7.js). Every sitting draws fresh numbers. The six papers share
   the blueprint and differ in their bonus problems and in question 20. */
(function (root) {
  const W = root.WAC || require('./topics.js');
  const pickStep = W._pickStep, buildStep = W._buildStep, numberPool = W._numberPool, shuffle = W._shuffle;
  const { gcd, parseNumberList } = (root.WAC || require('./numbers.js'));
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const lcm = (a, b) => a / gcd(a, b) * b;
  const uniq = (a) => [...new Set(a.map(String))];
  const say = (msg) => ({ correct: false, id: 'g7-say', ctx: { msg } });
  const T = () => root.WAC;                         // the other files, looked up when called

  function nStep(o) {
    const a = o.answer;
    return pickStep({
      key: o.key, prompt: o.prompt, hint: o.hint, why: o.why, longWay: o.longWay,
      resultText: o.resultText, expected: [a], isAnswer: !!o.isAnswer,
      pool: o.pool || numberPool([a], 4, o.lo != null ? o.lo : a - 12, o.hi != null ? o.hi : a + 12),
      diagnose: () => ({ correct: false, id: 'num-wrong', ctx: { answer: a, expr: o.expr } }),
    });
  }
  function sStep(o) {
    return pickStep({
      key: o.key, prompt: o.prompt, hint: o.hint, why: o.why, longWay: o.longWay,
      resultText: o.resultText, expected: [o.answer], pool: o.pool, isAnswer: !!o.isAnswer,
      diagnose: (v) => (o.diagnose ? o.diagnose(v) : say(o.hint)),
    });
  }
  // option lists: the right one first, then wrong ones that differ from it and from each other
  function nums(right, wrongs) {
    const out = [right];
    for (const w of [...wrongs, right + 1, right + 2, right + 3]) { if (out.length >= 4) break; if (w >= 0 && Number.isInteger(w) && !out.includes(w)) out.push(w); }
    return shuffle(out);
  }
  function strs(right, wrongs) {
    const out = [right];
    for (const w of wrongs) { if (out.length >= 4) break; if (w && !/\/0\b|(^|\s)0\//.test(w) && !out.includes(w)) out.push(w); }
    return shuffle(out);
  }

  // ---- a quantity: w whole ones and n/d. A whole number is {w, 0, 1}; a plain fraction has w = 0.
  const mixStr = (w, n, d) => (n === 0 ? `${w}` : w === 0 ? `${n}/${d}` : `${w} ${n}/${d}`);
  const M = (w, n, d) => ({ w, n: n || 0, d: n ? d : 1 });
  const str = (x) => mixStr(x.w, x.n, x.d);
  const top = (x) => x.w * x.d + x.n;
  const val = (x) => x.w + x.n / x.d;
  const fromFrac = (num, den) => { const g = gcd(num, den), sn = num / g, sd = den / g; return M(Math.floor(sn / sd), sn % sd, sd); };
  function rmix(wLo, wHi, dens) { const d = pick(dens); let n; do { n = rand(1, d - 1); } while (gcd(n, d) !== 1); return M(rand(wLo, wHi), n, d); }
  const rfrac = (dens) => rmix(0, 0, dens);

  // ---- the answer, BUILT from cards: there is nothing to recognise in a list
  function cardsStep(res, o) {
    const a = res, right = str(a);
    const pieces = a.n === 0 ? [String(a.w)] : a.w === 0 ? [String(a.n), '/', String(a.d)] : [String(a.w), String(a.n), '/', String(a.d)];
    const spareFrom = a.n === 0 ? [a.w + 1, Math.max(1, a.w - 1), a.w + 2, a.w * 2] : [top(a), a.w + 1, a.d + 1, a.n + 1, a.d * 2];
    const distractors = uniq(spareFrom).filter((x) => !pieces.includes(x)).slice(0, 4);
    const truth = val(a);
    return buildStep({ key: o.key, prompt: o.prompt, hint: o.hint, why: o.why, longWay: o.longWay, resultText: o.resultText || right,
      pieces, distractors, isAnswer: !!o.final,
      check: (raw) => {
        const q = parseNumberList(String(raw).replace(/\//g, ' '));
        const exact = a.n === 0 ? (q.length === 1 && q[0] === a.w)
          : a.w === 0 ? (q.length === 2 && q[0] === a.n && q[1] === a.d)
            : (q.length === 3 && q[0] === a.w && q[1] === a.n && q[2] === a.d);
        if (exact) return { correct: true };
        const v = q.length === 1 ? q[0] : (q.length === 2 && q[1]) ? q[0] / q[1] : (q.length === 3 && q[2]) ? q[0] + q[1] / q[2] : NaN;
        if (Math.abs(v - truth) < 1e-9) return say(`That has the right value, but it is not finished. Write it as ${a.w > 0 && a.n > 0 ? 'a mixed number' : a.n === 0 ? 'a whole number' : 'a fraction'} in its simplest form.`);
        return say(o.hint || 'Not yet. Check the line above and try again.');
      } });
  }
  // a result partway through a question is picked; the last one of a question is built
  function resultStep(res, o) {
    if (o.final) return cardsStep(res, o);
    const a = res, right = str(a);
    const wrongs = a.n === 0 ? [String(a.w + 1), String(Math.max(1, a.w - 1)), String(a.w * 2), String(a.w + 2)]
      : [mixStr(a.w + 1, a.n, a.d), `${a.d}/${top(a)}`, a.n !== a.d - a.n ? mixStr(a.w, a.d - a.n, a.d) : mixStr(a.w, a.n, a.d + 1), a.w > 0 ? mixStr(a.w - 1, a.n, a.d) : mixStr(1, a.n, a.d)];
    return sStep({ key: o.key, prompt: o.prompt, hint: o.hint, why: o.why, resultText: o.resultText || right, answer: right, pool: strs(right, wrongs) });
  }
  // the unsimplified answer is offered on purpose: right value, wrong form, marked wrong
  function simplest(w, rawN, d, o) {
    const g = rawN ? gcd(rawN, d) : 1, sn = rawN / g, sd = d / g, right = mixStr(w, sn, sd), was = mixStr(w, rawN, d);
    const wrongs = [];
    if (g > 1) wrongs.push(was);
    wrongs.push(mixStr(w + 1, sn, sd));
    if (rawN && sn !== sd - sn) wrongs.push(mixStr(w, sd - sn, sd));
    wrongs.push(rawN ? mixStr(w, sn, sd + 1) : mixStr(w, 1, d > 1 ? d : 2), w > 1 ? mixStr(w - 1, sn, sd) : mixStr(w + 2, sn, sd));
    const tell = g > 1 ? `${rawN} and ${d} both divide by ${g}: ${rawN}/${d} = ${sn}/${sd}. So ${right}.` : rawN ? `${sn} and ${sd} share no factor, so ${right} is finished.` : `There is no fraction part left: ${right}.`;
    return sStep({ key: o.key, prompt: o.final ? (g > 1 ? `${was} is the right value. Now give it in its simplest form.` : `Give the answer in its simplest form.`) : `Simplify ${was}.`,
      hint: tell, why: g > 1 ? `${was} has the right value but it is not finished. An unsimplified answer loses the mark even though the value is correct. Always check the last line: can the top and the bottom both be divided by something?` : 'Check before you write it down: can the top and the bottom both be divided by something? Here they cannot.',
      resultText: right, answer: right, pool: strs(right, wrongs), isAnswer: !!o.final,
      diagnose: (v) => say(v === was && g > 1 ? 'Right value, but not finished: simplify the fraction part.' : tell) });
  }

  // ============================================================ adding and subtracting
  // Returns { steps, res, lines }: lines are the worked chain, each starting "= ".
  function addSub(A, B, op, o) {
    o = o || {};
    const p = o.p || '', add = op === '+';
    const L = lcm(A.d, B.d), a = A.n * (L / A.d), b = B.n * (L / B.d);
    const steps = [], lines = [];
    if (A.n > 0 && B.n > 0 && A.d !== B.d) {
      steps.push(nStep({ key: p + 'lcd', prompt: `The denominators are different (${A.d} and ${B.d}). What is the smallest number they both go into?`, answer: L,
        pool: nums(L, [A.d * B.d === L ? L * 2 : A.d * B.d, A.d + B.d, Math.max(A.d, B.d) === L ? Math.min(A.d, B.d) : Math.max(A.d, B.d)]),
        hint: `${L} is in the ${A.d} times table and the ${B.d} times table.`,
        why: 'Fractions can only be added or subtracted when the pieces are the same size, so both need the same denominator. The lowest common multiple keeps the numbers small.',
        resultText: `common denominator ${L}`, expr: `the lowest common multiple of ${A.d} and ${B.d}` }));
      for (const [X, x, k] of [[A, a, 'ca'], [B, b, 'cb']]) {
        if (X.d === L) continue;
        steps.push(nStep({ key: p + k, prompt: `${X.n}/${X.d} = ?/${L}`, answer: x, pool: nums(x, [X.n, X.n + (L - X.d), X.n * (L / X.d) + 1]),
          hint: `Multiply by ${L / X.d}: ${X.n} × ${L / X.d} = ${x}.`, why: `Multiply the top AND the bottom by ${L / X.d}. The value stays the same; only the size of the pieces changes.`,
          resultText: `${X.n}/${X.d} = ${x}/${L}`, expr: `${X.n} × ${L / X.d}` }));
      }
      lines.push(`= ${mixStr(A.w, a, L)} ${op} ${mixStr(B.w, b, L)}`);
    }
    let w1 = A.w, a1 = a;
    if (!add && a < b) {
      steps.push(nStep({ key: p + 'bor', prompt: `You cannot take ${b}/${L} from ${a ? `${a}/${L}` : 'nothing'}. Borrow 1 whole from the ${A.w}: it becomes ${A.w - 1}, and the fraction becomes ?/${L}`,
        answer: a + L, pool: nums(a + L, [a + 1, a + 10, L - a > 0 && L - a !== a + L ? L - a : a + 2]),
        hint: `One whole is ${L}/${L}. ${L} + ${a} = ${a + L}.`,
        why: `One whole is ${L}/${L}. Added to ${a}/${L} it makes ${a + L}/${L}. Nothing has been lost: ${mixStr(A.w, a, L)} and ${A.w - 1} ${a + L}/${L} are the same amount, written so the subtraction can be done.`,
        resultText: `${mixStr(A.w, a, L)} = ${A.w - 1} ${a + L}/${L}`, expr: `${L} + ${a}` }));
      w1 = A.w - 1; a1 = a + L;
      lines.push(`= ${w1} ${a1}/${L} − ${mixStr(B.w, b, L)}`);
    }
    let t = add ? a1 + b : a1 - b;
    if (a1 > 0 && b > 0) {
      steps.push(nStep({ key: p + 'fr', prompt: `The fractions: ${a1}/${L} ${op} ${b}/${L} = ?/${L}`, answer: t,
        pool: nums(t, [add ? Math.abs(a1 - b) : a1 + b, t + 1, Math.max(0, t - 1)]),
        hint: `${a1} ${op} ${b} = ${t}.`, why: `The denominators match, so ${add ? 'add' : 'subtract'} the numerators and keep the ${L}. The denominator is never ${add ? 'added' : 'subtracted'}.`,
        resultText: `${t}/${L}`, expr: `${a1} ${op} ${b}` }));
    }
    let wv = add ? w1 + B.w : w1 - B.w;
    if (w1 > 0 && B.w > 0) {
      steps.push(nStep({ key: p + 'wh', prompt: `The whole numbers: ${w1} ${op} ${B.w} = ?`, answer: wv,
        pool: nums(wv, [add ? Math.abs(w1 - B.w) : A.w - B.w, add ? wv + 1 : w1 + B.w, wv + 2]),
        hint: `${w1} ${op} ${B.w} = ${wv}.`, why: w1 !== A.w ? `Use ${w1}, not ${A.w}: one whole was borrowed and is sitting in the fraction. Forgetting that is the commonest slip in the whole method.` : 'A mixed number is a whole plus a fraction, so the two parts can be handled separately.',
        resultText: `${wv} whole`, expr: `${w1} ${op} ${B.w}` }));
    }
    if (add && t >= L) {
      steps.push(nStep({ key: p + 'car', prompt: `${t}/${L} is ${t === L ? 'exactly one whole' : 'top-heavy'}. Take one whole (${L}/${L}) out of it: ${t} − ${L} = ?`, answer: t - L,
        pool: nums(t - L, [t, L, t - L + 1]), hint: `${t} − ${L} = ${t - L}.`,
        why: `${L}/${L} is one whole, so ${t}/${L} = 1 and ${t - L}/${L}. The fraction part of a finished mixed number is always less than 1.`,
        resultText: `${t}/${L} = 1 and ${t - L}/${L}`, expr: `${t} − ${L}` }));
      steps.push(nStep({ key: p + 'cw', prompt: `Carry that whole one across: ${wv} + 1 = ?`, answer: wv + 1, pool: nums(wv + 1, [wv, wv + 2, Math.max(0, wv - 1)]),
        hint: `${wv} + 1 = ${wv + 1}.`, why: 'The whole one that came out of the fractions has to be added to the whole numbers, or it is lost.',
        resultText: `${wv + 1} whole`, expr: `${wv} + 1` }));
      lines.push(`= ${wv} ${t}/${L}`);
      t -= L; wv += 1;
    }
    lines.push(`= ${mixStr(wv, t, L)}`);
    const res = fromFrac(wv * L + t, L), needSimp = t > 0 && gcd(t, L) > 1;
    if (needSimp) lines.push(`= ${str(res)}`);
    if (o.final || needSimp) steps.push(simplest(wv, t, L, { key: p + 'simp', final: o.final }));
    return { steps, res, lines };
  }

  // ============================================================ multiplying and dividing
  function mulDiv(A, B, op, o) {
    o = o || {};
    const p = o.p || '', steps = [], lines = [];
    let a = { n: top(A), d: A.d }, b = { n: top(B), d: B.d };
    const fs = (x) => `${x.n}/${x.d}`;
    let rewrote = false;
    [[A, a, 'ia'], [B, b, 'ib']].forEach(([X, x, k]) => {
      if (X.w > 0 && X.n > 0) {
        rewrote = true;
        steps.push(sStep({ key: p + k, prompt: `Write ${str(X)} as an improper fraction.`, answer: fs(x),
          pool: strs(fs(x), [`${X.w + X.n}/${X.d}`, `${X.w * X.n}/${X.d}`, `${X.d}/${x.n}`, `${X.w * X.d}/${X.d}`]),
          hint: `${X.w} × ${X.d} + ${X.n} = ${x.n}, so ${fs(x)}.`,
          why: 'You cannot multiply or divide mixed numbers part by part: that gives the wrong answer. Turn each one into a single improper fraction first.',
          resultText: `${str(X)} = ${fs(x)}` }));
      } else if (X.n === 0) {
        rewrote = true;
        steps.push(sStep({ key: p + k, prompt: `Write the whole number ${X.w} as a fraction.`, answer: `${X.w}/1`,
          pool: strs(`${X.w}/1`, [`1/${X.w}`, `${X.w}/${X.w}`, `${X.w}/10`, `${X.w}/2`]),
          hint: `${X.w} = ${X.w}/1. (${X.w}/${X.w} would be 1.)`,
          why: 'Any whole number is itself over 1. Written that way it can be multiplied or divided like any other fraction.',
          resultText: `${X.w} = ${X.w}/1` }));
      }
    });
    if (rewrote) lines.push(`= ${fs(a)} ${op} ${fs(b)}`);
    if (op === '÷') {
      const r = { n: b.d, d: b.n };
      steps.push(sStep({ key: p + 'rec', prompt: `Dividing by ${fs(b)} is the same as multiplying by its reciprocal. What is the reciprocal of ${fs(b)}?`, answer: fs(r),
        pool: strs(fs(r), [fs(b), `${a.d}/${a.n}`, `${b.n + 1}/${b.d}`, `${b.d}/${b.d}`]),
        hint: `Turn it upside down: ${fs(r)}.`,
        why: `The reciprocal of a fraction is that fraction turned upside down. Only the SECOND fraction is flipped, the one you are dividing by, and the ÷ becomes ×.`,
        resultText: `÷ ${fs(b)} is × ${fs(r)}` }));
      b = r; lines.push(`= ${fs(a)} × ${fs(b)}`);
    }
    // cancel diagonally, one pair at a time, so the multiplication stays small
    for (const which of [1, 2]) {
      const g = which === 1 ? gcd(a.n, b.d) : gcd(b.n, a.d);
      if (g <= 1) continue;
      const na = which === 1 ? { n: a.n / g, d: a.d } : { n: a.n, d: a.d / g };
      const nb = which === 1 ? { n: b.n, d: b.d / g } : { n: b.n / g, d: b.d };
      const tp = which === 1 ? a.n : b.n, bt = which === 1 ? b.d : a.d;
      const right = `${fs(na)} × ${fs(nb)}`;
      const sub = which === 1 ? `${a.n - g}/${a.d} × ${b.n}/${b.d - g}` : `${a.n}/${a.d - g} × ${b.n - g}/${b.d}`;
      steps.push(sStep({ key: p + 'x' + which, prompt: `Cancel before you multiply. ${tp} (a top) and ${bt} (a bottom) both divide by ${g}. So ${fs(a)} × ${fs(b)} becomes…`, answer: right,
        pool: strs(right, [`${fs(na)} × ${fs(b)}`, `${fs(a)} × ${fs(nb)}`, sub, `${fs(a)} × ${fs(b)}`]),
        hint: `${tp} ÷ ${g} = ${tp / g} and ${bt} ÷ ${g} = ${bt / g}. Divide BOTH.`,
        why: `Any top can cancel with any bottom in a multiplication, because in the end all the tops are multiplied together and all the bottoms are multiplied together. Dividing a top and a bottom by ${g} now saves simplifying a much bigger fraction later.`,
        resultText: right }));
      a = na; b = nb; lines.push(`= ${fs(a)} × ${fs(b)}`);
    }
    const N = a.n * b.n, D = a.d * b.d, res = fromFrac(N, D), raw = D === 1 ? `${N}` : `${N}/${D}`;
    const mulPrompt = `Multiply across: ${fs(a)} × ${fs(b)} = ?`;
    const mulHint = `${a.n} × ${b.n} = ${N} on top, ${a.d} × ${b.d} = ${D} underneath${D === 1 ? `, and ${N}/1 is ${N}` : ''}.`;
    const mulWhy = 'Tops together, bottoms together. No common denominator is needed: that rule belongs to adding and subtracting only.';
    if (D === 1 || N < D) {
      lines.push(`= ${str(res)}`);
      steps.push(resultStep(res, { key: p + 'mul', prompt: mulPrompt, final: o.final, hint: mulHint, why: mulWhy }));
    } else {
      steps.push(sStep({ key: p + 'mul', prompt: mulPrompt, answer: raw, pool: strs(raw, [`${D}/${N}`, `${a.n + b.n}/${D}`, `${N}/${a.d + b.d}`, `${N + 1}/${D}`]),
        hint: mulHint, why: mulWhy, resultText: raw }));
      lines.push(`= ${raw}`, `= ${str(res)}`);
      steps.push(resultStep(res, { key: p + 'mix', prompt: `${raw} is top-heavy. Write it as a mixed number.`, final: o.final,
        hint: `${N} ÷ ${D} = ${res.w} remainder ${res.n}. So ${str(res)}.`,
        why: `${D} pieces make one whole. ${res.w} whole ones use ${res.w * D} of the ${N} pieces, and ${res.n} are left over. An improper fraction is never the finished answer here.` }));
    }
    return { steps, res, lines };
  }

  // ---- put runs together into one question
  function prob(sig, given, note, head, runs, res) {
    const steps = [].concat(...runs.map((r) => r.steps));
    const last = steps[steps.length - 1];
    last.isAnswer = true;
    last.longWay = [head].concat(...runs.map((r) => r.lines)).join('\n');
    return { subject: 'y7frac', sig, given, note, answer: str(res), steps };
  }
  const which = (key, prompt, right, wrongs, reason) => ({ steps: [sStep({ key, prompt, answer: right, pool: strs(right, wrongs), hint: reason, why: reason, resultText: right })], lines: [] });
  const SIMPLEST = 'Give your answer as a mixed number in its simplest form, or as a whole number.';

  // ============================================================ Level 3: mixed ± mixed
  function mixedPMq(A, B, op) {
    const r = addSub(A, B, op, { final: true }), head = `${str(A)} ${op} ${str(B)}`;
    return prob(`pm:${head}`, `Work out  ${head}`, SIMPLEST, head, [r], r.res);
  }
  function mixedPM(op) {
    op = op || pick(['+', '−']);
    const dens = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15];
    for (;;) {
      const A = rmix(2, 10, dens), B = rmix(1, 6, dens);
      if (A.d === B.d || lcm(A.d, B.d) > 60) continue;
      if (op === '−' && val(A) - val(B) < 0.2) continue;
      return mixedPMq(A, B, op);
    }
  }

  // ============================================================ Level 4: advanced × and ÷
  function advQ(A, B, op) {
    const r = mulDiv(A, B, op, { final: true }), head = `${str(A)} ${op} ${str(B)}`;
    return prob(`adv:${head}`, `Work out  ${head}`, 'Simplify your answer. Write an improper fraction as a mixed number.', head, [r], r.res);
  }
  // kind: 'mf' mixed × fraction · 'df' mixed ÷ fraction · 'mm' mixed × mixed · 'dm' mixed ÷ mixed
  function advMulDiv(kind) {
    kind = kind || pick(['mf', 'df', 'mm', 'mm', 'dm', 'dm']);
    const dens = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12], op = kind[0] === 'd' ? '÷' : '×';
    for (;;) {
      const A = rmix(1, 7, dens), B = kind[1] === 'f' ? rfrac(dens) : rmix(1, 4, dens);
      const r = op === '×' ? top(A) * top(B) / (A.d * B.d) : (top(A) * B.d) / (A.d * top(B));
      const res = op === '×' ? fromFrac(top(A) * top(B), A.d * B.d) : fromFrac(top(A) * B.d, A.d * top(B));
      if (r === 1 || res.d > 45 || top(res) > 320) continue;
      return advQ(A, B, op);
    }
  }
  // ---- the textbook's reciprocal exercise (CGP Foundation p54-55): of a fraction, a whole number, a mixed number
  function recip(kind) {
    kind = kind || pick(['f', 'f', 'w', 'm', 'm']);
    const means = which('mean', 'How do you find the reciprocal of a fraction?', 'Swap the top and the bottom', ['Change its sign', 'Take it away from 1', 'Double the bottom'],
      'The reciprocal is the fraction turned upside down: the top and the bottom swap places. A number times its reciprocal is always 1.');
    let from, n, d, runs;
    if (kind === 'w') {
      const k = rand(2, 12); from = String(k); n = k; d = 1;
      runs = [means, which('as', `A whole number has no bottom to swap. Write ${k} as a fraction first.`, `${k}/1`, [`1/${k}`, `${k}/${k}`, `${k}/10`], `Any whole number is itself over 1: ${k} = ${k}/1, because ${k} ÷ 1 = ${k}.`)];
      runs[1].lines = [`= ${k}/1`];
    } else if (kind === 'm') {
      const A = rmix(1, 5, [2, 3, 4, 5, 7, 9]); from = str(A); n = top(A); d = A.d;
      const imp = nStep({ key: 'imp', prompt: `A mixed number cannot be flipped as it stands. Write ${from} as an improper fraction: ${A.w} × ${A.d} + ${A.n} = ?  (that is the new top, over ${A.d})`, answer: n, pool: nums(n, [A.w * A.d, A.w + A.n, n + A.d]), expr: `${A.w} × ${A.d} + ${A.n}`,
        hint: `${A.w} wholes are ${A.w * A.d}/${A.d}. Add the ${A.n}: ${n}/${A.d}.`, why: `Flipping only the fraction part (${A.w} ${A.d}/${A.n}) is the classic mistake. The whole number is part of the value, so it has to be inside the fraction before anything is swapped.`, resultText: `${from} = ${n}/${A.d}` });
      runs = [means, { steps: [imp], lines: [`= ${n}/${A.d}`] }];
    } else {
      [n, d] = ofd(1); from = `${n}/${d}`; runs = [means];
    }
    const right = n === 1 ? String(d) : `${d}/${n}`;
    const last = sStep({ key: 'flip', prompt: `Now swap the top and the bottom of ${n}/${d}.${n === 1 ? ' Then write it as simply as you can.' : ''}`, answer: right,
      pool: strs(right, [`${n}/${d}`, n === 1 ? `1/${d}` : `${d}/${n + 1}`, `${d + 1}/${n}`, `${n}/${d + 1}`, `${d}/${n + 2}`]),
      hint: n === 1 ? `${n}/${d} flips to ${d}/1, which is just ${d}.` : `${n}/${d} flips to ${d}/${n}.`,
      why: `Check: ${n}/${d} × ${d}/${n} = ${n * d}/${n * d} = 1. That is what makes it the reciprocal, and it is why dividing by ${n}/${d} is the same as multiplying by ${d}/${n}.`, resultText: `the reciprocal of ${from} is ${right}` });
    const p = prob(`rc:${kind}:${from}`, `Find the reciprocal of ${from}.`, 'A top-heavy answer is fine here: leave it as a fraction.', `reciprocal of ${from}`, [...runs, { steps: [last], lines: [`= ${right}`] }], M(0, 0, 1));
    p.answer = right;
    return p;
  }
  // ---- dividing when one of the two is a whole number (CGP p55 Q3 and Q5): 4 ÷ 7/8 · 2/5 ÷ 3 · 3 1/3 ÷ 6 · 5 ÷ 1 3/5
  function divWhole(kind) {
    kind = kind || pick(['wf', 'fw', 'mw', 'wm']);
    for (;;) {
      const k = rand(2, 6), dens = [2, 3, 4, 5, 7, 8, 9];
      const [A, B] = kind === 'wf' ? [M(k, 0, 1), rfrac(dens)] : kind === 'fw' ? [rfrac(dens), M(k, 0, 1)] : kind === 'mw' ? [rmix(1, 5, dens), M(k, 0, 1)] : [M(k, 0, 1), rmix(1, 3, dens)];
      const res = fromFrac(top(A) * B.d, A.d * top(B));
      if (res.d > 45 || (res.w === 1 && res.n === 0)) continue;
      const q = advQ(A, B, '÷'); q.sig = `dw:${kind}:${str(A)} ÷ ${str(B)}`;
      return q;
    }
  }
  // the worksheet's own Level 4, in its own order
  const SHEET4 = [
    [M(2, 1, 3), '×', M(0, 3, 5)], [M(2, 1, 4), '÷', M(0, 3, 5)], [M(3, 3, 4), '×', M(1, 2, 3)], [M(4, 1, 3), '÷', M(2, 9, 10)],
    [M(5, 5, 6), '÷', M(1, 3, 4)], [M(2, 7, 8), '×', M(3, 5, 9)], [M(7, 1, 2), '÷', M(2, 1, 5)], [M(6, 3, 7), '×', M(2, 5, 12)],
  ];
  const sheet4 = () => SHEET4.map(([A, op, B]) => advQ(A, B, op));
  let s4 = 0;
  function advSheet() { const i = s4++ % 10; return i < 8 ? sheet4()[i] : advMulDiv(i === 8 ? 'mm' : 'dm'); }

  // ============================================================ Level 5: problem solving
  const NAMES = ['Sara', 'Omar', 'Lina', 'Yusuf', 'Maya', 'Adam', 'Noor', 'Zayd'];
  const UNIT = (u) => `Answer in ${u}, in its simplest form.`;
  // one calculation: choose it, then do it
  function oneOp(o) {
    const { A, B, op } = o, expr = `${str(A)} ${op} ${str(B)}`;
    const others = ['+', '−', '×', '÷'].filter((x) => x !== op).map((x) => `${str(A)} ${x} ${str(B)}`);
    const run = (op === '+' || op === '−') ? addSub(A, B, op, { final: true }) : mulDiv(A, B, op, { final: true });
    return prob(`wp:${o.k}:${expr}`, o.text, o.note, expr, [which('op', o.ask, expr, others, o.reason), run], run.res);
  }

  // ---- part 1: one calculation each
  function wpTotal() {
    const A = rmix(1, 4, [2, 3, 4, 5, 6]); let B; do { B = rmix(1, 4, [3, 4, 5, 6, 8, 10]); } while (B.d === A.d || lcm(A.d, B.d) > 40);
    const n = pick(NAMES);
    return oneOp({ k: 'tot', A, B, op: '+', note: UNIT('km'), text: `${n} walks ${str(A)} km to the park and then ${str(B)} km to the library. How far does ${n} walk altogether?`,
      ask: 'Which calculation gives the total distance?', reason: '“Altogether” means the two distances are joined end to end: add them.' });
  }
  function wpOf() {
    const d = pick([3, 4, 5, 6, 8]); let n; do { n = rand(2, d - 1); } while (gcd(n, d) !== 1);
    const Wn = d * rand(3, 9), thing = pick([['pupils in the school choir', 'walk to school', 'How many of them walk to school?'], ['books on a shelf', 'are story books', 'How many story books are there?'], ['players at a football club', 'are defenders', 'How many defenders are there?']]);
    return oneOp({ k: 'of', A: M(0, n, d), B: M(Wn, 0, 1), op: '×', note: 'The answer is a whole number.', text: `There are ${Wn} ${thing[0]}. ${n}/${d} of them ${thing[1]}. ${thing[2]}`,
      ask: `${n}/${d} OF ${Wn}. Which calculation is that?`, reason: 'In maths, “of” means multiply: a fraction of an amount is the fraction × the amount.' });
  }
  function wpLeft() {
    for (;;) {
      const A = rmix(3, 9, [2, 3, 4, 6]), B = rmix(1, 4, [3, 4, 5, 6, 8]);
      if (A.d === B.d || val(A) - val(B) < 0.3 || lcm(A.d, B.d) > 30) continue;
      return oneOp({ k: 'left', A, B, op: '−', note: UNIT('metres'), text: `A plank of wood is ${str(A)} m long. A piece ${str(B)} m long is cut off. How much of the plank is left?`,
        ask: 'Which calculation gives what is left?', reason: 'A piece is taken away from the plank, so subtract the piece from the whole length.' });
    }
  }
  function wpLaps() {
    const A = rmix(1, 3, [2, 3, 4, 5, 6]), k = rand(3, 6), n = pick(NAMES);
    return oneOp({ k: 'laps', A: M(k, 0, 1), B: A, op: '×', note: UNIT('km'), text: `One lap of the park is ${str(A)} km. ${n} runs ${k} laps. How far does ${n} run?`,
      ask: 'Which calculation gives the distance?', reason: `${k} laps is the same distance ${k} times over: multiply the number of laps by the length of one lap.` });
  }
  function wpShare() {
    const k = rand(3, 6), A = rmix(2, 7, [2, 3, 4, 5]);
    return oneOp({ k: 'share', A, B: M(k, 0, 1), op: '÷', note: UNIT('litres'), text: `${str(A)} litres of juice are shared equally between ${k} jugs. How much juice goes in each jug?`,
      ask: 'Which calculation gives the amount in one jug?', reason: `“Shared equally between ${k}” means divide by ${k}.` });
  }
  function wpRecipe() {
    const A = rmix(1, 3, [2, 3, 4]), B = pick([M(1, 1, 2), M(2, 1, 2), M(1, 1, 3), M(1, 1, 4), M(2, 1, 4), M(1, 2, 3)]);
    return oneOp({ k: 'rec', A, B, op: '×', note: UNIT('cups'), text: `A recipe uses ${str(A)} cups of flour. You make ${str(B)} times the recipe. How much flour do you need?`,
      ask: 'Which calculation gives the flour you need?', reason: `“${str(B)} times the recipe” means every amount is multiplied by ${str(B)}.` });
  }
  function wpArea() {
    const A = rmix(2, 5, [2, 3, 4, 5]), B = rmix(1, 3, [2, 3, 4, 5]);
    return oneOp({ k: 'area', A, B, op: '×', note: UNIT('m²'), text: `A rectangular flower bed is ${str(A)} m long and ${str(B)} m wide. What is its area?`,
      ask: 'Which calculation gives the area?', reason: 'The area of a rectangle is length × width. (Adding the sides belongs to the perimeter.)' });
  }
  function wpPieces() {
    const B = rmix(1, 2, [2, 3, 4, 5]), q = rand(3, 8), A = fromFrac(top(B) * q, B.d);
    return oneOp({ k: 'pcs', A, B, op: '÷', note: 'The answer is a whole number of pieces.', text: `A ribbon is ${str(A)} m long. Each piece must be ${str(B)} m long. How many pieces can be cut?`,
      ask: 'Which calculation gives the number of pieces?', reason: `“How many ${str(B)} m pieces fit into ${str(A)} m?” is a division: the whole length ÷ the length of one piece.` });
  }
  function wpFurther() {
    for (;;) {
      const A = rmix(3, 8, [2, 3, 4, 5]), B = rmix(1, 6, [3, 4, 5, 6, 10]);
      if (A.d === B.d || val(A) - val(B) < 0.25 || B.w >= A.w + 1 || lcm(A.d, B.d) > 30) continue;
      const [n, m] = shuffle(NAMES.slice()).slice(0, 2);
      return oneOp({ k: 'far', A, B, op: '−', note: UNIT('km'), text: `${n} cycles ${str(A)} km. ${m} cycles ${str(B)} km. How much further does ${n} cycle than ${m}?`,
        ask: 'Which calculation gives how much further?', reason: '“How much further” asks for the difference between the two distances: subtract the smaller from the larger.' });
    }
  }
  const wpRest = () => T().restFraction();

  // ---- part 2: two steps each
  function threeTermQ(A, B, C) {
    const head = `${str(A)} + ${str(B)} − ${str(C)}`;
    const r1 = addSub(A, B, '+', { p: 'x' }), r2 = addSub(r1.res, C, '−', { p: 'y', final: true });
    const first = which('first', `${head}. Which part do you work out first?`, `${str(A)} + ${str(B)}`, [`${str(B)} − ${str(C)}`, `${str(A)} − ${str(C)}`], 'Adding and subtracting have the same priority, so work from left to right: the + comes first here.');
    return prob(`tt:${head}`, `Work out  ${head}`, SIMPLEST, head, [first, r1, { steps: [], lines: [`= ${str(r1.res)} − ${str(C)}`] }, r2], r2.res);
  }
  function threeTerm() {
    for (;;) {
      const A = rmix(1, 4, [2, 3, 4, 6]), B = rmix(1, 3, [3, 4, 6, 8]), C = rfrac([3, 4, 6, 8, 12]);
      if (A.d === B.d || lcm(lcm(A.d, B.d), C.d) > 24) continue;
      const s = fromFrac(top(A) * B.d + top(B) * A.d, A.d * B.d);
      if (s.n === 0 || s.d === C.d) continue;
      return threeTermQ(A, B, C);
    }
  }
  function bracketsQ(A, B, C) {
    const head = `(${str(A)} − ${str(B)}) ÷ ${str(C)}`;
    const r1 = addSub(A, B, '−', { p: 'x' }), r2 = mulDiv(r1.res, C, '÷', { p: 'y', final: true });
    const first = which('first', `${head}. Which part do you work out first?`, `${str(A)} − ${str(B)}`, [`${str(B)} ÷ ${str(C)}`, `${str(A)} ÷ ${str(C)}`], 'Brackets always come first. Work out what is inside them, then use that answer in the division.');
    return prob(`br:${head}`, `Work out  ${head}`, 'Give your answer in its simplest form.', head, [first, r1, { steps: [], lines: [`= ${str(r1.res)} ÷ ${str(C)}`] }, r2], r2.res);
  }
  function brackets() {
    for (;;) {
      const A = rmix(2, 5, [2, 3, 4]), B = rmix(1, 3, [2, 3, 4, 6, 8]), C = rfrac([2, 3, 4, 5, 6, 8]);
      if (A.d === B.d || val(A) - val(B) < 0.2) continue;
      const d = fromFrac(top(A) * B.d - top(B) * A.d, A.d * B.d);
      if (d.n === 0 && d.w < 2) continue;
      const res = fromFrac(top(d) * C.d, d.d * top(C));
      if (res.d > 30 || top(res) > 200) continue;
      return bracketsQ(A, B, C);
    }
  }
  function cyclistQ(A, B, Tg) {
    const r1 = addSub(A, B, '+', { p: 'x' }), r2 = addSub(M(Tg, 0, 1), r1.res, '−', { p: 'y', final: true });
    const first = which('first', 'What do you need to find first?', `How far she has gone: ${str(A)} + ${str(B)}`, [`${Tg} − ${str(A)}`, `${str(A)} × ${str(B)}`, `${str(A)} − ${str(B)}`], 'The target is compared with the TOTAL so far, so first add the morning and the afternoon.');
    const then = which('then', `She has cycled ${str(r1.res)} km and the target is ${Tg} km. Which calculation gives what is left?`, `${Tg} − ${str(r1.res)}`, [`${Tg} + ${str(r1.res)}`, `${str(r1.res)} − ${Tg}`, `${Tg} ÷ ${str(r1.res)}`], 'What is still to do is the target take away what has been done.');
    return prob(`cy:${str(A)}+${str(B)}:${Tg}`, `A cyclist travels ${str(A)} km in the morning and ${str(B)} km in the afternoon. Her target is ${Tg} km. How far does she still need to cycle?`, UNIT('km'),
      `${Tg} − (${str(A)} + ${str(B)})`, [first, r1, { steps: [], lines: [`so far: ${str(r1.res)} km`, `${Tg} − ${str(r1.res)}`] }, then, r2], r2.res);
  }
  function cyclist() {
    for (;;) {
      const A = rmix(3, 9, [2, 3, 4, 5]), B = rmix(2, 7, [3, 4, 6, 8]);
      if (A.d === B.d || lcm(A.d, B.d) > 24) continue;
      const s = fromFrac(top(A) * B.d + top(B) * A.d, A.d * B.d);
      if (s.n === 0) continue;
      return cyclistQ(A, B, s.w + rand(2, 4));
    }
  }
  function fence() {
    for (;;) {
      const A = rmix(1, 2, [2, 3, 4, 6]), k = rand(3, 5), B = rfrac([2, 3, 4, 8]);
      const r1 = mulDiv(M(k, 0, 1), A, '×', { p: 'x' });
      if (r1.res.n > 0 && lcm(r1.res.d, B.d) > 24) continue;
      const r2 = addSub(r1.res, B, '+', { p: 'y', final: true });
      const first = which('first', 'What do you need to find first?', `The length of the ${k} panels: ${k} × ${str(A)}`, [`${str(A)} + ${str(B)}`, `${k} + ${str(A)}`, `${k} × ${str(B)}`], `There are ${k} panels of the same length, so multiply first. The gate is added on afterwards.`);
      return prob(`fe:${k}x${str(A)}+${str(B)}`, `A fence is made of ${k} panels, each ${str(A)} m long, and one gate ${str(B)} m wide. How long is the fence altogether?`, UNIT('metres'),
        `${k} × ${str(A)} + ${str(B)}`, [first, r1, { steps: [], lines: [`panels: ${str(r1.res)} m`, `${str(r1.res)} + ${str(B)}`] }, r2], r2.res);
    }
  }
  function perimeter() {
    for (;;) {
      const A = rmix(2, 6, [2, 3, 4]), B = rmix(1, 4, [3, 4, 5, 6]);
      if (A.d === B.d || val(A) <= val(B)) continue;
      const r1 = addSub(A, B, '+', { p: 'x' });
      if (r1.res.n === 0) continue;
      const r2 = mulDiv(M(2, 0, 1), r1.res, '×', { p: 'y', final: true });
      const first = which('first', 'How do you find the perimeter of a rectangle?', 'Add the length and the width, then double it', ['Multiply the length by the width', 'Add the length and the width, and stop there', 'Double the length only'], 'The perimeter is the distance all the way round: two lengths and two widths, which is 2 × (length + width). Length × width would be the area.');
      return prob(`pe:${str(A)},${str(B)}`, `A rectangular garden is ${str(A)} m long and ${str(B)} m wide. What is its perimeter?`, UNIT('metres'),
        `2 × (${str(A)} + ${str(B)})`, [first, r1, { steps: [], lines: [`length + width = ${str(r1.res)} m`, `2 × ${str(r1.res)}`] }, r2], r2.res);
    }
  }
  function leftAfter() {
    for (;;) {
      const A = rmix(1, 2, [2, 3, 4, 5]), k = rand(2, 4);
      const r1 = mulDiv(M(k, 0, 1), A, '×', { p: 'x' });
      if (r1.res.n === 0) continue;
      const Bg = r1.res.w + rand(2, 4), r2 = addSub(M(Bg, 0, 1), r1.res, '−', { p: 'y', final: true });
      const first = which('first', 'What do you need to find first?', `The flour used: ${k} × ${str(A)}`, [`${Bg} − ${str(A)}`, `${Bg} ÷ ${k}`, `${Bg} + ${str(A)}`], `${k} loaves each use the same amount, so first multiply to find how much is used altogether. Only then can it be taken away from the bag.`);
      return prob(`la:${Bg}-${k}x${str(A)}`, `A bag holds ${Bg} kg of flour. One loaf of bread uses ${str(A)} kg. How much flour is left after ${k} loaves?`, UNIT('kg'),
        `${Bg} − ${k} × ${str(A)}`, [first, r1, { steps: [], lines: [`used: ${str(r1.res)} kg`, `${Bg} − ${str(r1.res)}`] }, r2], r2.res);
    }
  }
  function shareTotal() {
    for (;;) {
      const A = rmix(1, 4, [2, 4]), B = rmix(1, 4, [3, 4, 6, 8]), k = pick([2, 3, 4]);
      if (A.d === B.d) continue;
      const r1 = addSub(A, B, '+', { p: 'x' });
      if (r1.res.n === 0) continue;
      const r2 = mulDiv(r1.res, M(k, 0, 1), '÷', { p: 'y', final: true });
      if (r2.res.d > 48) continue;
      const first = which('first', 'What do you need to find first?', `The total weight: ${str(A)} + ${str(B)}`, [`${str(A)} ÷ ${k}`, `${str(A)} × ${str(B)}`, `${str(B)} − ${str(A)}`], 'The two bags are put together before they are shared, so add first and divide the total afterwards.');
      return prob(`st:${str(A)}+${str(B)}/${k}`, `Two bags of rice weigh ${str(A)} kg and ${str(B)} kg. The rice is put together and shared equally between ${k} families. How much does each family get?`, UNIT('kg'),
        `(${str(A)} + ${str(B)}) ÷ ${k}`, [first, r1, { steps: [], lines: [`total: ${str(r1.res)} kg`, `${str(r1.res)} ÷ ${k}`] }, r2], r2.res);
    }
  }
  function completePieces() {
    for (;;) {
      const A = Math.random() < 0.5 ? M(rand(6, 12), 0, 1) : rmix(5, 11, [2, 4]), B = rmix(1, 2, [2, 3, 4, 5]);
      const r1 = mulDiv(A, B, '÷', { p: 'x' });
      if (r1.res.n === 0 || r1.res.w < 2 || r1.res.d > 20) continue;
      const q = r1.res.w;
      const last = nStep({ key: 'whole', prompt: `${str(A)} ÷ ${str(B)} = ${str(r1.res)}. How many COMPLETE pieces is that?`, answer: q, pool: nums(q, [q + 1, top(r1.res), r1.res.n]),
        hint: `${str(r1.res)} is ${q} whole pieces and part of another one. Only the whole ones count: ${q}.`,
        why: `The fraction part is a piece that is too short. You cannot round up, because there is not enough ribbon for another full piece, so the answer is the whole-number part.`,
        resultText: `${q} complete pieces`, expr: `the whole part of ${str(r1.res)}` });
      const first = which('first', 'Which calculation tells you how many pieces fit?', `${str(A)} ÷ ${str(B)}`, [`${str(A)} × ${str(B)}`, `${str(A)} − ${str(B)}`, `${str(B)} ÷ ${str(A)}`], 'How many pieces of one length fit into the whole length is a division: whole length ÷ length of one piece.');
      return prob(`cp:${str(A)}/${str(B)}`, `A ribbon is ${str(A)} m long. Each piece must be ${str(B)} m long. How many complete pieces can be cut?`, 'The answer is a whole number of pieces.',
        `${str(A)} ÷ ${str(B)}`, [first, r1, { steps: [last], lines: [`complete pieces: ${q}`] }], M(q, 0, 1));
    }
  }
  function restAmount() {
    for (;;) {
      const [d1, d2] = pick([[2, 3], [2, 5], [3, 4], [4, 5], [3, 5], [2, 6], [4, 6]]);
      const A = rfrac([d1]), B = rfrac([d2]);
      if (val(A) + val(B) >= 0.95) continue;
      const L = lcm(d1, d2), Tn = L * rand(2, 5);
      const ctx = pick([['flowers in a garden', 'are roses', 'are tulips', 'daisies'], ['pupils in a club', 'play football', 'play tennis', 'swim'], ['sweets in a jar', 'are red', 'are green', 'yellow']]);
      const r1 = addSub(A, B, '+', { p: 'x' }), r2 = addSub(M(1, 0, 1), r1.res, '−', { p: 'y' }), r3 = mulDiv(r2.res, M(Tn, 0, 1), '×', { p: 'z', final: true });
      const first = which('first', `What fraction is “the rest”? Start by finding…`, `The fraction already used: ${str(A)} + ${str(B)}`, [`${str(A)} × ${str(B)}`, `${Tn} − ${str(A)}`, `${str(A)} − ${str(B)}`], 'The two known groups are added, and what is left of 1 whole is the rest.');
      const mid = which('of', `The rest is ${str(r2.res)} of the ${Tn}. Which calculation gives the number?`, `${str(r2.res)} × ${Tn}`, [`${str(r2.res)} + ${Tn}`, `${Tn} ÷ ${str(r2.res)}`, `${Tn} − ${str(r2.res)}`], '“Of” means multiply: a fraction of an amount is the fraction × the amount.');
      const are = ctx[3] === 'swim' ? 'swim' : `are ${ctx[3]}`;
      return prob(`ra:${str(A)},${str(B)}:${Tn}`, `There are ${Tn} ${ctx[0]}. ${str(A)} ${ctx[1]}, ${str(B)} ${ctx[2]} and the rest ${are}. How many ${are}?`, 'The answer is a whole number.',
        `(1 − ${str(A)} − ${str(B)}) × ${Tn}`, [first, r1, { steps: [], lines: [`used: ${str(r1.res)}`, `1 − ${str(r1.res)}`] }, r2, { steps: [], lines: [`the rest: ${str(r2.res)}`, `${str(r2.res)} × ${Tn}`] }, mid, r3], r3.res);
    }
  }
  function chessQ(G, lost, draws, name) {
    const N = G - lost, P = fromFrac(2 * (N - draws) + draws, 2);
    const s1 = nStep({ key: 'played', prompt: `${name} plays ${G} games and loses ${lost}. How many games are wins or draws? ${G} − ${lost} = ?`, answer: N, pool: nums(N, [G, G + lost, lost]),
      hint: `${G} − ${lost} = ${N}.`, why: 'A loss scores 0, so only the other games can have earned the points.', resultText: `${N} games are wins or draws`, expr: `${G} − ${lost}` });
    const s2 = nStep({ key: 'max', prompt: `Suppose all ${N} of those were WINS, at 1 point each. How many points would that be?`, answer: N, pool: nums(N, [N * 2, G, N - 1]),
      hint: `${N} × 1 = ${N}.`, why: 'Starting from “all wins” gives a number to compare with. Every draw then pulls the score down by the same amount.', resultText: `all wins would score ${N}`, expr: `${N} × 1` });
    const cmp = which('short', `${name} really scores ${str(P)}. How many points short of ${N} is that?`, `${N} − ${str(P)}`, [`${N} + ${str(P)}`, `${str(P)} − ${lost}`, `${N} × ${str(P)}`], 'The gap between “all wins” and the real score is a subtraction.');
    const r = addSub(M(N, 0, 1), P, '−', { p: 'y' });
    const last = nStep({ key: 'draws', prompt: `A draw scores 1/2 instead of 1, so each draw costs 1/2 point. ${str(r.res)} points were lost. How many draws is that?`, answer: draws, pool: nums(draws, [r.res.w, draws * 2, N - draws]),
      hint: `${str(r.res)} ÷ 1/2 = ${str(r.res)} × 2 = ${draws}.`, why: `Each draw loses exactly 1/2 point compared with a win. How many halves make ${str(r.res)}? Dividing by 1/2 is multiplying by 2.`,
      resultText: `${draws} draws`, expr: `${str(r.res)} × 2` });
    return prob(`ch:${G},${lost},${draws}`, `In a chess tournament, a win earns 1 point, a draw earns 1/2 point and a loss earns 0. ${name} plays ${G} games and loses ${lost}. ${name} scores ${str(P)} points. How many games does ${name} draw?`, 'The answer is a whole number of games.',
      `${G} − ${lost} = ${N} games are wins or draws`, [{ steps: [s1, s2], lines: [`all wins would score ${N}`, `${N} − ${str(P)}`] }, cmp, r, { steps: [last], lines: [`${str(r.res)} ÷ 1/2 = ${draws} draws`] }], M(draws, 0, 1));
  }
  function chess() { const G = rand(8, 12), lost = rand(1, 2), draws = pick([1, 3, 5, 3]); return chessQ(G, lost, draws, pick(NAMES)); }

  // ============================================================ working backwards: find the original
  // Toddle Topic 1, LI4 ("Fractions: finding the original"). The fraction and the PART are
  // known; the whole is wanted. One method all the way through: how many equal parts is the
  // known amount, what is ONE part, how many parts make the whole.
  function chain(parts, d, P, noun, unit, pre) {
    const u = P / parts, X = u * d, steps = [], lines = [];
    const amt = (v) => (unit === '£' ? `£${v}` : `${v}${unit ? ' ' + unit : ''}`);
    if (parts > 1) {
      steps.push(nStep({ key: `${pre}one`, prompt: `${parts}/${d} of ${noun} is ${amt(P)}, so ${parts} equal parts make ${P}. What is ONE part (1/${d})? ${P} ÷ ${parts} = ?`,
        answer: u, pool: nums(u, [P - parts, P * parts, X, u + 1]), expr: `${P} ÷ ${parts}`,
        hint: `${parts} parts make ${P}, so one part is ${P} ÷ ${parts} = ${u}.`,
        why: `You are told what ${parts} of the ${d} equal parts come to, so share that amount between the ${parts} parts to find one of them. Do NOT work out ${parts}/${d} of ${P}: ${P} is already the part, and the whole is bigger or smaller than it by parts of the ORIGINAL, not parts of ${P}.`,
        resultText: `1/${d} of ${noun} = ${amt(u)}` }));
      lines.push(`${parts}/${d} of ${noun} = ${amt(P)}`, `1/${d} of ${noun} = ${P} ÷ ${parts} = ${amt(u)}`);
    } else lines.push(`1/${d} of ${noun} = ${amt(P)}`);
    steps.push(cardsStep(M(X, 0, 1), { key: `${pre}whole`, final: true, prompt: `One part (1/${d}) is ${amt(u)}. The whole is ${d} parts (${d}/${d}). ${u} × ${d} = ?`,
      hint: `${d} parts of ${u} each: ${u} × ${d} = ${X}.`,
      why: `The whole of anything is ${d}/${d} of it: all ${d} parts. Once one part is known, the whole is ${d} of them. Check it forwards: ${parts}/${d} of ${X} is ${X} ÷ ${d} × ${parts} = ${P}, the number in the question.`,
      resultText: `the whole = ${amt(X)}` }));
    lines.push(`the whole = ${d}/${d} = ${u} × ${d} = ${amt(X)}`);
    return { steps, lines, res: M(X, 0, 1) };
  }
  const WHOLE = 'The answer is a whole number.';
  const ofd = (lo) => { const d = pick([3, 4, 5, 6, 7, 8, 10]); let n; do { n = rand(lo, d - 1); } while (gcd(n, d) !== 1); return [n, d]; };
  const firstPart = (n, d, P, noun) => which('first', `You know ${n}/${d} of ${noun}, and you want all of it. What do you find first?`, `One part: ${P} ÷ ${n}`, [`${n}/${d} of ${P}`, `${P} × ${n}`, `${P} − ${n}/${d}`],
    `${P} is ${n} of the ${d} equal parts. Find ONE part first by dividing by ${n}; then the whole is ${d} parts. Taking ${n}/${d} of ${P} goes the wrong way: it makes a part of the part.`);
  function ogUnit() {
    const d = pick([3, 4, 5, 6, 8, 10]), u = rand(3, 12), r = chain(1, d, u, 'the number', '', '');
    const first = which('first', `1/${d} of the number is ${u}. How many of those parts make the whole number?`, `${d} parts, so ${u} × ${d}`, [`1 part, so ${u} ÷ ${d}`, `${d} parts, so ${u} + ${d}`, `${d - 1} parts, so ${u} × ${d - 1}`],
      `1/${d} means the number was cut into ${d} equal parts and this is one of them. The whole number is all ${d} parts.`);
    return prob(`og:unit:${d},${u}`, `1/${d} of a number is ${u}. Find the number.`, WHOLE, `${u} is one of ${d} equal parts`, [first, r], r.res);
  }
  function ogNum() {
    const [n, d] = ofd(2), u = rand(2, 12), P = n * u, r = chain(n, d, P, 'the number', '', '');
    return prob(`og:is:n:${n}/${d},${P}`, `${n}/${d} of a number is ${P}. Find the number.`, WHOLE, `${n}/${d} of the number = ${P}`, [firstPart(n, d, P, 'the number'), r], r.res);
  }
  const OG_CTX = [
    (nm, f, P) => [`${nm} spends ${f} of a week's pocket money on a book. The book costs £${P}. How much pocket money does ${nm} get?`, 'the pocket money', '£'],
    (nm, f, P) => [`${nm} has read ${f} of a book. That is ${P} pages so far. How many pages are there in the whole book?`, 'the book', 'pages'],
    (nm, f, P) => [`${f} of the pupils in a class walk to school. ${P} pupils walk to school. How many pupils are there in the class?`, 'the class', 'pupils'],
    (nm, f, P) => [`A water tank is ${f} full. It has ${P} litres of water in it. How many litres does the tank hold when it is full?`, 'the tank', 'litres'],
  ];
  function ogCtx(i) {
    const [n, d] = ofd(2), u = rand(2, 12), P = n * u, [text, noun, unit] = OG_CTX[i == null ? rand(0, OG_CTX.length - 1) : i](pick(NAMES), `${n}/${d}`, P);
    const r = chain(n, d, P, noun, unit, '');
    return prob(`og:is:${i == null ? 'c' : i}:${n}/${d},${P}`, text, WHOLE, `${n}/${d} of ${noun} = ${unit === '£' ? '£' + P : P + ' ' + unit}`, [firstPart(n, d, P, noun), r], r.res);
  }
  // the amount given is what is LEFT, so the fraction has to be turned round first
  const OG_LEFT = [
    (nm, f, P) => [`${nm} spends ${f} of a birthday gift of money and has £${P} left. How much money was the gift?`, 'the money', '£', `${nm} spends ${f}. What fraction is LEFT?`],
    (nm, f, P) => [`${nm} has read ${f} of a book. There are ${P} pages still to read. How many pages are there in the whole book?`, 'the book', 'pages', `${f} is read. What fraction is still to read?`],
    (nm, f, P) => [`In a sale, the price of a coat is reduced by ${f}. The sale price is £${P}. What was the price before the sale?`, 'the old price', '£', `${f} of the price is taken off. What fraction of the old price do you still pay?`],
  ];
  function ogLeft(i) {
    const [n, d] = i === 2 || i == null ? pick([[1, 4], [1, 5], [2, 5], [1, 3], [3, 10], [1, 10], [1, 6], [3, 8]]) : ofd(1), rn = d - n, u = rand(2, 12), P = rn * u, [text, noun, unit, ask] = OG_LEFT[i == null ? rand(0, OG_LEFT.length - 1) : i](pick(NAMES), `${n}/${d}`, P);
    const rest = sStep({ key: 'rest', prompt: ask, answer: `${rn}/${d}`, pool: strs(`${rn}/${d}`, [`${n}/${d}`, `${d}/${rn}`, `${rn}/${d + 1}`, `${rn + 1}/${d}`]),
      hint: `The whole is ${d}/${d}. ${d}/${d} − ${n}/${d} = ${rn}/${d}.`,
      why: `The ${P} in the question is NOT ${n}/${d} of the whole: it is the other part. Before anything else, find which fraction the ${P} really is. The whole is ${d}/${d}, and ${n}/${d} of it has gone, so ${rn}/${d} is left.`,
      resultText: `${rn}/${d} is left` });
    const r = chain(rn, d, P, noun, unit, '');
    return prob(`og:left:${i == null ? 'c' : i}:${n}/${d},${P}`, text, WHOLE, `1 − ${n}/${d} = ${rn}/${d}`, [{ steps: [rest], lines: [`so the ${P} is ${rn}/${d} of ${noun}, not ${n}/${d}`] }, r], r.res);
  }
  // the amount given is the whole AND a bit more
  function ogUp() {
    const [n, d] = pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [1, 6], [3, 4], [2, 3], [3, 10], [1, 10]]), up = d + n, u = rand(2, 9), P = up * u, X = d * u;
    const [text, noun, unit] = pick([[`A sunflower grows by ${n}/${d} of its height in one week. It is now ${P} cm tall. How tall was it at the start of the week?`, 'the old height', 'cm'],
      [`The number of members in a club goes up by ${n}/${d}. There are now ${P} members. How many members were there before?`, 'the old number', 'members'],
      [`The price of a ticket goes up by ${n}/${d}. The new price is £${P}. What was the price before it went up?`, 'the old price', '£']]);
    const amt = (v) => (unit === '£' ? `£${v}` : `${v} ${unit}`);
    const now = sStep({ key: 'now', prompt: `It went UP by ${n}/${d} of what it was. As a fraction of the ORIGINAL, the new amount is…`, answer: `${up}/${d}`, pool: strs(`${up}/${d}`, [`${n}/${d}`, `${d}/${up}`, d - n !== n ? `${d - n}/${d}` : `${up}/${d + 1}`, `${up + 1}/${d}`]),
      hint: `The original is ${d}/${d}. Add the extra ${n}/${d}: ${d}/${d} + ${n}/${d} = ${up}/${d}.`,
      why: `The original amount is the whole: ${d}/${d}. The increase is ${n}/${d} of that same whole, added on top. So the new amount is ${up}/${d} of the original: more than one whole, which is why the fraction is top-heavy.`,
      resultText: `the new amount is ${up}/${d} of the original` });
    const one = nStep({ key: 'one', prompt: `${up}/${d} of ${noun} is ${amt(P)}, so ${up} equal parts make ${P}. What is ONE part? ${P} ÷ ${up} = ?`, answer: u, pool: nums(u, [P / d === Math.floor(P / d) ? P / d : u + 2, P - up, X]), expr: `${P} ÷ ${up}`,
      hint: `${P} ÷ ${up} = ${u}.`, why: `The ${P} is ${up} parts, not ${d}: the original ${d} parts and the ${n} extra. Sharing ${P} between all ${up} parts gives one part.`, resultText: `1/${d} of ${noun} = ${amt(u)}` });
    const whole = cardsStep(M(X, 0, 1), { key: 'whole', final: true, prompt: `One part is ${amt(u)}. The ORIGINAL was ${d} parts (${d}/${d}). ${u} × ${d} = ?`,
      hint: `${u} × ${d} = ${X}.`, why: `The original is ${d}/${d} of itself: ${d} parts, without the ${n} extra. Check it forwards: ${n}/${d} of ${X} is ${n * u}, and ${X} + ${n * u} = ${P}, the number in the question.`, resultText: `the original = ${amt(X)}` });
    return prob(`og:up:${n}/${d},${P}`, text, WHOLE, `1 + ${n}/${d} = ${up}/${d}`,
      [{ steps: [now, one, whole], lines: [`= ${up}/${d} of ${noun} is ${amt(P)}`, `1/${d} of ${noun} = ${P} ÷ ${up} = ${amt(u)}`, `the original = ${d}/${d} = ${u} × ${d} = ${amt(X)}`] }], M(X, 0, 1));
  }
  // two fractions go, a number is left
  function ogTwo() {
    for (;;) {
      const [d1, d2] = pick([[2, 3], [2, 5], [3, 4], [4, 5], [3, 5], [2, 6], [4, 6], [2, 8], [3, 6]]);
      const A = rfrac([d1]), B = rfrac([d2]);
      if (val(A) + val(B) >= 0.95) continue;
      const r1 = addSub(A, B, '+', { p: 'x' }), r2 = addSub(M(1, 0, 1), r1.res, '−', { p: 'y' });
      const rn = r2.res.n, d = r2.res.d, u = rand(2, 6), P = rn * u;
      if (d * u > 150) continue;
      const [a, b] = shuffle(NAMES.slice()).slice(0, 2), nm = pick(NAMES.filter((x) => x !== a && x !== b));
      const [text, noun, unit] = pick([[`${nm} gives ${str(A)} of a sticker collection to ${a} and ${str(B)} of it to ${b}. ${nm} has ${P} stickers left. How many stickers were in the collection at the start?`, 'the collection', 'stickers'],
        [`On a school trip, ${str(A)} of the pupils go to the museum, ${str(B)} go to the zoo and the other ${P} pupils go to the beach. How many pupils are on the trip?`, 'the trip', 'pupils']]);
      const first = which('first', `The ${P} is “what is left”. To find what FRACTION is left, start by finding…`, `The fraction that has gone: ${str(A)} + ${str(B)}`, [`${str(A)} × ${str(B)}`, `${P} × ${str(A)}`, `${P} ÷ ${str(B)}`],
        `Two fractions of the same whole are taken, so add them to see how much has gone. What is left of 1 whole is the fraction that matches the ${P}.`);
      const r = chain(rn, d, P, noun, unit, 'z');
      return prob(`og:two:${str(A)},${str(B)}:${P}`, text, WHOLE, `(1 − ${str(A)} − ${str(B)}) of ${noun} = ${P}`,
        [first, r1, { steps: [], lines: [`gone: ${str(r1.res)}`, `1 − ${str(r1.res)}`] }, r2, { steps: [], lines: [`left: ${str(r2.res)} of ${noun} = ${P}`] }, r], r.res);
    }
  }
  // ten more guided problems, in order: the amount IS the fraction, then it is what is left, then more than the whole
  const PS3 = [ogUnit, ogNum, () => ogCtx(0), () => ogCtx(1), () => ogCtx(2), () => ogLeft(0), () => ogLeft(1), () => ogLeft(2), ogUp, ogTwo];

  // twenty guided problems, in order: ten with one calculation, ten with two steps
  const PS1 = [wpTotal, wpOf, wpLeft, wpLaps, wpShare, wpRecipe, wpArea, wpPieces, wpRest, wpFurther];
  const PS2 = [threeTerm, cyclist, fence, perimeter, leftAfter, shareTotal, brackets, completePieces, restAmount, chess];
  const inOrder = (list) => { let i = 0; return () => list[i++ % list.length](); };
  const fracProblems1 = inOrder(PS1), fracProblems2 = inOrder(PS2), fracProblems3 = inOrder(PS3);
  // the worksheet's own Level 5 numbers, for the tests and for anyone who wants the sheet itself
  const sheet5 = () => [
    threeTermQ(M(2, 3, 4), M(1, 5, 6), M(0, 3, 8)), bracketsQ(M(3, 1, 2), M(1, 3, 4), M(0, 7, 8)),
    cyclistQ(M(8, 3, 4), M(5, 5, 6), 16), chessQ(9, 1, 3, 'Omar'),
  ];

  // ============================================================ the exam
  // Twenty questions that climb the way the worksheet climbs, then two bonus problems.
  const g = (name, ...args) => () => T()[name](...args);
  const EXAM_MAIN = (k) => [
    g('equivMissing'), g('cancelDown'), g('mixedToImproper'), g('improperToMixed'), g('improperLowestTerms'),
    g('y7OrderFractions'), g('sameDenMixed'), g('carryMixed'), g('borrowFromWhole'), g('borrowMixedPair', true),
    g('mixedPlusFraction'), () => mixedPM('+'), () => mixedPM('−'), g('timesFraction'), g('fracDecimal'),
    () => advMulDiv('mf'), k % 2 ? () => advMulDiv('df') : () => divWhole(), () => advMulDiv('mm'), () => advMulDiv('dm'),
    k % 2 ? threeTerm : brackets,
  ];
  // every bonus kind is taught in a guided problem level first; three papers in six work backwards
  const BONUS_A = [wpShare, () => ogCtx(), wpArea, () => ogLeft(), wpPieces, ogUp];
  const BONUS_B = [cyclist, leftAfter, ogTwo, fence, shareTotal, chess];
  const PAPERS = 6;
  function y7ExamPaper(k) {
    const i = ((k - 1) % PAPERS + PAPERS) % PAPERS;
    return T().examPaper({ typed: true, main: EXAM_MAIN(i + 1), bonus: [BONUS_A[i], BONUS_B[i]], bare: (p) => T().examFrom(p) });
  }

  const api = { recip, divWhole, mixedPM, mixedPMq, advMulDiv, advQ, advSheet, sheet4, sheet5, fracProblems1, fracProblems2, fracProblems3, y7ExamPaper,
    _fracPS1: PS1, _fracPS2: PS2, _fracPS3: PS3, _addSub: addSub, _mulDiv: mulDiv, _M: M };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
