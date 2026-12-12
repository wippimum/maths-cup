/* estimation7.js — Year 7, Topic 3: Estimation.

   The three learning intentions of the topic:
     LI1  round whole numbers and decimals to 1, 2 or 3 significant figures
     LI2  estimate a calculation by rounding every number to 1 significant figure
     LI3  worded problems: estimate a cost, a wage, a share

   The method is the one in the class book: find the first significant figure, draw a line
   after the last one you are keeping, look at the next digit, and then EITHER fill with
   zeros (in front of the decimal point, to keep the size of the number) OR drop the rest
   (after the decimal point).

   The slips this is built against, all of them seen in the book: counting the zeros at the
   front of 0.0672 as significant, throwing away the place-value zeros (7036 becoming 70),
   losing a zero that sits inside the number (3.068 becoming 3.7 or 367), rounding to
   decimal places when significant figures were asked for, and, in estimating, working the
   sum out exactly instead of rounding first.

   Numbers are rounded as strings of digits, never as floating point, so 2.675 to 3 s.f. is
   2.68 and 4.96 to 2 s.f. is 5.0.

   The exam (estExamPaper) is 20 questions + 2 bonus, the format in unaided.js. */
(function (root) {
  const W = root.WAC || require('./topics.js');
  const pickStep = W._pickStep;
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = rand(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const T = () => root.WAC;
  const SUBJ = 'y7est';
  const NAMES = ['Aisha', 'Omar', 'Maya', 'Yusuf', 'Leila', 'Noah', 'Sara', 'Adam'];
  const r6 = (v) => Math.round(v * 1e6) / 1e6;
  const fmtN = (v) => String(r6(v));
  const ORD = ['', '1st', '2nd', '3rd', '4th'];
  const figs = (n) => `${n} significant figure${n === 1 ? '' : 's'}`;

  // ------------------------------------------------------------ rounding, on digits
  // q × 10^e written out in full, keeping every digit of q
  function fmtPow(q, e) {
    if (e >= 0) return q === 0 ? '0' : String(q) + '0'.repeat(e);
    const s = String(q).padStart(-e + 1, '0');
    return s.slice(0, s.length + e) + '.' + s.slice(s.length + e);
  }
  const strip = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
  const parts = (x) => { const dec = x.includes('.') ? x.length - x.indexOf('.') - 1 : 0, sig = x.replace('.', '').replace(/^0+/, ''); return { dec, sig, N: Number(sig), L: sig.length }; };
  function roundSF(x, n, mode) {
    const { dec, N, L } = parts(x), drop = L - n;
    if (drop <= 0) return x;
    const p = 10 ** drop; let q = Math.floor(N / p), e = drop - dec; const up = 2 * (N % p) >= p;
    if (mode === 'trunc' ? false : mode === 'flip' ? !up : up) q++;
    if (String(q).length > n) { q /= 10; e++; }
    return fmtPow(q, e);
  }
  function roundDP(x, d) {
    const dec = x.includes('.') ? x.length - x.indexOf('.') - 1 : 0; if (d >= dec) return x;
    const N = Number(x.replace('.', '')), p = 10 ** (dec - d); let q = Math.floor(N / p); if (2 * (N % p) >= p) q++;
    return fmtPow(q, -d);
  }
  const sigDigits = (x) => parts(x).sig.split('');
  const leadZeros = (x) => x.replace('.', '').length - parts(x).L;      // digit characters before the first significant one
  // the number with a line drawn after its first `idx` digit characters
  function barAt(x, idx) { let c = 0, out = ''; for (const ch of x) { out += ch; if (ch !== '.' && ++c === idx) out += '|'; } return out; }
  // the number with its first inside zero left out, the slip that turns 3.068 into 3.68
  function dropInnerZero(x) { let seen = false; for (let i = 0; i < x.length; i++) { if (x[i] >= '1' && x[i] <= '9') seen = true; else if (x[i] === '0' && seen) return x.slice(0, i) + x.slice(i + 1); } return x; }
  const same = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-12;
  const distinct = (ans, list, max) => { const out = []; for (const w of list) { if (out.length >= (max || 3)) break; if (w != null && w !== '' && !same(w, ans) && !out.some((o) => same(o, w)) && Number(w) > 0) out.push(String(w)); } return out; };

  // ------------------------------------------------------------ steps
  function nStep(o) {
    const a = r6(o.answer), pool = [fmtN(a)];
    for (const w of [...(o.wrongs || []), a * 10, a / 10, a + 10, a * 2, a + 1]) { if (pool.length >= 4) break; if (Number.isFinite(w) && w >= 0 && !pool.includes(fmtN(w))) pool.push(fmtN(w)); }
    return pickStep({ key: o.key, prompt: o.prompt, hint: o.hint || `${o.expr} = ${fmtN(a)}.`, why: o.why, resultText: o.resultText, expected: [fmtN(a)], pool,
      diagnose: () => (o.expr ? { correct: false, id: 'num-wrong', ctx: { answer: fmtN(a), expr: o.expr } } : { correct: false, id: 'g7-say', ctx: { msg: `Not that one. ${o.hint || ''}` } }) });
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

  // ============================================================ LI1: significant figures
  const d19 = () => String(rand(1, 9));
  const digits = (k) => Array.from({ length: k }, d19).join('');
  const hi = () => String(rand(5, 9));
  // a number and how many figures to keep, by the kind of trouble it holds
  function numberFor(kind) {
    for (;;) {
      let x, n;
      if (kind === 'whole1') { x = digits(rand(3, 5)); n = 1; }
      else if (kind === 'whole') { x = digits(rand(3, 6)); n = rand(2, 3); }
      else if (kind === 'dec') { const a = rand(1, 3), b = rand(1, 3); x = digits(a) + '.' + digits(b); n = rand(1, 3); }
      else if (kind === 'small') { const z = rand(0, 3); x = '0.' + '0'.repeat(z) + digits(z === 3 ? 3 : rand(3, 4)); n = rand(1, 3); }
      else if (kind === 'zerow') { n = rand(2, 3); const len = rand(n + 1, 5), d = digits(len).split(''); d[n - 1] = '0'; if (Math.random() < 0.4 && n < len - 1) d[n] = hi(); x = d.join(''); }           // 7036, 6053: a zero that is KEPT
      else if (kind === 'zerod') { [x, n] = pick([() => [`${d19()}.0${d19()}${d19()}`, pick([2, 3])], () => [`${d19()}.0${d19()}`, pick([1, 2])], () => [`${d19()}0.${d19()}${d19()}`, pick([2, 3])], () => [`${d19()}.${d19()}0${d19()}`, 3], () => [`0.${d19()}0${d19()}${d19()}`, pick([2, 3])]])(); }   // 3.068, 2.06, 10.47
      else { [x, n] = pick([() => [`99${hi()}`, pick([1, 2])], () => [`${d19()}99${hi()}${d19()}`, 3], () => [`${d19()}.9${hi()}`, 2], () => [`0.0${d19()}9${hi()}`, 2], () => [`${d19()}9.9${hi()}`, 3], () => [`9${hi()}${d19()}${d19()}`, 1], () => [`${d19()}9${hi()}${d19()}`, 2]])(); }           // 993, 79975, 4.96: the 9 carries
      const { L } = parts(x);
      if (L > n && !same(roundSF(x, n), x) && barOptions(x, n).length >= 2) return [x, n];
    }
  }
  // other places the line could be drawn: counting the front zeros, counting decimal places, one too many, one too few
  function barOptions(x, n) {
    const lead = leadZeros(x), intLen = x.includes('.') ? x.indexOf('.') : x.length, bar = barAt(x, lead + n);
    return [...new Set([lead ? barAt(x, n) : null, x.includes('.') ? barAt(x, intLen + n) : null, barAt(x, lead + n + 1), n > 1 ? barAt(x, lead + n - 1) : null, barAt(x, lead + n + 2), barAt(x, 1)])].filter((b) => b && b.includes('|') && b !== bar);
  }
  const SIG_START = 'At the first digit that is not zero';
  const startStep = (x) => sStep({ key: 'start', prompt: `Where do the significant figures of ${x} start?`, answer: SIG_START, wrongs: ['At the first digit after the decimal point', 'At the very first digit, even if it is a zero', 'At the last digit'],
    hint: `In ${x} that is the ${sigDigits(x)[0]}.`, why: 'Zeros at the front only show where the decimal point is. They hold the place and carry no size of their own, so they are never significant.', resultText: `first significant figure: ${sigDigits(x)[0]}` });
  // the three rounding moves of the class book, then the answer
  function roundSteps(x, n) {
    const lead = leadZeros(x), sd = sigDigits(x), intLen = x.includes('.') ? x.indexOf('.') : x.length, hasDec = x.includes('.');
    const ans = roundSF(x, n), bar = barAt(x, lead + n), next = Number(sd[n]), up = next >= 5, keptLast = sd[n - 1], cutInWhole = lead + n < intLen;
    const bars = barOptions(x, n);
    const wrongs = distinct(ans, [
      hasDec ? roundDP(x, n) : null,                                     // decimal places instead of significant figures
      cutInWhole ? strip(String(Number(sd.slice(0, n).join('')) + (up ? 1 : 0))) : null,   // the place-value zeros thrown away: 7036 → 70
      roundSF(x, n, 'flip'),                                             // rounded the wrong way
      sd.slice(0, n + 1).includes('0') ? roundSF(dropInnerZero(x), n) : null,   // a zero inside the number dropped: 3.068 → 3.7
      cutInWhole ? ans + '0' : null, cutInWhole && ans.length > 2 ? ans.slice(0, -1) : null,
      n > 1 ? roundSF(x, n - 1) : null, sd.length > n + 1 ? roundSF(x, n + 1) : null, lead ? roundDP(x, Math.max(n - 1, 1)) : null, fmtN(Number(ans) * 10), fmtN(Number(ans) / 10),
    ]);
    const steps = [
      sStep({ key: 'bar', prompt: `Count ${figs(n)} from the first digit that is not zero, and draw a line. Where does the line go in ${x}?`, answer: bar, wrongs: bars, hint: `The significant figures start at the ${sd[0]}. Keep ${n}: ${sd.slice(0, n).join(', ')}.`,
        why: lead ? `The zeros at the front are not counted. Counting starts at the ${sd[0]}.` : `Count from the ${sd[0]}. ${sd.slice(0, n).includes('0') ? 'A zero that sits between other digits IS significant and is counted.' : 'The decimal point makes no difference to the counting.'}`, resultText: bar }),
      sStep({ key: 'next', prompt: `${bar}\nThe digit just after the line is ${next}. What happens to the ${keptLast} in front of the line?`, answer: up ? 'It goes up by 1' : 'It stays the same', wrongs: [up ? 'It stays the same' : 'It goes up by 1', 'It goes down by 1'], hint: `${next} is ${up ? '5 or more' : 'less than 5'}.`,
        why: `5 or more rounds up, 4 or less leaves it alone. Only the ONE digit after the line decides, however many digits follow it.${up && keptLast === '9' ? ' Here a 9 goes up to 10, so 1 is carried to the digit on its left.' : ''}`, resultText: up ? `${next} ≥ 5: round up` : `${next} < 5: stays` }),
      sStep({ key: 'ans', prompt: `${bar}\n${cutInWhole ? 'Now write the answer. Every digit after the line, as far as the decimal point, becomes 0 so the number keeps its size.' : 'Now write the answer. The digits after the line come after the decimal point, so they are simply dropped.'} What is ${x} to ${figs(n)}?`, answer: ans, wrongs,
        hint: `${ans}.`, why: cutInWhole ? `${x} is about ${ans}, not ${strip(String(Number(sd.slice(0, n).join('')) + (up ? 1 : 0)))}. The zeros are place holders: without them the number shrinks.` : (/0$/.test(ans) && ans.includes('.') ? `The 0 on the end is kept: it is one of the ${n} significant figures and shows how accurate the number is.` : `After the decimal point there is nothing to hold in place, so no zeros are needed. The answer has exactly ${n} significant figure${n === 1 ? '' : 's'}.`), resultText: `${x} = ${ans} (${n} s.f.)` }),
    ];
    return { steps, ans, lines: [bar, `The next digit is ${next}: round ${up ? 'up' : 'down'}`, `${x} = ${ans} (to ${n} s.f.)`] };
  }
  const ROUNDS = ['whole1', 'whole', 'dec', 'small', 'zerow', 'zerod', 'nine'];
  function estRound(kind) {
    const kd = kind || pick(ROUNDS), [x, n] = numberFor(kd), R = roundSteps(x, n);
    return finish(`rd:${kd}:${x},${n}`, `Round ${x} to ${figs(n)}.`, R.ans, [startStep(x), ...R.steps], R.lines);
  }
  function estSigDigit(kind) {
    const kd = kind || pick(['small', 'dec', 'zerod', 'whole']), [x] = numberFor(kd), sd = sigDigits(x), k = rand(2, Math.min(3, sd.length)), all = x.replace('.', '').split('');
    const wrongs = [all[k - 1], sd[k], sd[k - 2], all[all.length - 1], ...'123456789'.split('')].filter((d) => d !== undefined && d !== sd[k - 1]);
    return finish(`sd:${x},${k}`, `What is the ${ORD[k]} significant figure of ${x}?`, sd[k - 1], [startStep(x),
      nStep({ key: 'ans', prompt: `Start at the ${sd[0]} and count along. Which digit is the ${ORD[k]} significant figure of ${x}?`, answer: Number(sd[k - 1]), wrongs: wrongs.map(Number), hint: `The significant figures, in order, are ${sd.join(', ')}.`,
        why: leadZeros(x) ? `The zeros at the front are skipped. Any zero AFTER the first significant figure does count.` : `Every digit from the first one onwards counts, zeros included.`, resultText: `${ORD[k]} significant figure: ${sd[k - 1]}` }),
    ], [`Significant figures of ${x}: ${sd.join(', ')}`, `The ${ORD[k]} is ${sd[k - 1]}`]);
  }
  const CONTEXTS = [
    ['whole', (x) => `A football stadium holds ${x} people.`], ['whole', (x) => `A mountain is ${x} metres high.`], ['whole', (x) => `A new car costs £${x}.`], ['zerow', (x) => `A river is ${x} km long.`],
    ['dec', (x) => `A blue whale calf has a mass of ${x} tonnes.`], ['zerod', (x) => `A runner finishes a race in ${x} seconds.`], ['small', (x) => `A grain of sand is ${x} m wide.`], ['small', (x) => `A raindrop has a mass of ${x} kg.`],
  ];
  function estContext(kind) {
    const [kd, say] = pick(CONTEXTS.filter(([k]) => !kind || (kind === 'small' ? k === 'small' : k !== 'small'))), [x, n] = numberFor(kd), R = roundSteps(x, n);
    return finish(`cx:${x},${n}`, `${say(x)} Round this number to ${figs(n)}.`, R.ans, [startStep(x), ...R.steps], R.lines);
  }

  // ============================================================ LI2: estimating a calculation
  // a "messy" number that rounds to R at 1 significant figure
  function near(R, dir, fixed) {
    for (let t = 0; t < 2000; t++) {
      const places = fixed != null ? fixed : R >= 100 ? 0 : R >= 10 ? pick([0, 1]) : R >= 1 ? pick([1, 2]) : pick([2, 3]);
      const s = strip(fmtPow(Math.round(R * (0.76 + 0.72 * Math.random()) * 10 ** places), -places).replace(/\.$/, ''));
      if (parts(s).L < 2 || !same(roundSF(s, 1), fmtN(R)) || same(s, R)) continue;
      if (dir === 'up' && !(Number(s) < R)) continue;       // the number went UP when it was rounded
      if (dir === 'down' && !(Number(s) > R)) continue;
      return s;
    }
    throw new Error(`no number near ${R}`);
  }
  const one = (ks) => r6(rand(1, 9) * 10 ** pick(ks));
  const roundOne = (x, R, key) => sStep({ key, prompt: `Round ${x} to 1 significant figure.`, answer: fmtN(R), wrongs: distinct(fmtN(R), [roundSF(x, 2), roundSF(x, 1, 'flip'), x.includes('.') ? roundDP(x, 0) : null, fmtN(R * 10), fmtN(R / 10)]),
    hint: `The first significant figure is ${sigDigits(x)[0]} and the next digit is ${sigDigits(x)[1]}.`, why: `One significant figure keeps the size of the number and makes it easy to work with. That is all an estimate needs.`, resultText: `${x} ≈ ${fmtN(R)}` });
  const exact = (s) => Math.round(s);
  const CALCS = ['add', 'sub', 'mul', 'muldec', 'div', 'frac', 'frac2'];
  function estCalc(kind) {
    const kd = kind || pick(CALCS), ASK = (e) => `Estimate the value of ${e} by rounding each number to 1 significant figure.`;
    const WHY = 'An estimate is a rough answer you can find in your head. Round FIRST, then calculate. Working it out exactly and rounding afterwards is not estimating.';
    if (kd === 'frac' || kd === 'frac2') {
      let Ra, Rb, Rc, top, ans;
      for (;;) {
        if (kd === 'frac') { Ra = one([1, 2]); Rb = one([0]); top = Ra * Rb; } else { Ra = one([0, 1]); Rb = one([0, 1]); top = Ra + Rb; }
        Rc = one(kd === 'frac' ? [0, 1] : [0]); ans = top / Rc;
        if (Rc > 1 && Rb > 1 && Ra !== Rb && Number.isInteger(ans) && ans >= 2 && ans <= 400 && (ans <= 20 || ans % 10 === 0) && (kd === 'frac' || Rc < top)) break;
      }
      const a = near(Ra), b = near(Rb), c = near(Rc), op = kd === 'frac' ? '×' : '+', e = `(${a} ${op} ${b}) ÷ ${c}`, real = (kd === 'frac' ? Number(a) * Number(b) : Number(a) + Number(b)) / Number(c);
      return finish(`ca:${kd}:${a},${b},${c}`, ASK(e), fmtN(ans), [roundOne(a, Ra, 'ra'), roundOne(b, Rb, 'rb'), roundOne(c, Rc, 'rc'),
        nStep({ key: 'top', prompt: `(${fmtN(Ra)} ${op} ${fmtN(Rb)}) ÷ ${fmtN(Rc)}\nDo the bracket first:   ${fmtN(Ra)} ${op} ${fmtN(Rb)} = ?`, answer: top, wrongs: [kd === 'frac' ? Ra + Rb : Ra * Rb, top * 10, top / 10], expr: `${fmtN(Ra)} ${op} ${fmtN(Rb)}`, why: `The bracket is the top of the fraction. It is worked out before the division.`, resultText: `${fmtN(top)} ÷ ${fmtN(Rc)}` }),
        nStep({ key: 'ans', prompt: `${fmtN(top)} ÷ ${fmtN(Rc)} = ?`, answer: ans, wrongs: [exact(real), top, top * Rc, ans * 10], expr: `${fmtN(top)} ÷ ${fmtN(Rc)}`, why: `${WHY} The exact answer is about ${r6(Math.round(real * 100) / 100)}, so ${fmtN(ans)} is a sensible estimate.`, resultText: `≈ ${fmtN(ans)}` }),
      ], [`${e}`, `≈ (${fmtN(Ra)} ${op} ${fmtN(Rb)}) ÷ ${fmtN(Rc)}`, `= ${fmtN(top)} ÷ ${fmtN(Rc)}`, `= ${fmtN(ans)}`]);
    }
    let Ra, Rb, ans, op;
    for (;;) {
      if (kd === 'add') { Ra = one([1, 2, 3]); Rb = one([1, 2, 3]); ans = Ra + Rb; op = '+'; }
      else if (kd === 'sub') { Ra = one([2, 3]); Rb = one([1, 2]); ans = Ra - Rb; op = '−'; }
      else if (kd === 'mul') { Ra = one([1]); Rb = one([1]); ans = Ra * Rb; op = '×'; }
      else if (kd === 'muldec') { Ra = one([1, 2]); Rb = one([0, 0, -1]); ans = r6(Ra * Rb); op = '×'; }
      else { Rb = one([0, 1]); ans = pick([2, 3, 4, 5, 6, 8, 10, 20, 30, 40, 50]); Ra = Rb * ans; op = '÷'; if (String(Ra).replace(/0+$/, '').length !== 1) continue; }
      if (Ra !== Rb && Rb !== 1 && Ra !== 1 && ans > 0 && Number.isInteger(ans)) break;
    }
    const a = near(Ra), b = near(Rb), e = `${a} ${op} ${b}`, real = op === '+' ? Number(a) + Number(b) : op === '−' ? Number(a) - Number(b) : op === '×' ? Number(a) * Number(b) : Number(a) / Number(b);
    const other = op === '×' ? Ra + Rb : op === '+' ? Ra * Rb : op === '÷' ? Ra - Rb : Ra + Rb;
    return finish(`ca:${kd}:${a},${b}`, ASK(e), fmtN(ans), [roundOne(a, Ra, 'ra'), roundOne(b, Rb, 'rb'),
      nStep({ key: 'ans', prompt: `Now use the rounded numbers:   ${fmtN(Ra)} ${op} ${fmtN(Rb)} = ?`, answer: ans, wrongs: [exact(real), other, ans * 10, ans / 10], expr: `${fmtN(Ra)} ${op} ${fmtN(Rb)}`, why: `${WHY} The exact answer is about ${r6(Math.round(real * 100) / 100)}, so ${fmtN(ans)} is a sensible estimate.`, resultText: `≈ ${fmtN(ans)}` }),
    ], [e, `≈ ${fmtN(Ra)} ${op} ${fmtN(Rb)}`, `= ${fmtN(ans)}`]);
  }

  // over or under? Both numbers move the same way (or, for ÷, in opposite ways), so it can be told without a calculator.
  const OVERS = ['add', 'mul', 'div'];
  function estOver(kind) {
    const kd = kind || pick(OVERS), over = Math.random() < 0.5, N = pick(NAMES), upDown = (d) => (d === 'up' ? 'Up' : 'Down');
    let Ra, Rb, est, op;
    for (;;) {
      if (kd === 'add') { Ra = one([1, 2]); Rb = one([1, 2]); est = Ra + Rb; op = '+'; }
      else if (kd === 'mul') { Ra = one([1]); Rb = one([0, 1]); est = Ra * Rb; op = '×'; }
      else { Rb = one([0, 1]); est = pick([2, 3, 4, 5, 6, 8, 10, 20, 30]); Ra = Rb * est; op = '÷'; if (String(Ra).replace(/0+$/, '').length !== 1) continue; }
      if (Ra > 1 && Rb > 1 && Ra !== Rb) break;
    }
    const da = over ? 'up' : 'down', db = kd === 'div' ? (over ? 'down' : 'up') : da, a = near(Ra, da), b = near(Rb, db);
    const A = kd === 'div'
      ? { over: `An overestimate: ${a} went up and ${b} went down, so more is divided by less`, under: `An underestimate: ${a} went down and ${b} went up, so less is divided by more` }
      : { over: 'An overestimate: both numbers were rounded up', under: 'An underestimate: both numbers were rounded down' };
    const X = kd === 'div'
      ? [over ? `An underestimate: ${a} went up and ${b} went down, so more is divided by less` : `An overestimate: ${a} went down and ${b} went up, so less is divided by more`, 'Exactly right: rounding does not change the answer', 'It is impossible to tell without a calculator']
      : [over ? 'An underestimate: both numbers were rounded up' : 'An overestimate: both numbers were rounded down', over ? A.under : A.over, 'Exactly right: rounding does not change the answer'];
    const ans = over ? A.over : A.under;
    const dirStep = (x, R, d, key) => sStep({ key, prompt: `${x} was rounded to ${fmtN(R)}. Did the number go up or down?`, answer: upDown(d), wrongs: [upDown(d === 'up' ? 'down' : 'up'), 'It did not change'], hint: `${fmtN(R)} is ${d === 'up' ? 'bigger' : 'smaller'} than ${x}.`, why: `Compare the rounded number with the real one. That is all this step needs.`, resultText: `${x} → ${fmtN(R)}: ${d}` });
    return finish(`ov:${kd}:${a},${b}`, `${N} estimates ${a} ${op} ${b} as ${fmtN(Ra)} ${op} ${fmtN(Rb)} = ${fmtN(est)}. Is the estimate bigger or smaller than the exact answer? Choose the answer with the right reason.`, ans, [dirStep(a, Ra, da, 'da'), dirStep(b, Rb, db, 'db'),
      sStep({ key: 'ans', prompt: kd === 'div' ? `The number being shared went ${da} and the number it is divided by went ${db}. What does that do to the answer?` : `Both numbers went ${da}. What does that do to the answer of a ${op === '+' ? 'sum' : 'product'}?`, answer: ans, wrongs: X,
        hint: kd === 'div' ? 'Dividing by a smaller number gives a bigger answer.' : `Bigger numbers in, bigger answer out.`, why: kd === 'div' ? `Sharing more between fewer gives each a bigger share, and sharing less between more gives a smaller one. When the two numbers move in opposite ways the direction is certain.` : `If both numbers are made bigger the ${op === '+' ? 'total' : 'product'} must be bigger, and if both are made smaller it must be smaller. If one went up and the other down, you could not tell.`, resultText: over ? 'overestimate' : 'underestimate' }),
    ], [`${a} → ${fmtN(Ra)} (${da})`, `${b} → ${fmtN(Rb)} (${db})`, over ? 'The estimate is too big: an overestimate' : 'The estimate is too small: an underestimate']);
  }

  const CHECKS = ['tf', 'abc', 'wrong', 'point'];
  function estCheck(kind) {
    const kd = kind || pick(CHECKS);
    if (kd === 'tf') {
      const op = pick(['×', '×', '+', '÷']); let Ra, Rb, est;
      for (;;) {
        if (op === '×') { Ra = one([0, 1]); Rb = one([0, 1]); est = Ra * Rb; } else if (op === '+') { Ra = one([1, 2]); Rb = one([1, 2]); est = Ra + Rb; } else { Rb = one([0, 1]); est = pick([2, 3, 4, 5, 6, 8, 20, 30]); Ra = Rb * est; if (String(Ra).replace(/0+$/, '').length !== 1) continue; }
        if (Ra > 1 && Rb > 1 && Ra !== Rb) break;
      }
      const a = near(Ra), b = near(Rb), isTrue = Math.random() < 0.5, lie = pick((op === '+' ? [est * 10, Ra * Rb] : [est * 10, op === '×' ? Ra + Rb : est * 100]).filter((c) => c / est >= 3 || est / c >= 3)), claim = isTrue ? est : lie, work = `${fmtN(Ra)} ${op} ${fmtN(Rb)}`;
      const ans = isTrue ? `True: ${work} = ${fmtN(est)}` : `False: ${work} = ${fmtN(est)}, not ${fmtN(claim)}`;
      const wrongs = isTrue ? [`False: ${work} = ${fmtN(lie)}, not ${fmtN(est)}`, `False: ${work} = ${fmtN(est + (op === '÷' ? 1 : 10))}, not ${fmtN(est)}`, 'False: an estimate is never a whole number']
        : [`True: ${work} = ${fmtN(claim)}`, `True: ${fmtN(claim)} is close enough to ${fmtN(est)}`, `False: ${work} = ${fmtN(est + (op === '÷' ? 1 : 10))}, not ${fmtN(claim)}`];
      return finish(`ck:tf:${a},${b},${fmtN(claim)}`, `True or false?   ${a} ${op} ${b} ≈ ${fmtN(claim)}   Round each number to 1 significant figure to decide.`, ans, [roundOne(a, Ra, 'ra'), roundOne(b, Rb, 'rb'),
        nStep({ key: 'est', prompt: `${work} = ?`, answer: est, wrongs: [lie, op === '×' ? Ra + Rb : Ra * Rb, est / 10], expr: work, why: `This is the estimate. The statement is true only if it says the same.`, resultText: `≈ ${fmtN(est)}` }),
        sStep({ key: 'ans', prompt: `The estimate is ${fmtN(est)}. The statement says ${fmtN(claim)}. True or false?`, answer: ans, wrongs, hint: isTrue ? 'They match.' : `${fmtN(claim)} is ${claim > est ? 'far bigger' : 'far smaller'} than ${fmtN(est)}.`, why: isTrue ? `Rounding each number to 1 significant figure gives ${fmtN(est)}, which is what the statement says.` : `${fmtN(claim)} is not even the right size. A slip with the place value, or the wrong operation, gives answers like that.`, resultText: isTrue ? 'True' : 'False' }),
      ], [`${a} ≈ ${fmtN(Ra)}, ${b} ≈ ${fmtN(Rb)}`, `${work} = ${fmtN(est)}`, isTrue ? 'True' : `False: it is not ${fmtN(claim)}`]);
    }
    if (kd === 'abc') {
      let A, B, ea, eb, a, b, c, Ra, Rb, est;
      for (;;) {
        A = rand(12, 98); B = rand(12, 98); ea = pick([0, -1]); eb = pick([0, -1]);
        if (A % 10 === 0 || B % 10 === 0 || (ea === 0 && eb === 0 && Math.random() < 0.7)) continue;
        a = fmtPow(A, ea); b = fmtPow(B, eb); c = [-1, 0, 1].map((k) => strip(fmtPow(A * B, ea + eb + k))); Ra = Number(roundSF(a, 1)); Rb = Number(roundSF(b, 1)); est = r6(Ra * Rb);
        // the estimate must point at the right one beyond argument
        if (est / Number(c[1]) > 0.6 && est / Number(c[1]) < 1.6 && Math.abs(est - Number(c[1])) * 2 < Math.abs(est - Number(c[0])) && Math.abs(est - Number(c[1])) * 2 < Math.abs(est - Number(c[2]))) break;
      }
      const right = c[1];
      return finish(`ck:abc:${a},${b}`, `The exact answer to ${a} × ${b} is one of these numbers:   ${c.join(',   ')}   Use an estimate to decide which one.`, right, [roundOne(a, Ra, 'ra'), roundOne(b, Rb, 'rb'),
        nStep({ key: 'est', prompt: `${fmtN(Ra)} × ${fmtN(Rb)} = ?`, answer: est, wrongs: [Ra + Rb, est * 10, est / 10], expr: `${fmtN(Ra)} × ${fmtN(Rb)}`, why: `The estimate will not be the exact answer, but it will be the right SIZE.`, resultText: `≈ ${fmtN(est)}` }),
        sStep({ key: 'ans', prompt: `The estimate is ${fmtN(est)}. Which of ${c.join(', ')} is closest to it?`, answer: right, wrongs: [c[0], c[2], fmtN(est)], hint: `${right} is the only one of a similar size to ${fmtN(est)}.`, why: `All three have the same digits. Only the decimal point moves, and the estimate tells you where it belongs.`, resultText: `${a} × ${b} = ${right}` }),
      ], [`${a} × ${b} ≈ ${fmtN(Ra)} × ${fmtN(Rb)} = ${fmtN(est)}`, `The closest is ${right}`]);
    }
    if (kd === 'point') {
      // the textbook's "the decimal point is missing": the digits are given, the size is not
      let A, B, ea, eb, a, b, c, Ra, Rb, est;
      for (;;) {
        A = rand(12, 98); B = rand(12, 98); ea = pick([0, -1]); eb = pick([0, -1]);
        if (A % 10 === 0 || B % 10 === 0 || (A * B) % 10 === 0 || ea + eb === 0) continue;
        a = fmtPow(A, ea); b = fmtPow(B, eb); c = [-1, 0, 1].map((k) => strip(fmtPow(A * B, ea + eb + k))); Ra = Number(roundSF(a, 1)); Rb = Number(roundSF(b, 1)); est = r6(Ra * Rb);
        if (est / Number(c[1]) > 0.6 && est / Number(c[1]) < 1.6 && Math.abs(est - Number(c[1])) * 2 < Math.abs(est - Number(c[0])) && Math.abs(est - Number(c[1])) * 2 < Math.abs(est - Number(c[2]))) break;
      }
      const right = c[1], digits = String(A * B);
      return finish(`ck:point:${a},${b}`, `${a} × ${b} = ${digits}, but the decimal point has been left out of the answer. Use an estimate to write the answer with the decimal point in the right place.`, right, [roundOne(a, Ra, 'ra'), roundOne(b, Rb, 'rb'),
        nStep({ key: 'est', prompt: `${fmtN(Ra)} × ${fmtN(Rb)} = ?`, answer: est, wrongs: [Ra + Rb, est * 10, est / 10], expr: `${fmtN(Ra)} × ${fmtN(Rb)}`, why: `The estimate gives the SIZE of the answer. The digits ${digits} are already known.`, resultText: `≈ ${fmtN(est)}` }),
        sStep({ key: 'ans', prompt: `The answer has the digits ${digits} and is about ${fmtN(est)}. Where does the decimal point go?`, answer: right, wrongs: [c[0], c[2], digits].filter((w) => w !== right), hint: `${right} is the only one of a similar size to ${fmtN(est)}.`, why: `Moving the point one place makes the number ten times bigger or smaller, so only one position can be near ${fmtN(est)}.`, resultText: `${a} × ${b} = ${right}` }),
      ], [`${a} × ${b} ≈ ${fmtN(Ra)} × ${fmtN(Rb)} = ${fmtN(est)}`, `Digits ${digits}, size about ${fmtN(est)}`, `${right}`]);
    }
    let A, B, Ra, Rb, est; do { A = rand(12, 98); B = rand(12, 98); Ra = Number(roundSF(String(A), 1)); Rb = Number(roundSF(String(B), 1)); est = Ra * Rb; } while (A % 10 === 0 || B % 10 === 0 || est / (A * B) < 0.75 || est / (A * B) > 1.35);
    const N = pick(NAMES), good = Math.random() < 0.5, shown = good ? A * B : pick([A * B * 10, A + B, A * B * 100]), work = `${Ra} × ${Rb} = ${est}`;
    const ans = good ? `It could be right: the estimate ${work} is close to ${shown}` : `It must be wrong: the estimate ${work} is nowhere near ${shown}`;
    return finish(`ck:wrong:${A},${B},${shown}`, `${N} works out ${A} × ${B} on a calculator and the display shows ${shown}. Use an estimate to decide whether this could be right.`, ans, [roundOne(String(A), Ra, 'ra'), roundOne(String(B), Rb, 'rb'),
      nStep({ key: 'est', prompt: `${Ra} × ${Rb} = ?`, answer: est, wrongs: [Ra + Rb, est * 10, est / 10], expr: `${Ra} × ${Rb}`, why: `The exact answer has to be roughly this size.`, resultText: `≈ ${est}` }),
      sStep({ key: 'ans', prompt: `The estimate is ${est}. The calculator shows ${shown}. What do you decide?`, answer: ans, wrongs: [good ? `It must be wrong: the estimate ${work} is nowhere near ${shown}` : `It could be right: the estimate ${work} is close to ${shown}`, 'It could be right: a calculator does not make mistakes', 'It must be wrong: an estimate never matches the exact answer'],
        hint: good ? `${shown} and ${est} are the same size.` : `${shown} is ${shown > est ? 'far too big' : 'far too small'}.`, why: good ? `An estimate cannot prove the answer is right, but it shows the size is sensible.` : (shown === A + B ? `${shown} is what you get by ADDING. The wrong key was pressed.` : `The digits are right but the size is not. A key was pressed twice, or a zero slipped in.`), resultText: good ? 'sensible' : 'wrong' }),
    ], [`${A} × ${B} ≈ ${work}`, good ? `${shown} is about that size, so it could be right` : `${shown} is nowhere near ${est}, so it is wrong`]);
  }

  // ============================================================ LI3: worded problems
  const money = (pence) => (pence / 100).toFixed(2);
  const nearMoney = (R) => { for (;;) { const p = Math.round(R * 100 * (0.76 + 0.72 * Math.random())), s = money(p); if (p % 100 !== 0 && same(roundSF(s, 1), R)) return s; } };
  const WORDS = ['pens', 'bags', 'wage', 'share', 'runners', 'three'];
  function estWord(kind) {
    const kd = kind || pick(WORDS), N = pick(NAMES), TIMES = 'Round each number to 1 significant figure first, then multiply.';
    const mulStep = (Ra, Rb, unit, why) => nStep({ key: 'ans', prompt: `${fmtN(Ra)} × ${fmtN(Rb)} = ?`, answer: Ra * Rb, wrongs: [Ra + Rb, Ra * Rb * 10, Ra * Rb / 10], expr: `${fmtN(Ra)} × ${fmtN(Rb)}`, why, resultText: `≈ ${unit === '£' ? '£' + fmtN(Ra * Rb) : fmtN(Ra * Rb) + ' ' + unit}` });
    if (kd === 'pens') {
      const Rn = pick([20, 30, 40, 50]), Rp = pick([20, 30, 40, 50, 60, 70, 80]), n = near(Rn, null, 0), p = near(Rp, null, 0), [thing] = pick([['pens'], ['pencils'], ['stickers'], ['badges']]), pence = Rn * Rp;
      return finish(`wd:pens:${n},${p}`, `${N} buys ${n} ${thing} at ${p}p each. Estimate the total cost. Give your answer in pounds.`, fmtN(pence / 100), [roundOne(n, Rn, 'ra'), roundOne(p, Rp, 'rb'),
        nStep({ key: 'pence', prompt: `${Rn} ${thing} at ${Rp}p each. ${Rn} × ${Rp} = ? (in pence)`, answer: pence, wrongs: [Rn + Rp, pence * 10, pence / 10], expr: `${Rn} × ${Rp}`, why: TIMES, resultText: `≈ ${pence}p` }),
        nStep({ key: 'ans', prompt: `There are 100 pence in a pound. What is ${pence}p in pounds?`, answer: pence / 100, wrongs: [pence, pence / 10, pence / 1000], expr: `${pence} ÷ 100`, why: `The question asks for pounds. Leaving ${pence} as the answer would say the ${thing} cost £${pence}.`, resultText: `≈ £${fmtN(pence / 100)}` }),
      ], [`${n} ≈ ${Rn} and ${p}p ≈ ${Rp}p`, `${Rn} × ${Rp}p = ${pence}p`, `= £${fmtN(pence / 100)}`]);
    }
    if (kd === 'share') {
      let Rn, q, RT; do { Rn = pick([20, 30, 40, 50]); q = pick([10, 20, 30, 40]); RT = Rn * q; } while (String(RT).replace(/0+$/, '').length !== 1);
      const T0 = near(RT, null, 0), n = near(Rn, null, 0), [who] = pick([['children'], ['pupils'], ['players'], ['families']]);
      return finish(`wd:share:${T0},${n}`, `£${T0} is shared equally between ${n} ${who}. Estimate how much each one gets, in pounds.`, fmtN(q), [roundOne(T0, RT, 'ra'), roundOne(n, Rn, 'rb'),
        nStep({ key: 'ans', prompt: `Sharing means dividing:   ${RT} ÷ ${Rn} = ?`, answer: q, wrongs: [RT * Rn, RT - Rn, q * 10, Math.round(Number(T0) / Number(n))], expr: `${RT} ÷ ${Rn}`, why: `${RT} ÷ ${Rn} is the same as ${RT / 10} ÷ ${Rn / 10}. Each gets about £${q}.`, resultText: `≈ £${q}` }),
      ], [`£${T0} ≈ £${RT} and ${n} ≈ ${Rn}`, `${RT} ÷ ${Rn} = ${q}`, `About £${q} each`]);
    }
    if (kd === 'three') {
      const Ra = pick([20, 30, 40, 50]), Rb = pick([40, 50, 60]), Rc = pick([20, 30, 40, 50]), a = near(Ra, null, 0), b = near(Rb, null, 0), c = near(Rc, null, 0), ab = Ra * Rb;
      return finish(`wd:three:${a},${b},${c}`, `A machine fills ${a} boxes an hour. It runs for ${b} hours a week, for ${c} weeks. Estimate the total number of boxes it fills.`, fmtN(ab * Rc), [roundOne(a, Ra, 'ra'), roundOne(b, Rb, 'rb'), roundOne(c, Rc, 'rc'),
        nStep({ key: 'week', prompt: `Boxes in one week:   ${Ra} × ${Rb} = ?`, answer: ab, wrongs: [Ra + Rb, ab * 10, ab / 10], expr: `${Ra} × ${Rb}`, why: `${Ra} boxes every hour, for ${Rb} hours.`, resultText: `≈ ${ab} a week` }),
        nStep({ key: 'ans', prompt: `Boxes in ${Rc} weeks:   ${ab} × ${Rc} = ?`, answer: ab * Rc, wrongs: [ab + Rc, ab * Rc * 10, ab * Rc / 10], expr: `${ab} × ${Rc}`, why: `Count the zeros with care: ${ab} × ${Rc} = ${ab / 100} × ${Rc / 10} with three zeros on the end.`, resultText: `≈ ${ab * Rc} boxes` }),
      ], [`${a} ≈ ${Ra}, ${b} ≈ ${Rb}, ${c} ≈ ${Rc}`, `${Ra} × ${Rb} = ${ab}`, `${ab} × ${Rc} = ${ab * Rc}`]);
    }
    let Ra, Rb, a, b, given, unit = '£';
    if (kd === 'bags') { Ra = pick([20, 30, 40, 50]); Rb = rand(2, 9); a = near(Ra, null, 0); b = nearMoney(Rb); given = `${a} party bags cost £${b} each. Estimate the total cost, in pounds.`; }
    else if (kd === 'wage') { Ra = pick([20, 30, 40]); Rb = rand(6, 9); a = near(Ra, null, 0); b = nearMoney(Rb); given = `${N} works for ${a} hours and is paid £${b} an hour. Estimate ${N}'s pay, in pounds.`; }
    else { Ra = rand(2, 9) * 1000; Rb = pick([5, 6, 7, 8, 9, 10, 20]); a = near(Ra); b = nearMoney(Rb); given = `${a} runners each pay £${b} to enter a race. Estimate the total amount paid, in pounds.`; }
    return finish(`wd:${kd}:${a},${b}`, given, fmtN(Ra * Rb), [roundOne(a, Ra, 'ra'), roundOne(b, Rb, 'rb'), mulStep(Ra, Rb, unit, `${TIMES} The exact answer is about £${Math.round(Number(a) * Number(b))}.`)],
      [`${a} ≈ ${Ra} and £${b} ≈ £${Rb}`, `${Ra} × ${Rb} = ${Ra * Rb}`, `About £${Ra * Rb}`]);
  }

  // ============================================================ the ten guided problems
  const PROBLEMS = [() => estContext('big'), () => estContext('small'), () => estCalc('frac'), () => estCalc('frac2'), () => estOver('div'),
    () => estCheck(pick(['abc', 'point'])), () => estCheck('wrong'), () => estWord('wage'), () => estWord('share'), () => estWord('three')];
  let pi = 0;
  const estProblems = () => PROBLEMS[pi++ % PROBLEMS.length]();

  // ============================================================ the exam: 20 + 2
  const EXAM_MAIN = (k) => [
    () => estSigDigit(), () => estRound('whole1'), () => estRound('whole'), () => estRound('zerow'), () => estRound('dec'),
    () => estRound('dec'), () => estRound('small'), () => estRound(k % 2 ? 'zerod' : 'small'), () => estRound('nine'), () => estContext(k % 2 ? 'small' : 'big'),
    () => estCalc(k % 2 ? 'add' : 'sub'), () => estCalc('mul'), () => estCalc('muldec'), () => estCalc('div'), () => estCalc('frac'),
    () => estCalc('frac2'), () => estOver(['add', 'mul', 'div'][k % 3]), () => estCheck('tf'), () => estCheck(k % 2 ? 'abc' : 'point'), () => estCheck('wrong')];
  const BONUS_A = ['pens', 'wage', 'share', 'runners', 'bags', 'three'];
  const BONUS_B = ['three', 'share', 'runners', 'bags', 'wage', 'pens'];
  function estExamPaper(k) {
    const i = ((k - 1) % 6 + 6) % 6;
    return T().examPaper({ typed: true, main: EXAM_MAIN(i + 1), bonus: [() => estWord(BONUS_A[i]), () => estWord(BONUS_B[i])] });
  }

  const api = { estRound, estSigDigit, estContext, estCalc, estOver, estCheck, estWord, estProblems, estExamPaper,
    _estKinds: { ROUNDS, CALCS, OVERS, CHECKS, WORDS }, _estProblems: PROBLEMS, _estRoundSF: roundSF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WAC = Object.assign(root.WAC || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
