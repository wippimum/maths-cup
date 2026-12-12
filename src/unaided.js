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
  // back into the equation and see which fits. The school paper offers no options, so
  // where the answer is a plain number the exam asks for it to be TYPED.
  //
  // The step keeps its pool (nothing shows it in this mode). Numbers are compared as
  // numbers, so -5, −5 and 5.0 are all read properly, and a wrong number is never
  // answered with the right one.
  const NUMERIC = /^[−-]?\d+(\.\d+)?$/;
  const TYPE_PROMPT = 'Work it out on paper, then type the answer. No steps and no options — you decide what to do first.';
  const toNum = (v) => Number(String(v).replace(/−/g, '-'));
  function typedFrom(prob) {
    if (!prob || !prob.steps || prob.steps.length !== 1) return prob;
    const st = prob.steps[0];
    if (st.mode !== 'pick' || st.multi || !st.pool || !NUMERIC.test(String(prob.answer)) || !st.check(String(prob.answer)).correct) return prob;
    const want = toNum(prob.answer);
    const check = (raw) => {
      const v = Array.isArray(raw) ? raw[0] : raw, t = String(v == null ? '' : v).replace(/\s+/g, '').replace(/-/g, '−').replace(/^\+/, '');
      if (t === '') return { correct: false, id: 'empty', ctx: {} };
      if (!NUMERIC.test(t)) return { correct: false, id: 'g7-say', ctx: { msg: 'Type just the number, like 12 or −3 or 4.5. No letters, no units.' } };
      if (toNum(t) === want) return { correct: true };
      // never the step's own diagnosis here: for a number it reads "… = 5", which hands over the answer
      return { correct: false, id: 'g7-say', ctx: { msg: `Not ${String(toNum(t)).replace('-', '−')}. Go back through your working one line at a time, then try again. Hint shows the method.` } };
    };
    return Object.assign({}, prob, { steps: [Object.assign({}, st, { mode: 'type', prompt: TYPE_PROMPT, check })] });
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

  const api = { unaidedFrom, typedFrom, unaidedIsSelfContained: isSelfContained, examPaper, seededRun, EXAM_MAIN, EXAM_BONUS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
