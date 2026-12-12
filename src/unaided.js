/* unaided.js — take any question and remove the scaffolding.

   Every level in this app walks a child through: do this bit, now this bit, now put it
   together. That is how a method is LEARNED, but it is not how he is asked in class,
   where a question arrives on its own and the first move has to come out of his own
   head. A child can look fluent all the way down a guided ladder and still stall on a
   bare question, because choosing where to start was never his job.

   unaidedFrom() takes a finished problem and keeps only its LAST step — the one that
   asks for the answer — so the question is presented whole. It deliberately reuses that
   step's own check, options and cards rather than inventing new ones: the step already
   knows exactly what counts as right, and a second implementation of that would be a
   second thing to get wrong.

   Only the prompt is replaced, because a final prompt usually refers back to work the
   child can no longer see ("now add the 3 extra pens: 15 + 3 = ?"). The full worked
   solution is moved behind the Hint and "why" buttons: help on request, not by default. */
(function (root) {
  const PROMPTS = {
    build: 'Work it out, then build the answer. No steps this time — you decide what to do first.',
    choose: 'Work it out, then tap everything that belongs. No steps this time — you decide what to do first.',
    pick: 'Work it out, then choose the answer. No steps this time — you decide what to do first.',
  };
  const WHY = 'In class a question arrives on its own. Nobody tells you which method to use, or what to do first — working that out IS the skill, and it is the one part that being walked through a question never makes you practise.\n\nIf you are stuck, ask for the hint: the whole method is still there. Using it is not cheating. Guessing is.';

  // Everything a player reads as the worked solution, best source first.
  function workingOf(prob) {
    const last = prob.steps[prob.steps.length - 1];
    if (last.longWay) return last.longWay;
    const lines = prob.steps.map((s) => s.resultText).filter(Boolean);
    return lines.length ? lines.join('\n') : '';
  }

  // Can this step stand on its own? A step with options or cards can. A step with
  // neither is a typed LINE — the equation topics work that way, each line transforming
  // the one above it — and on its own, with the lines above it gone, there is nothing
  // for the child to transform. Those questions are left guided.
  function isSelfContained(step) {
    if (!step) return false;
    if (step.pieces && step.pieces.length) return true;
    // two options is a coin toss, not a question
    return !!(step.pool && step.pool.length >= 3);
  }

  function unaidedFrom(prob) {
    if (!prob || !prob.steps || !prob.steps.length) return prob;
    const last = prob.steps[prob.steps.length - 1];
    // Take the wording from what the step actually OFFERS, not from its declared mode:
    // some steps carry no mode at all and the app falls back to cards for those.
    const mode = (last.pieces && last.pieces.length) ? 'build' : (last.multi ? 'choose' : 'pick');
    const working = workingOf(prob);
    // Copy the step, so the original problem is untouched and the check, pool, pieces,
    // distractors and solution all come across exactly as they were.
    const only = Object.assign({}, last, {
      key: 'answer',
      prompt: PROMPTS[mode] || PROMPTS.pick,
      hint: `The answer is ${prob.answer}.` + (working ? `\n\n${working}` : ''),
      why: WHY + (working ? `\n\nHere it is worked through:\n${working}` : ''),
      longWay: working,
      isAnswer: true,
    });
    return Object.assign({}, prob, { sig: `un:${prob.sig || prob.given}`, steps: [only] });
  }

  // ============================================================================
  // TYPED ANSWERS. Four options can be beaten without doing the question: put each one
  // back into the equation and see which fits. Cards are worse, because the cards ARE
  // the answer, cut into pieces. The school paper offers neither, so in an exam the answer
  // is TYPED wherever a machine can mark it fairly:
  //
  //   num     12, −3, 4.5, 74°, x = 15       compared as numbers
  //   frac    3/4, 2 3/4                      right value AND the form the question wants
  //   list    1, 2, 3, 6  ·  1/3, 1/2, 3/4    in order, unless the question is a set (anyOrder)
  //   primes  2³ × 3 × 5                      right product, only primes, repeats as powers
  //   expr    3x + 2, 4p² + 6p − 1, C = 5h + 25   equal as algebra AND fully simplified
  //
  // A sentence ("An overestimate: both were rounded up") stays as options: a paper has a
  // person to mark the reason and this app does not.
  //
  // A wrong entry is never answered with the right one. A right value in the wrong form
  // is told so ("right value, now simplify"), because that is what a teacher would write.
  const TYPE_PROMPT = 'Work it out on paper, then type the answer. No steps and no options — you decide what to do first.';
  const TIPS = {
    num: '',
    frac: ' Type a fraction as 3/4 and a mixed number as 2 3/4, with a space.',
    list: ' Put a comma between the numbers.',
    primes: ' Put × between the primes and use the ▢² ▢³ keys for powers.',
    expr: ' Type it the way you would write it, like 3x + 2.',
    word: ' Type the name of the shape with the keyboard. Spelling counts.',
  };
  const DIGITS = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
  const SPACE = { label: '␣', tok: ' ' }, COMMA = { label: ',', tok: ', ' };
  // a bare ² on a key reads as a small 2, so a power key shows the box it attaches to
  const POW = (s) => ({ label: '▢' + s, tok: s });
  const say = (msg) => ({ correct: false, id: 'g7-say', ctx: { msg } });
  const EMPTY = { correct: false, id: 'empty', ctx: {} };
  const tidy = (raw) => { const v = Array.isArray(raw) ? raw[0] : raw; return String(v == null ? '' : v).replace(/[-–—]/g, '−').replace(/\s+/g, ' ').trim(); };
  const NUM_RE = /^−?\d+(\.\d+)?$/, FRAC_RE = /^−?(\d+ )?\d+\/\d+$/, ITEM = '−?(?:\\d+ )?\\d+(?:\\.\\d+)?(?:\\/\\d+)?';
  const LIST_RE = new RegExp(`^${ITEM}(, ${ITEM})+$`), PRIMES_RE = /^\d+[²³⁴⁵⁶⁷⁸⁹]?( × \d+[²³⁴⁵⁶⁷⁸⁹]?)+$/;
  // a term holds at most three letters, so a word such as "parallel" is never taken for algebra
  const TERM = '(?:\\d+(?:\\.\\d+)?)?(?:[a-z][²³]?){1,3}(?:\\/\\d+)?|\\d+(?:\\.\\d+)?';
  const EXPR_RE = new RegExp(`^([A-Z] = )?−?(?:${TERM})( [+−] (?:${TERM}))*$`);
  const toNum = (v) => Number(String(v).replace(/−/g, '-'));
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  // "2 3/4", "11/4", "3", "0.75"  →  { n, d, whole, top, bottom, kind } as an exact fraction
  function readFrac(t) {
    let m = t.match(/^(−?)(\d+) (\d+)\/(\d+)$/);
    if (m) { const d = +m[4]; if (!d) return null; return { n: (m[1] ? -1 : 1) * (+m[2] * d + +m[3]), d, kind: 'mixed', top: +m[3], bottom: d }; }
    m = t.match(/^(−?)(\d+)\/(\d+)$/);
    if (m) { const d = +m[3]; if (!d) return null; return { n: (m[1] ? -1 : 1) * +m[2], d, kind: 'frac', top: +m[2], bottom: d }; }
    m = t.match(/^(−?)(\d+)(?:\.(\d+))?$/);
    if (m) { const dec = (m[3] || '').length, d = 10 ** dec; return { n: (m[1] ? -1 : 1) * Number(m[2] + (m[3] || '')), d, kind: dec ? 'dec' : 'int' }; }
    return null;
  }
  const sameVal = (a, b) => a.n * b.d === b.n * a.d;

  // ---- algebra: an expression as a list of collected terms, { 'x': 3, '': 2 } for 3x + 2
  const SUPN = { '²': 2, '³': 3 };
  function readExpr(text) {
    let t = text.replace(/\s+/g, '').replace(/\*/g, '×').replace(/\^2/g, '²').replace(/\^3/g, '³');
    const out = { terms: new Map(), count: 0, times: /×/.test(t), doubled: false, backwards: false, bad: null };
    if (t === '') { out.bad = 'empty'; return out; }
    if (/[()÷=]/.test(t)) { out.bad = /[()]/.test(t) ? 'No brackets are needed in the answer.' : /÷/.test(t) ? 'In algebra a division is written as a fraction, with a / line, like a/3.' : 'Type just the expression, without an = sign.'; return out; }
    const pieces = t.replace(/^\+/, '').replace(/(?!^)([+−])/g, '|$1').split('|');
    for (const piece of pieces) {
      let sign = 1, body = piece; if (body[0] === '−') { sign = -1; body = body.slice(1); } else if (body[0] === '+') body = body.slice(1);
      if (body === '') { out.bad = 'There is a sign with nothing after it.'; return out; }
      let coef = sign; const pow = {};
      for (const part of body.split('×')) {
        const m = part.match(/^(\d+(?:\.\d+)?)?((?:[a-z][²³]?)*)(?:\/(\d+))?$/);
        if (!m || part === '') { if (/[a-z][²³]?\d/.test(part)) out.backwards = true; out.bad = out.backwards ? 'Write the number in FRONT of the letter: 3x, not x3.' : 'That cannot be read as algebra. Use numbers, letters, + and −.'; return out; }
        if (m[1] !== undefined) coef *= Number(m[1]);
        if (m[3] !== undefined) { if (!+m[3]) { out.bad = 'You cannot divide by 0.'; return out; } coef /= +m[3]; }
        const seenHere = new Set();
        for (const lm of m[2].match(/[a-z][²³]?/g) || []) { const L = lm[0]; if (seenHere.has(L)) out.doubled = true; seenHere.add(L); pow[L] = (pow[L] || 0) + (SUPN[lm[1]] || 1); }
      }
      const key = Object.keys(pow).sort().map((L) => L + (pow[L] > 1 ? '^' + pow[L] : '')).join(' ');
      out.terms.set(key, (out.terms.get(key) || 0) + coef); out.count++;
    }
    for (const [k, v] of [...out.terms]) if (Math.abs(v) < 1e-9) out.terms.delete(k);
    return out;
  }
  const sameExpr = (a, b) => a.terms.size === b.terms.size && [...a.terms].every(([k, v]) => b.terms.has(k) && Math.abs(b.terms.get(k) - v) < 1e-9);

  // What kind of typed answer is this, if any? Nothing is typed unless the question can be
  // answered from its own words, so "Which of these…" keeps its options.
  function typedKind(prob) {
    if (!prob || prob.noType || !prob.steps || prob.steps.length !== 1) return null;
    const st = prob.steps[0], A = tidy(prob.answer);
    if (st.multi || !(st.pool || (st.pieces && st.pieces.length))) return null;
    // the step must agree that this IS the answer; for 33° or x = 15 its options may hold the bare number
    const numeric = /^([a-z] = )?−?\d+(\.\d+)?°?$/.test(A), core = A.replace(/^[a-z] = /, '').replace(/°$/, '');
    const agrees = (v) => { try { return st.check(v).correct === true; } catch (e) { return false; } };
    if (!(agrees(String(prob.answer)) || (numeric && (agrees(core) || agrees(core.replace('−', '-')))))) return null;
    if (numeric) return 'num';
    // a name written out, asked for by the topic (typeWord): the options become the list of known names
    if (prob.typeWord && /^[a-z][a-z -]+$/i.test(A) && st.pool) return 'word';
    if (/^which\b|[.?!]\s+which\b|which (of|one|statement)|\bchoose\b|what does .* mean/i.test(prob.given)) return null;
    if (FRAC_RE.test(A)) return 'frac';
    if (LIST_RE.test(A)) return 'list';
    if (PRIMES_RE.test(A)) return 'primes';
    // letters alone (ab, x) are algebra only when the question is plainly asking for algebra: "yes" is not y × e × s
    if (/^[a-z]+$/.test(A) && !/simplif|expand|expression|formula|nth term/i.test(prob.given)) return null;
    if (EXPR_RE.test(A) && /[a-z]/.test(A) && !readExpr(A.replace(/^[A-Z] = /, '')).bad) return 'expr';
    return null;
  }

  const CHECKS = {
    num(A) {
      const want = toNum(A.replace(/^[a-z] = /, '').replace(/°$/, ''));
      return (raw) => {
        const t = tidy(raw).replace(/\s+/g, '').replace(/^[a-z]=/, '').replace(/°$/, '').replace(/^\+/, '');
        if (t === '') return EMPTY;
        if (!NUM_RE.test(t)) return say('Type just the number, like 12 or −3 or 4.5. No letters, no units.');
        if (toNum(t) === want) return { correct: true };
        return say(`Not ${String(toNum(t)).replace('-', '−')}. Go back through your working one line at a time, then try again. Hint shows the method.`);
      };
    },
    frac(A) {
      const want = readFrac(A), lowest = (f) => f.kind === 'int' || gcd(f.top, f.bottom) === 1;
      return (raw) => {
        const t = tidy(raw).replace(/ ?\/ ?/g, '/'); if (t === '') return EMPTY;
        const got = readFrac(t); if (!got) return say('Type a fraction as 3/4, or a mixed number as 2 3/4 with a space between the whole number and the fraction.');
        if (t === A) return { correct: true };
        if (!sameVal(got, want)) return say('Not that one. Go back through your working one line at a time, then try again. Hint shows the method.');
        if (got.kind === 'dec') return say('Right value. The question wants it as a fraction.');
        if (got.kind !== 'int' && !lowest(got) && lowest(want)) return say('Right value. Now cancel it down to its simplest form.');
        if (want.kind === 'mixed' && (got.kind === 'frac' || got.top >= got.bottom)) return say('Right value. Write it as a mixed number: a whole number, then a fraction smaller than 1.');
        if (want.kind === 'frac' && got.kind === 'mixed') return say('Right value. Write it as one top-heavy (improper) fraction.');
        return say('Right value, but not in the form the question asks for.');
      };
    },
    list(A, prob) {
      const want = A.split(', ').map(readFrac), fracs = /\//.test(A), key = (f) => `${f.n / gcd(f.n, f.d)}/${f.d / gcd(f.n, f.d)}`;
      return (raw) => {
        const t = tidy(raw).replace(/ ?\/ ?/g, '/'); if (t === '') return EMPTY;
        const items = (fracs ? t.split(/\s*[,;]\s*/) : t.split(/\s*[,;]\s*|\s+/)).filter((x) => x !== ''), got = items.map(readFrac);
        if (got.some((g) => !g)) return say('Type the numbers with a comma between them, like 1, 2, 3.');
        const a = got.map(key), b = want.map(key);
        if (prob.anyOrder ? a.slice().sort().join() === b.slice().sort().join() : a.join() === b.join()) return { correct: true };
        if (new Set(a).size !== a.length && prob.anyOrder) return say('One number is in the list twice.');
        if (a.slice().sort().join() === b.slice().sort().join()) return say('Right numbers, wrong order. Read the question again for the order it wants.');
        if (prob.anyOrder && a.every((x) => b.includes(x))) return say('Every number there is right, but the list is not complete. Work up in pairs so none is missed.');
        return say('Not yet. Check each number in turn, and that none is missing or extra.');
      };
    },
    primes(A) {
      const SUPS = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 }, isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
      const read = (t) => { const out = []; for (const part of t.replace(/\s+/g, '').replace(/[x*]/g, '×').split('×')) { const m = part.match(/^(\d+)(?:([²³⁴⁵⁶⁷⁸⁹])|\^(\d))?$/); if (!m) return null; out.push([+m[1], m[2] ? SUPS[m[2]] : m[3] ? +m[3] : 1]); } return out; };
      const value = (f) => f.reduce((v, [b, e]) => v * b ** e, 1), N = value(read(A));
      return (raw) => {
        const t = tidy(raw); if (t === '') return EMPTY;
        const got = read(t); if (!got) return say('Type the primes with × between them, like 2 × 3 × 5, and use the ▢² ▢³ keys for powers.');
        if (value(got) !== N) return say(`That multiplies to ${value(got)}, not ${N}. Check each split in your tree.`);
        const notPrime = got.find(([b]) => !isPrime(b)); if (notPrime) return say(`${notPrime[0]} is not a prime number${notPrime[0] === 1 ? ', so it does not belong in the product' : '. Split it again'}.`);
        if (new Set(got.map(([b]) => b)).size !== got.length) return say('Right primes. Now write it in index form: a prime that repeats is written once, with a power.');
        return { correct: true };
      };
    },
    word(A, prob) {
      const norm = (s) => tidy(s).toLowerCase().replace(/^(an?|the) /, '').replace(/[-‐]/g, ' ').replace(/[.!]$/, '').replace(/\s+/g, ' ').trim();
      const dist = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
        for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
      const want = norm(A), names = [...new Set([A, ...((prob.steps[0].pool) || [])].map(norm))];
      return (raw) => {
        const t = norm(raw); if (t === '') return EMPTY;
        if (!/^[a-z ]+$/.test(t)) return say('Type the name of the shape in letters, like kite.');
        if (t === want) return { correct: true };
        if (names.includes(t)) return say('Not that shape. Go back to its sides, its angles and its parallel lines, then try again.');
        // a near miss of ANY shape name gets the same nudge, so the message never says which name is right
        if (names.some((n) => dist(t, n) <= 2)) return say('Check the spelling of that shape name, then try again.');
        return say('That is not the name of a quadrilateral from the lesson. Type a name like kite or rectangle.');
      };
    },
    expr(A) {
      const lead = (A.match(/^([A-Z]) = /) || [])[1], want = readExpr(A.replace(/^[A-Z] = /, ''));
      return (raw) => {
        let t = tidy(raw); if (t === '') return EMPTY;
        if (lead) { const m = t.match(/^([A-Za-z])\s*=\s*(.*)$/); if (!m) return say(`Write the whole formula, starting with ${lead} =`); if (m[1].toUpperCase() !== lead) return say(`The formula should start with ${lead} =`); t = m[2]; }
        const got = readExpr(t.replace(/[A-Z]/g, (c) => c.toLowerCase()));
        if (got.bad) return got.bad === 'empty' ? EMPTY : say(got.bad);
        if (!sameExpr(got, want)) return say('Not that one. Go back through your working one line at a time, then try again. Hint shows the method.');
        if (got.count > want.count) return say('Right so far, but it is not fully simplified. Collect the like terms.');
        if (got.times) return say('Right, but leave out the × sign: write 3x, not 3 × x.');
        if (got.doubled) return say('Right, but a letter multiplied by itself is written with a power, like x².');
        return { correct: true };
      };
    },
  };
  function keysFor(kind, A) {
    if (kind === 'word') return { keys: [], cols: 3 };
    if (kind === 'num') return { keys: [...DIGITS, '−', '0', '.'], cols: 3 };
    if (kind === 'frac') return { keys: [...DIGITS, '/', '0', SPACE], cols: 3 };
    if (kind === 'list' && /\./.test(A)) return { keys: ['7', '8', '9', COMMA, '4', '5', '6', '−', '1', '2', '3', '.', '0'], cols: 4 };
    if (kind === 'list') return { keys: [...DIGITS, COMMA, '0', /\//.test(A) ? '/' : '−'], cols: 3 };
    if (kind === 'primes') return { keys: [...DIGITS, '×', '0', POW('²'), POW('³'), POW('⁴'), POW('⁵')], cols: 3 };
    const letters = [...new Set((A.replace(/^[A-Z] = /, '').match(/[a-z]/g) || []))].sort(), lead = (A.match(/^([A-Z]) = /) || [])[1];
    return { keys: ['7', '8', '9', '+', '4', '5', '6', '−', '1', '2', '3', POW('²'), ...letters, '0', '/', POW('³'), ...(lead ? [lead, '='] : [])], cols: 4 };
  }
  function typedFrom(prob) {
    const kind = typedKind(prob); if (!kind) return prob;
    const st = prob.steps[0], A = tidy(prob.answer), K = keysFor(kind, A);
    // the cards and their decoys go: in this mode nothing on the screen may hold the answer
    const step = Object.assign({}, st, { mode: 'type', typed: kind, prompt: TYPE_PROMPT + TIPS[kind], check: CHECKS[kind](A, prob), keys: K.keys, keyCols: K.cols });
    delete step.pieces; delete step.distractors;
    if (kind === 'word') step.names = (st.pool || []).slice();
    return Object.assign({}, prob, { steps: [step] });
  }

  // ============================================================================
  // THE EXAM FORMAT, for any topic.
  //
  //   main   20 generators, in order of difficulty: question 1 is the gentlest
  //   bonus  2 problem-solving generators, asked last and marked separately
  //   seed   optional. Left out (the default since build 58), every sitting draws fresh
  //          numbers, so no paper can be learnt by heart however often it is sat. Given
  //          a seed, the same paper comes back every time: useful for a printed mock.
  //   bare   how a guided question loses its steps (default: unaidedFrom). Return
  //          null for a question that cannot stand alone and another is drawn.
  //
  // Every question is one step: the question whole, one answer. A topic adopts the
  // format by supplying the two lists; nothing else in the app needs to know about it.
  function seededRun(seed, fn) {
    const orig = Math.random; let s = (seed >>> 0) || 1;
    Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { return fn(); } finally { Math.random = orig; }
  }
  const EXAM_MAIN = 20, EXAM_BONUS = 2;
  function examPaper(cfg) {
    const bare0 = cfg.bare || ((q) => (q && isSelfContained(q.steps[q.steps.length - 1]) ? unaidedFrom(q) : null));
    // typed: true asks for plain-number answers to be typed instead of chosen
    const bare = cfg.typed ? (q) => { const b = bare0(q); return b ? typedFrom(b) : b; } : bare0;
    if (cfg.main.length !== EXAM_MAIN || cfg.bonus.length !== EXAM_BONUS) throw new Error(`an exam is ${EXAM_MAIN} questions + ${EXAM_BONUS} bonus`);
    const run = cfg.seed == null ? (fn) => fn() : (fn) => seededRun(cfg.seed, fn);
    return run(() => {
      const seen = new Set();
      const one = (gen, i, bonus) => {
        for (let t = 0; t < 120; t++) {
          const q = bare(gen());
          if (!q || seen.has(q.sig || q.given)) continue;
          seen.add(q.sig || q.given);
          return Object.assign({}, q, { examNo: i + 1, bonus });
        }
        throw new Error(`exam question ${i + 1} could not be built`);
      };
      return [...cfg.main.map((gn, i) => one(gn, i, false)), ...cfg.bonus.map((gn, i) => one(gn, EXAM_MAIN + i, true))];
    });
  }

  const api = { unaidedFrom, typedFrom, typedKind, unaidedIsSelfContained: isSelfContained, examPaper, seededRun, EXAM_MAIN, EXAM_BONUS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
