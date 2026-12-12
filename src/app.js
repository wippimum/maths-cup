/* app.js — World Maths Cup: menu, game loop, card/chip input, stats, celebrations. */
(function () {
  const WAC = window.WAC;
  const { SUBJECTS, subjectById, levelOf, buildMatchFor, explain, mathHTML } = WAC;
  const $ = (id) => document.getElementById(id);
  const MATCH_LEN = 10;                          // an ordinary match; an exam says its own length
  const matchLen = () => (game && game.match ? game.match.length : MATCH_LEN);

  const SUBJ_SHORT = { numeracy: 'Numeracy', integers: 'Integers', bidmas: 'Order of operations', hcf: 'HCF', lcm: 'LCM', primes: 'Primes', fractions: 'Fractions', algebra1: 'Intro to algebra', coords: 'Symmetry & co-ordinates', rounding: 'Degrees of accuracy', decimals: 'Decimals', algebra: 'Linear equations', angles: 'Angles', fdp: 'Fractions, decimals & %', area: 'Mensuration 2D', measures: 'Units & measures', stats: 'Statistical measures', graphs: 'Graphs & data', percent: 'Percentages', geometry: 'Geometric properties', volume: '3D shape & volume', ratio: 'Ratio (extra)', solve: 'Problem solving', y7frac: 'Fractions & mixed numbers', y7alg: 'Algebra', y7seq: 'Sequences', y7eq: 'Equations', y7num: 'Number', y7est: 'Estimation', y7comp: 'Computing · Test 1', y7ang: 'Angles & parallel lines', y7shape: 'Quadrilaterals', y7mix: 'Mixed papers' };
  // School (Toddle) topic numbers, straight from the unit-plan folder names. A few topics
  // are split across more than one tile so no single tile ends up with a dozen levels:
  // T2 is Integers + Order of operations, T3 is HCF + LCM + Primes, T12 is Mensuration +
  // Units. Ratio and Problem solving are not Toddle Year-6 topics, so they carry no number.
  // The school's topic number now lives on the subject itself (see SUBJECTS in
  // problems.js), so the tiles can be listed in course order T1 → T17 and the
  // number can never drift away from the tile it labels.
  const TASK_WORD = { algebra1: 'ALGEBRA', measures: 'CONVERT', algebra: 'SOLVE', hcf: 'FIND THE HCF', lcm: 'FIND THE LCM', primes: 'PRIMES', ratio: 'RATIO', decimals: 'WORK OUT', percent: 'WORK OUT', solve: 'PROBLEM', fractions: 'FRACTIONS', integers: 'WORK OUT', bidmas: 'WORK IT OUT IN ORDER', rounding: 'ROUND', stats: 'STATISTICS', fdp: 'CONVERT', numeracy: 'WORK OUT', angles: 'FIND THE ANGLE', area: 'WORK OUT', volume: 'VOLUME', coords: 'COORDINATES', geometry: 'SHAPE FACTS', graphs: 'READ THE CHART', y7comp: 'COMPUTING', y7alg: 'ALGEBRA', y7seq: 'SEQUENCES', y7eq: 'SOLVE', y7num: 'WORK OUT', y7est: 'ESTIMATE', y7ang: 'FIND THE ANGLE', y7shape: 'SHAPE FACTS', y7mix: 'WORK OUT' };

  // ---------------- persistent save ----------------
  const KEY = 'wac-save-v1';
  const defaults = {
    streak: 0, lastPlayedDate: null, goalsScored: 0, muted: false, longWay: false,
    team: { name: '', c1: '#f4c430', c2: '#1f9d55' },
    mistakeTotals: {}, year: null, subject: 'algebra', level: 'group', progress: {},
    // One record per finished match (see history.js), plus where the weekly summary
    // gets emailed. The address is typed in on the device and never leaves it —
    // it must not be committed, because this repo is public.
    history: [], parentEmail: '',
  };
  let save = load();
  function load() {
    let s;
    try { s = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { s = Object.assign({}, defaults); }
    if (!s.progress) s.progress = {};
    if (!Array.isArray(s.history)) s.history = [];
    // Computing mastery (build 47). Older saves have none; a damaged one is repaired,
    // never wiped — masteryMigrate keeps every record it can read.
    s.mastery = WAC.masteryMigrate ? WAC.masteryMigrate(s.mastery) : (s.mastery || {});
    // migrate the old algebra-only save (had .round / .consecutiveWins)
    if (s.round && !s.progress.algebra) { s.subject = 'algebra'; s.level = s.round; s.progress.algebra = { levelId: s.round, consec: s.consecutiveWins || 0 }; }
    // Ratio lost its own tile and moved under Fractions. Without this, anyone who
    // was last playing ratio would open the app on Numeracy times tables, because
    // an unknown subject id silently falls back to the first tile.
    if (s.subject === 'ratio') {
      s.subject = 'fractions';
      if (s.progress.ratio && !s.progress.fractions) s.progress.fractions = s.progress.ratio;
      delete s.progress.ratio;
    }
    return s;
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  function prog() {
    if (!save.progress[save.subject]) save.progress[save.subject] = { levelId: save.level, consec: 0 };
    return save.progress[save.subject];
  }

  function todayStr() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function isYesterday(prev) {
    if (!prev) return false;
    const d = new Date(); d.setDate(d.getDate() - 1);
    return prev === `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  let game = null;
  let pendingSubject = null, pendingLevel = null;

  // ---------------- theme ----------------
  function applyTeam() {
    document.documentElement.style.setProperty('--team1', save.team.c1);
    document.documentElement.style.setProperty('--team2', save.team.c2);
    $('teamName').value = save.team.name; $('teamC1').value = save.team.c1; $('teamC2').value = save.team.c2;
  }

  // ---------------- sounds ----------------
  let actx = null;
  function tone(freq, start, dur, type = 'sine', vol = 0.18) {
    if (save.muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = freq; o.connect(g); g.connect(actx.destination);
      const t = actx.currentTime + start;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  const sfx = {
    cheer() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.18, 'triangle')); },
    whistle() { tone(1650, 0, 0.14, 'square', 0.12); tone(1500, 0.14, 0.12, 'square', 0.12); },
    goal() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, 'sawtooth', 0.16)); },
    fulltime() { tone(1600, 0, 0.5, 'square', 0.14); },
  };

  // ---------------- mascot ----------------
  let mascotTimer = null;
  function mascot(face, say, cheer) {
    const m = $('mascot'); m.firstChild.textContent = face; $('mascotSay').textContent = say;
    if (cheer) { m.classList.remove('cheer'); void m.offsetWidth; m.classList.add('cheer'); }
    clearTimeout(mascotTimer);
    mascotTimer = setTimeout(() => { m.firstChild.textContent = '⚽'; $('mascotSay').textContent = 'Keep going!'; }, 4000);
  }

  // ---------------- menu tree ----------------
  // ---------------- year groups ----------------
  // Every tile carries the year it belongs to. The menu only ever shows one year's
  // tiles; history and streaks are deliberately NOT split, because it is the same
  // child and a year boundary should not wipe his record.
  function yearOf(subjectId) { const s = SUBJECTS.find((x) => x.id === subjectId); return (s && s.year) || 6; }
  function subjectsForYear(y) { return SUBJECTS.filter((s) => (s.year || 6) === y); }
  function currentYear() { return save.year || 6; }
  function setYear(y) {
    save.year = y;
    // If the selected subject belongs to the other year, move to that year's first tile
    // rather than leaving the menu showing a level from a year that is not on screen.
    const mine = subjectsForYear(y);
    if (!mine.some((s) => s.id === save.subject)) {
      save.subject = mine[0].id;
      save.level = (save.progress[save.subject] && save.progress[save.subject].levelId) || mine[0].levels[0].id;
    }
    pendingSubject = save.subject; pendingLevel = save.level;
    persist();
  }
  // Year groups that are a whole separate page, not topic tiles in this app. setYear()
  // must never run for these: they have no subjects, and it would crash on mine[0].
  const SEPARATE_APP = { 2: 'heroes.html', 4: 'stars.html' };

  // The crest is a home button: back to THIS year's menu, never to the year chooser.
  // Mid-match it behaves like "End match", which records how far he got — but it asks
  // first, because the crest sits at the top of the screen and is easy to catch by
  // accident, and losing a match to a stray tap would be miserable.
  function goHome() {
    // Nobody has picked a year yet (a brand-new save): the chooser IS the menu.
    if (!save.year) { showYearScreen(); return; }
    if (SEPARATE_APP[save.year]) { location.href = SEPARATE_APP[save.year]; return; }
    const inMatch = game && !$('gameScreen').classList.contains('hidden');
    if (inMatch) {
      const solved = game.matchStats.solved;
      const msg = solved
        ? `Leave this match and go back to the menu?\nYou have solved ${solved} of ${matchLen()} — that is kept in your history.`
        : 'Leave this match and go back to the menu?';
      if (!confirm(msg)) return;
      endMatch();
      return;
    }
    $('historyScreen').classList.add('hidden');
    $('yearScreen').classList.add('hidden');
    $('startScreen').classList.remove('hidden');
    pendingSubject = save.subject; pendingLevel = save.level;
    renderMenu(); refreshHeader();
    window.scrollTo(0, 0);
  }

  function showYearScreen() {
    $('startScreen').classList.add('hidden');
    $('historyScreen').classList.add('hidden');
    $('yearScreen').classList.remove('hidden');
    window.scrollTo(0, 0);
  }
  function enterYear(y) {
    setYear(y);
    $('yearScreen').classList.add('hidden');
    $('startScreen').classList.remove('hidden');
    const lbl = $('yearBtnLabel'); if (lbl) lbl.textContent = `Year ${y}`;
    renderMenu(); refreshHeader();
    window.scrollTo(0, 0);
  }

  function renderMenu() {
    pendingSubject = pendingSubject || save.subject;
    pendingLevel = pendingLevel || save.level;
    const grid = $('subjectGrid'); grid.innerHTML = '';
    subjectsForYear(currentYear()).forEach((s, i) => {
      const card = document.createElement('button');
      card.className = 'subject-card' + (s.id === pendingSubject ? ' sel' : '');
      const tnum = s.topic ? `<span class="subj-num">T${s.topic}</span>`
        : s.tag ? `<span class="subj-num extra">${s.tag}</span>`
        : s.year === 7 ? '<span class="subj-num extra">KS3</span>'
        : '<span class="subj-num extra">extra</span>';
      card.innerHTML = `${tnum}<div class="subj-icon">${s.icon}</div><div class="subj-name">${SUBJ_SHORT[s.id]}</div><div class="subj-blurb">${s.blurb}</div>`;
      card.onclick = () => { pendingSubject = s.id; pendingLevel = (save.progress[s.id] && save.progress[s.id].levelId) || s.levels[0].id; renderMenu(); };
      grid.appendChild(card);
    });
    renderLevels();
  }
  let drawerOpen = false;
  function renderLevels() {
    const subj = subjectById(pendingSubject);
    const rowMain = $('levelRow'); rowMain.innerHTML = '';
    if (!subj.levels.some((l) => l.id === pendingLevel)) pendingLevel = subj.levels[0].id;
    let lastGroup = null;
    // Single-skill levels flagged `drill` go in a drawer under the main list: there when
    // one weakness needs work, out of the way when a child is choosing what to play.
    const drills = subj.levels.filter((l) => l.drill);
    let drawer = null;
    if (drills.length) {
      drawer = document.createElement('details'); drawer.className = 'drill-drawer';
      drawer.open = drawerOpen || drills.some((l) => l.id === pendingLevel);
      drawer.ontoggle = () => { drawerOpen = drawer.open; };
      const sum = document.createElement('summary'); sum.textContent = `🔧 Drill one skill (${drills.length})`;
      drawer.appendChild(sum);
    }
    subj.levels.forEach((l) => {
      const row = l.drill ? drawer : rowMain;
      // a long ladder (Computing has 22 levels) reads as sections, not one wall of cards
      if (l.group && l.group !== lastGroup) {
        const h = document.createElement('div'); h.className = 'lvl-group'; h.textContent = l.group;
        row.appendChild(h); lastGroup = l.group;
      }
      const card = document.createElement('button');
      card.className = 'level-card' + (l.id === pendingLevel ? ' sel' : '');
      // ⭐ marks a level that goes BEYOND the school's Year 6 course — kept as stretch,
      // but flagged so nobody mistakes it for something they were taught.
      card.innerHTML = `<span class="lvl-badge">${l.badge}</span> ${l.name}`
        + (l.stretch ? `<span class="lvl-stretch">stretch</span>` : '');
      if (l.stretch) card.classList.add('stretch');
      card.onclick = () => { pendingLevel = l.id; renderLevels(); };
      row.appendChild(card);
    });
    if (drawer) rowMain.appendChild(drawer);
    $('kickoffBtn').disabled = false;
    const mp = $('masteryPanel');
    if (mp) {
      if (subj.id === 'y7comp' && WAC.masterySummary) { mp.innerHTML = masteryHTML(); mp.classList.remove('hidden'); }
      else { mp.innerHTML = ''; mp.classList.add('hidden'); }
    }
  }

  // ---------------- computing: mastery meter ----------------
  // Seven section cards (the poster's seven boxes) with their ideas ticked off, then the
  // poster's own Key Revision Checklist. Words, not dots: on an iPad there is no hover
  // to reveal what a dot means.
  function masteryHTML(justNow) {
    const m = WAC.masterySummary(save.mastery);
    let h = `<h3>🏅 Mastery — ${m.mastered} of ${m.total} ideas</h3><div class="m-grid">`;
    m.sections.forEach((s) => {
      h += `<div class="m-sec${s.mastered === s.total ? ' done' : ''}"><div class="m-head"><span class="m-ico">${s.icon}</span> ${s.n} · ${s.name}`
        + `<span class="m-count">${s.mastered}/${s.total}</span></div><ul>`
        + s.concepts.map((c) => `<li class="${c.mastered ? 'on' : ''}${justNow && justNow.includes(c.id) ? ' new' : ''}">${c.mastered ? '✅' : `<span class="m-run">${'●'.repeat(Math.min(c.streak, 2))}${'○'.repeat(Math.max(0, 3 - Math.min(c.streak, 2)))}</span>`} ${c.label}</li>`).join('')
        + '</ul></div>';
    });
    h += '</div><h4>Key Revision Checklist</h4><ul class="m-check">'
      + m.checklist.map((c) => `<li class="${c.done ? 'on' : ''}">${c.done ? '✅' : '⬜'} ${c.text}</li>`).join('') + '</ul>';
    h += '<p class="m-note">An idea is mastered after 3 right first time in a row, with no hint or definition, across at least 2 different kinds of question. Miss one and it comes back later in the same match.</p>';
    return h;
  }

  function refreshHeader() {
    const subj = subjectById(save.subject), lvl = levelOf(save.subject, save.level);
    $('roundBadge').textContent = subj.icon;
    $('roundName').textContent = `${SUBJ_SHORT[subj.id]} · ${lvl.name}`;
    $('streakNum').textContent = save.streak;
    $('goalsNum').textContent = save.goalsScored;
    $('muteBtn').textContent = save.muted ? '🔇' : '🔊';
  }

  // ---------------- start a match ----------------
  function startMatch() {
    save.team.name = $('teamName').value.trim(); save.team.c1 = $('teamC1').value; save.team.c2 = $('teamC2').value;
    save.subject = pendingSubject || save.subject; save.level = pendingLevel || save.level;
    prog().levelId = save.level;
    persist(); applyTeam(); refreshHeader();

    const lvlNow = levelOf(save.subject, save.level);
    game = { subject: save.subject, level: save.level, match: buildMatchFor(save.subject, save.level, lvlNow.len || MATCH_LEN),
      exam: lvlNow.exam || null, results: [],
      matchIndex: 0, matchStats: { firstTry: 0, solved: 0, mistakes: {}, totalMistakes: 0 }, earnedPromotion: false,
      timeMs: 0, tick: Date.now(), logged: false };
    $('startScreen').classList.add('hidden');
    $('gameScreen').classList.remove('hidden');
    renderDots(); loadProblem();
  }

  function renderDots() {
    const wrap = $('matchDots'); wrap.innerHTML = '';
    for (let i = 0; i < matchLen(); i++) {
      const d = document.createElement('div');
      const bonus = !!(game.match[i] && game.match[i].bonus);
      d.className = 'dot' + (bonus ? ' bonus' : '') + (i < game.matchIndex ? ' done' : i === game.matchIndex ? ' current' : '');
      d.textContent = i < game.matchIndex ? '⚽' : (bonus ? '★' : (i + 1));
      wrap.appendChild(d);
    }
  }

  // ---------------- how long they actually worked ----------------
  // Wall-clock from kick-off to full-time would count the iPad being put down
  // mid-match, which makes "time practising" meaningless. Instead we add up the
  // gaps between one action and the next, and ignore any gap longer than IDLE_CAP —
  // that's a break, not maths. Same reason we stop the clock while the tab is hidden.
  const IDLE_CAP = 120000;                       // 2 minutes on a single step
  function clockTick() {
    if (!game) return;
    const now = Date.now();
    game.timeMs += Math.min(now - game.tick, IDLE_CAP);
    game.tick = now;
  }
  function clockResume() { if (game) game.tick = Date.now(); }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clockTick(); else clockResume();
  });
  // Closing the tab, swiping the app away or reloading mid-match. pagehide is the one
  // event iOS Safari fires reliably here; beforeunload is not called when an iPad
  // discards a backgrounded tab, so an unfinished match would otherwise vanish.
  window.addEventListener('pagehide', () => { if (game && !$('gameScreen').classList.contains('hidden')) recordPartial(); });

  // ---------------- load a problem ----------------
  function loadProblem() {
    const prob = game.match[game.matchIndex];
    game.problem = prob; game.stepIndex = 0; game.solvedLines = [prob.given];
    game.firstTry = true; game.stepAttempts = 0; game.stepMissed = false; game.stepHelped = false;
    renderProblemHeader(prob);
    resetBall(); $('nextBtn').classList.add('hidden');
    renderDots(); renderSteps(); renderActive();
    mascot('⚽', save.team.name ? `Come on ${save.team.name}!` : "Let's go!", true);
  }

  // ---------------- computing glossary ----------------
  // Key words are underlined; tapping one (iPad) or hovering it (desktop) shows the
  // poster's definition. Only Computing is glossed, and never the test level or a step
  // whose question IS a definition ("What is data?") — that would hand over the answer.
  function glossOn(prob) { return !!(prob && prob.subject === 'y7comp' && prob.gloss !== false && WAC.glossify); }
  function G(html, on) { return on ? WAC.glossify(html) : html; }
  function helpG(html) { return G(html, glossOn(game && game.problem)); }
  // A card whose whole text is a glossary word gets a small ⓘ instead of an underline,
  // so tapping the word still picks the card and only the ⓘ opens the definition.
  function chipHTML(val, on) {
    const base = mathHTML(val);
    if (!on) return base;
    const id = WAC.glossTermOf(val);
    if (id) return `${base}<span class="gl gl-i" data-gl="${id}" role="button" tabindex="0" aria-label="What does this mean?">ⓘ</span>`;
    return WAC.glossify(base);
  }
  function markHelped() {
    if (!game || $('gameScreen').classList.contains('hidden')) return;
    game.stepHelped = true;
    if (game.exam) game.firstTry = false;          // help is allowed in an exam, but the mark is not
  }
  const examHelp = (body) => (game && game.exam ? `<p class="exam-help">Help is open, so this question will not count towards your exam mark. Finish it anyway: that is how it sticks.</p>${body}` : body);
  function glossSetup() {
    if (!WAC.GLOSS_BY_ID) return;
    const pop = document.createElement('div');
    pop.id = 'glossPop'; pop.className = 'gloss-pop hidden'; pop.setAttribute('role', 'tooltip');
    document.body.appendChild(pop);
    let pinned = null;
    const show = (el) => {
      const e = WAC.GLOSS_BY_ID[el.getAttribute('data-gl')];
      if (!e) return;
      pop.innerHTML = `📖 ${WAC.mathEscape(e.def)}`;
      pop.classList.remove('hidden');
      const r = el.getBoundingClientRect(), pw = Math.min(300, window.innerWidth - 24);
      pop.style.width = pw + 'px';
      pop.style.left = Math.max(12, Math.min(r.left + r.width / 2 - pw / 2, window.innerWidth - pw - 12)) + 'px';
      const ph = pop.offsetHeight;
      let top = r.bottom + 8;
      if (top + ph > window.innerHeight - 8) top = r.top - ph - 8;
      pop.style.top = Math.max(8, top) + 'px';
    };
    const hide = () => { pop.classList.add('hidden'); pinned = null; };
    // CAPTURE phase, so a tap on a word inside a card is handled here and stopped before
    // it reaches the card's own onclick — reading a definition never selects an answer.
    document.addEventListener('click', (ev) => {
      const el = ev.target && ev.target.closest ? ev.target.closest('.gl') : null;
      if (el) {
        ev.preventDefault(); ev.stopPropagation();
        if (pinned === el) { hide(); return; }
        pinned = el; show(el); markHelped(); return;
      }
      if (!pop.classList.contains('hidden')) hide();
    }, true);
    document.addEventListener('keydown', (ev) => {
      const el = document.activeElement;
      if ((ev.key === 'Enter' || ev.key === ' ') && el && el.classList && el.classList.contains('gl')) {
        ev.preventDefault(); ev.stopPropagation(); pinned = el; show(el); markHelped();
      } else if (ev.key === 'Escape') hide();
    }, true);
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      document.addEventListener('mouseover', (ev) => { const el = ev.target.closest && ev.target.closest('.gl'); if (el && !pinned) show(el); });
      document.addEventListener('mouseout', (ev) => { const el = ev.target.closest && ev.target.closest('.gl'); if (el && !pinned) pop.classList.add('hidden'); });
    }
    // A small scroll (iOS nudges the page when a word takes focus) must not close a
    // definition the child just opened — keep it beside its word instead, and only
    // close it once the word has scrolled out of sight.
    window.addEventListener('scroll', () => {
      if (pop.classList.contains('hidden')) return;
      if (!pinned) { pop.classList.add('hidden'); return; }
      const r = pinned.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight || !document.body.contains(pinned)) hide(); else show(pinned);
    }, { passive: true });
  }

  // `step` is the step on screen: when its question IS a definition, the question text
  // above it is shown without definitions too, or the header would give the answer away.
  function renderProblemHeader(prob, step) {
    const gon = glossOn(prob) && !(step && step.noGloss);
    const solveLike = prob.subject === 'solve' || prob.given.length > 46;
    const storyText = prob.story || (solveLike ? prob.given : '');
    if (storyText) { $('problemStory').innerHTML = G(mathHTML(storyText), gon); $('problemStory').classList.remove('hidden'); }
    else $('problemStory').classList.add('hidden');
    const headline = prob.story ? prob.given : (solveLike ? (prob.subject === 'y7comp' ? 'Think it through, step by step 💻' : (prob.steps.length === 1 ? 'Work it out on paper ✏️' : 'Work it out step by step 🧩')) : prob.given);
    $('problemGiven').innerHTML = G(mathHTML(headline), gon);
    // A wording note ("give your answer in its simplest form") belongs UNDER the
    // calculation, not inside it — kept in `given` it made the string long enough to be
    // mistaken for a word problem, which shunted the equation into the little story box.
    const note = $('problemNote');
    if (prob.note) { note.innerHTML = G(mathHTML(prob.note), gon); note.classList.remove('hidden'); }
    else { note.innerHTML = ''; note.classList.add('hidden'); }
    const dia = $('problemDiagram');
    if (prob.diagram) { dia.innerHTML = prob.diagram; dia.classList.remove('hidden'); } else { dia.innerHTML = ''; dia.classList.add('hidden'); }
    const lab = document.querySelector('.solve-label'); if (lab) lab.textContent = game && game.exam ? (prob.bonus ? `★ BONUS ${prob.examNo - game.exam.main} OF ${game.exam.bonus} · PROBLEM SOLVING` : `EXAM · QUESTION ${prob.examNo} OF ${game.exam.main}`) : (TASK_WORD[prob.subject] || 'SOLVE');
  }

  // ---------------- vertical steps timeline ----------------
  function renderSteps() {
    const stack = $('stepsStack'); stack.innerHTML = '';
    const prob = game.problem;
    stack.appendChild(stepRow('Kick-off', prob.given, '⚽', 'given'));
    prob.steps.forEach((step, i) => {
      let cls, eq, tick;
      if (i < game.stepIndex) { cls = 'done'; eq = game.solvedLines[i + 1] || step.resultText; tick = '✓'; }
      else if (i === game.stepIndex) { cls = 'active'; eq = '…'; tick = '⏱'; }
      else { cls = 'locked'; eq = '🔒'; tick = ''; }
      const label = step.isAnswer ? 'Final whistle' : `Minute ${(i + 1) * 15}`;
      stack.appendChild(stepRow(label, eq, tick, cls));
    });
  }
  function stepRow(minute, eq, tick, cls) {
    const row = document.createElement('div'); row.className = 'step-row ' + cls;
    let inner; const i = typeof eq === 'string' ? eq.indexOf('=') : -1;
    if (i !== -1) {
      inner = `<span class="lhs">${mathHTML(eq.slice(0, i).trim())}</span><span class="eqs">=</span><span class="rhs">${mathHTML(eq.slice(i + 1).trim())}</span>`;
    } else { inner = `<span class="mid">${mathHTML(eq)}</span>`; }
    row.innerHTML = `<div class="minute">${minute}</div><div class="line-eq">${inner}</div><div class="tick">${tick}</div>`;
    return row;
  }

  // ---------------- active panel + input modes ----------------
  // Once the last step is solved, stepIndex sits PAST the end of the array, so there is
  // no current step. Everything that reaches for one has to cope with that.
  function curStep() {
    if (!game || !game.problem) return null;
    return game.problem.steps[game.stepIndex] || null;
  }
  function stepMode(step) { return (step && step.mode) || 'build'; }

  function renderActive() {
    const step = curStep();
    if (!step) return;
    const gon = glossOn(game.problem) && !step.noGloss;
    if (game.problem.subject === 'y7comp') renderProblemHeader(game.problem, step);
    $('stepPrompt').innerHTML = G(mathHTML(step.prompt), gon);
    $('feedback').classList.add('hidden');
    $('btnLong').classList.toggle('hidden', !step.longWay);
    const tray = $('cardTray'); tray.innerHTML = '';
    const mode = stepMode(step);

    if (mode === 'choose' || mode === 'pick') {
      $('buildRow').classList.add('hidden');
      step.pool.forEach((val) => {
        const c = document.createElement('button');
        c.className = 'chip'; c.innerHTML = chipHTML(val, gon); c.dataset.val = val;
        c.onclick = () => {
          if (mode === 'pick') { tray.querySelectorAll('.chip').forEach((x) => x.classList.remove('sel')); c.classList.add('sel'); }
          else c.classList.toggle('sel');
        };
        tray.appendChild(c);
      });
    } else {
      $('buildRow').classList.remove('hidden');
      const typed = mode === 'type';
      // typed answers get a key pad, so an iPad needs no keyboard and the minus is one tap.
      // The step says which keys it needs (unaided.js): a slash for fractions, letters for algebra.
      const pool = typed ? (step.keys || ['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '.']) : buildPool(step).pool;
      tray.classList.toggle('keypad', typed); tray.classList.toggle('k4', typed && step.keyCols === 4);
      pool.forEach((k) => {
        const tok = typeof k === 'string' ? k : k.tok, c = document.createElement('button');
        c.className = 'piece';
        if (typed) c.textContent = typeof k === 'string' ? k : k.label; else c.innerHTML = mathHTML(tok);
        c.onclick = () => { if (typed) { const i = $('lineInput'); if (!i.disabled) i.value += tok; } else appendToken(tok); };
        tray.appendChild(c);
      });
      const inp = $('lineInput'); inp.value = ''; inp.disabled = false;
      inp.placeholder = typed ? 'type your answer…' : 'tap the cards above to build your line…';
      inp.setAttribute('inputmode', typed && (!step.typed || step.typed === 'num') ? 'decimal' : 'text');
      inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false');
    }
    if (mode !== 'type') tray.classList.remove('keypad', 'k4');
  }

  function appendToken(tok) { const inp = $('lineInput'); inp.value = (inp.value + ' ' + tok).replace(/\s+/g, ' ').trim(); }
  function backspaceToken() { const inp = $('lineInput'); if (stepMode(curStep()) === 'type') { inp.value = inp.value.slice(0, -1); return; } const t = inp.value.trim().split(/\s+/); t.pop(); inp.value = t.join(' '); }

  // Build-mode piece pool: correct tokens + wrong distractors, shuffled.
  function buildPool(step) {
    const tokens = step.pieces || step.resultText.split(/\s+/);
    const distract = step.distractors || genDistract(tokens);
    return { tokens, pool: shuffleArr([...tokens, ...distract]) };
  }
  function genDistract(tokens) {
    const d = new Set(); const has = (t) => tokens.includes(t);
    if (has('−') && !has('+')) d.add('+');
    if (has('+') && !has('−')) d.add('−');
    tokens.forEach((t) => {
      const fr = t.match(/^(−?\d+)\/(\d+)$/);
      if (fr) { d.add(fr[2] + '/' + fr[1].replace('−', '')); return; }     // upside-down fraction trap
      if (/^−?\d+$/.test(t)) { const v = Math.abs(parseInt(t.replace('−', '-'), 10)); const alt = String(v + (v < 10 ? 2 : 5)); if (!has(alt)) d.add(alt); return; }
      const xm = t.match(/^(−?)(\d*)x$/);
      if (xm) { const coef = xm[2] === '' ? 1 : parseInt(xm[2], 10); const alt = (xm[1] || '') + (coef + 1) + 'x'; if (!has(alt)) d.add(alt); }
    });
    return [...d].slice(0, 4);
  }
  function shuffleArr(a) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

  function currentInput(step) {
    const mode = stepMode(step);
    if (mode === 'choose' || mode === 'pick') return [...$('cardTray').querySelectorAll('.chip.sel')].map((c) => c.dataset.val);
    return $('lineInput').value.trim();
  }

  // ---------------- checking ----------------
  function checkStep() {
    const step = curStep();
    if (!step) return;
    const mode = stepMode(step);
    const input = currentInput(step);
    if (((mode === 'build' || mode === 'type') && !input) || ((mode === 'choose' || mode === 'pick') && input.length === 0)) {
      showFeedback('info', mode === 'build' ? 'Build your line first' : mode === 'type' ? 'Type your answer first' : 'Tap your answer first', 'Then press Check ✓.');
      return;
    }
    const res = step.check(input);
    clockTick();                                  // every Check closes off a work segment

    if (res.correct) {
      const steps = game.problem.steps, skip = res.skip || 0;
      game.solvedLines[game.stepIndex + 1] = step.resultText;
      for (let s = 1; s <= skip; s++) { const sk = steps[game.stepIndex + s]; if (sk) game.solvedLines[game.stepIndex + 1 + s] = sk.resultText; }
      flashActiveRow('flash-green'); sfx.cheer();
      const newIndex = game.stepIndex + 1 + skip, last = newIndex >= steps.length;
      const head = last ? 'GOAL! ⚽🥅' : (skip ? 'Two in one — quick! ⚡✓' : 'Nice — one good step ✓');
      // Mastery counts what was answered UNAIDED: a step solved after a hint, a "why", the
      // long way or a glossary tap is neither credit nor a miss — just no evidence.
      const mastered = step.concept && !game.stepHelped ? recordConcept(step, !game.stepMissed) : null;
      game.stepMissed = false; game.stepHelped = false;
      showFeedback('good', head, (last ? '' : (skip ? 'You did two steps at once and nailed it.' : 'On to the next step.'))
        + (mastered ? `<br>🏅 Idea mastered: <strong>${WAC.CS_CONCEPTS[mastered]}</strong>!` : ''));
      game.stepIndex = newIndex; advanceBall();
      if (last) finishProblem();
      else { renderSteps(); renderActive(); mascot(skip ? '⚡' : '😃', skip ? 'Speedy!' : 'Keep it moving!', false); }
      if (mastered) mascot('🏅', 'Mastered!', true);
    } else if (res.soft) {
      flashActiveRow('flash-amber');
      showFeedback('info', 'One step at a time ⚽', explain(res.id, res.ctx));
      mascot('🙂', 'Short passes!', false);
    } else {
      flashActiveRow('flash-amber'); sfx.whistle();
      game.firstTry = false; game.stepAttempts++;
      recordMistake(res.id);
      // The first miss on a step is what counts for mastery, and it books a replay of
      // the same idea a little later in this match.
      if (step.concept && !game.stepMissed) { recordConcept(step, false); scheduleReview(step.concept); }
      game.stepMissed = true;
      showFeedback('bad', "Referee's whistle — try again 🟡", helpG(explain(res.id, res.ctx)));
      mascot('🙂', 'Nearly! Read the tip.', false);
      if (mode === 'build' || mode === 'type') { $('lineInput').focus(); $('lineInput').select(); }
    }
  }

  function showFeedback(kind, head, body) {
    const fb = $('feedback'); fb.className = 'feedback ' + kind;
    fb.innerHTML = `<span class="fb-head">${head}</span>${body || ''}`;
    fb.classList.remove('hidden');
  }
  function flashActiveRow(cls) {
    const rows = $('stepsStack').querySelectorAll('.step-row'); const row = rows[game.stepIndex + 1];
    if (row) { row.classList.remove('flash-green', 'flash-amber'); void row.offsetWidth; row.classList.add(cls); }
  }

  // ---------------- ball ----------------
  function resetBall() { const b = $('ball'); b.classList.remove('goal'); b.style.left = '0px'; }
  function advanceBall() {
    const total = game.problem.steps.length, done = game.stepIndex, b = $('ball');
    if (done >= total) { b.classList.add('goal'); return; }
    b.style.left = (done / total * 82) + '%';
  }

  // ---------------- finished a problem ----------------
  function finishProblem() {
    save.goalsScored++;
    const p = prog();
    game.matchStats.solved++;
    game.results[game.matchIndex] = !!game.firstTry;
    if (game.firstTry) { game.matchStats.firstTry++; p.consec = (p.consec || 0) + 1; } else { p.consec = 0; }
    const levels = subjectById(save.subject).levels;
    const idx = levels.findIndex((l) => l.id === save.level);
    const newlyEarned = p.consec >= 3 && idx < levels.length - 1 && !game.earnedPromotion && !game.exam && !!levels[idx + 1].drill === !!levels[idx].drill;
    if (newlyEarned) game.earnedPromotion = true;
    persist(); refreshHeader(); renderSteps(); confetti(); sfx.goal();
    mascot(newlyEarned ? '🏅' : '🥳', newlyEarned ? 'Promotion secured!' : 'GOAAAL!', true);
    if (['build', 'type'].includes(stepMode(game.problem.steps[game.problem.steps.length - 1]))) $('lineInput').disabled = true;
    const btn = $('nextBtn');
    btn.textContent = game.matchIndex >= matchLen() - 1 ? 'Full-time whistle 🏁' : 'Next problem ▶';
    btn.classList.remove('hidden');
  }
  function nextProblem() { if (game.matchIndex >= matchLen() - 1) { fullTime(); return; } game.matchIndex++; loadProblem(); }

  // ---------------- computing: mastery + spaced replay ----------------
  function recordConcept(step, firstTry) {
    if (!WAC.masteryRecord) return null;
    save.mastery = WAC.masteryMigrate(save.mastery);
    const just = WAC.masteryRecord(save.mastery, step.concept, step.kind, firstTry);
    persist();
    if (!just) return null;
    game.justMastered = (game.justMastered || []).concat([step.concept]);
    return step.concept;
  }
  // A missed idea comes back two problems later (never straight away, which would only
  // test short-term memory), replacing a problem not yet played so the match stays 10.
  function scheduleReview(concept) {
    if (!WAC.csReview || game.subject !== 'y7comp') return;
    game.reviewed = game.reviewed || {};
    if (game.reviewed[concept]) return;
    for (let at = game.matchIndex + 2; at < matchLen(); at++) {
      if (game.match[at] && game.match[at].review) continue;
      const r = WAC.csReview(concept);
      if (!r) return;
      if (game.problem && game.problem.gloss === false) r.gloss = false;
      game.match[at] = r; game.reviewed[concept] = true;
      return;
    }
  }

  function recordMistake(id) {
    if (id === 'generic' || id === 'unparseable' || id === 'empty') return;
    game.matchStats.mistakes[id] = (game.matchStats.mistakes[id] || 0) + 1;
    game.matchStats.totalMistakes++;
    save.mistakeTotals[id] = (save.mistakeTotals[id] || 0) + 1;
    persist();
  }

  // ---------------- full-time summary (with stats) ----------------
  const LABELS = {
    'flip-number': 'flipping a sign when moving a number', 'combine-wrong': 'combining the x-terms',
    'forgot-divide': 'turning × into ÷', 'upside-down': 'the fraction the right way up', 'sign-slip': 'sign slips with negatives',
    'left-copy': 'leaving a term on both sides', 'not-simplified': 'simplifying the fraction', 'flip-x': 'flipping an x-term',
    'factor-not': 'checking a number really is a factor', 'factor-forgot-ends': 'remembering 1 and the number itself',
    'factor-missed': 'listing every factor', 'cf-not-common': 'common factors (in BOTH lists)', 'cf-missed': 'spotting all common factors',
    'hcf-not-highest': 'picking the HIGHEST common factor', 'hcf-wrong': 'the HCF',
    'mult-not': 'checking a number is a multiple', 'mult-missed': 'listing all the multiples',
    'cm-not-common': 'common multiples (in BOTH lists)', 'lcm-not-lowest': 'picking the LOWEST common multiple', 'lcm-multiplied': 'not just multiplying for the LCM',
    'prime-yesno': 'deciding if a number is prime', 'primes-not': 'telling primes from non-primes', 'primes-missed': 'spotting every prime',
    'spf-not-prime': 'using a prime factor', 'spf-not-smallest': 'the smallest prime factor', 'pf-product': 'the prime factorisation',
    'ratio-div': 'dividing both sides of the ratio', 'ratio-order': 'keeping the ratio order', 'share-parts': 'counting the parts',
    'share-per': 'the value of one part', 'share-mult': 'building each share',
    'dec-dir': 'which way the point moves', 'dec-places': 'how many places to move', 'dec-answer': 'moving the decimal point', 'dec-addsub': 'lining up the decimal points',
    'pc-ten': 'finding 10%', 'pc-mult': 'scaling up the percentage', 'pc-half': 'finding 5%', 'pc-add': 'adding the parts', 'num-wrong': 'a calculation',
  };
  Object.assign(LABELS, WAC.CS_MISTAKE_LABELS || {});
  const TIPS = {
    'flip-number': 'When a number crosses the =, flip it: +3 becomes −3.',
    'combine-wrong': '33x − 2x is 33 − 2 = 31 of the same thing.',
    'forgot-divide': 'The number stuck to x is multiplying — undo it by dividing.',
    'upside-down': 'The number you divide BY goes on the bottom.',
    'hcf-not-highest': 'The HCF is the BIGGEST number in the common list.',
    'lcm-multiplied': 'Multiplying only gives the LCM when the numbers share no factors.',
    'factor-forgot-ends': '1 and the number itself are always factors.',
    'prime-yesno': 'A prime has exactly two factors: 1 and itself.',
    'dec-places': 'Count the zeros: that many places the point moves.',
    'pc-ten': '10% is a tenth — just divide by 10, then build up.',
    'share-per': 'Find one part first (amount ÷ total parts), then scale.',
  };

  // Work he actually did should show up even if he never reached the full-time whistle.
  // Called on every way out of a match that isn't fullTime: End match, closing the tab,
  // reloading. `logged` guards against recording the same match twice, because leaving
  // the screen can fire more than one of these.
  function recordPartial() {
    if (!game || game.logged) return;
    clockTick();
    const st = game.matchStats;
    // Nothing finished means nothing to show — an accidental tap shouldn't leave a row.
    if (st.solved < 1) return;
    game.logged = true;
    const today = todayStr();
    if (save.lastPlayedDate !== today) { save.streak = isYesterday(save.lastPlayedDate) ? save.streak + 1 : 1; save.lastPlayedDate = today; }
    save.history = WAC.addMatch(save.history, {
      d: today, t: Date.now(), s: save.subject, l: save.level,
      // scored over what he ATTEMPTED, not out of ten — a 3-problem stint isn't 30%
      p: Math.round((st.firstTry / st.solved) * 100),
      m: st.totalMistakes, c: 0, sec: Math.round(game.timeMs / 1000),
      n: st.solved,                                // n present ⇒ unfinished match
    });
    persist(); refreshHeader();
  }

  // An exam is marked like an exam: a question counts only if it was right first time
  // and without opening Hint, Why or the long way. The two bonus problems are counted
  // on their own line, so the mark out of 20 means the same on every paper.
  function examMarks() {
    if (!game || !game.exam) return null;
    const r = game.results, n = game.exam.main, missed = [];
    let main = 0, bonus = 0;
    for (let i = 0; i < matchLen(); i++) { if (r[i]) { if (i < n) main++; else bonus++; } else missed.push(i + 1); }
    // a mixed paper tags each question with its topic: the score per topic says which tile to revisit
    const topics = {};
    game.match.forEach((p, i) => { if (p && p.topic) { const t = topics[p.topic] || (topics[p.topic] = { right: 0, of: 0 }); t.of++; if (r[i]) t.right++; } });
    return { main, bonus, missed, topics };
  }
  function topicLines(topics) {
    const ids = Object.keys(topics); if (!ids.length) return '';
    const weak = ids.filter((id) => topics[id].right < topics[id].of).sort((a, b) => topics[a].right / topics[a].of - topics[b].right / topics[b].of);
    return `<p class="score-topics">${ids.map((id) => `<span class="${topics[id].right === topics[id].of ? 'ok' : 'miss'}">${SUBJ_SHORT[id] || id} ${topics[id].right}/${topics[id].of}</span>`).join(' ')}</p>`
      + (weak.length ? `<p class="score-missed">Revise first: <strong>${weak.slice(0, 2).map((id) => SUBJ_SHORT[id] || id).join('</strong> and <strong>')}</strong>.</p>` : '');
  }

  function fullTime() {
    const today = todayStr();
    if (game) game.logged = true;
    if (save.lastPlayedDate !== today) { save.streak = isYesterday(save.lastPlayedDate) ? save.streak + 1 : 1; save.lastPlayedDate = today; }

    // Log the match BEFORE promotion changes save.level, so the record says which
    // level was actually played rather than the one they were promoted into.
    const stats = game.matchStats;
    clockTick();
    const secs = Math.round(game.timeMs / 1000);
    save.history = WAC.addMatch(save.history, {
      d: today, t: Date.now(), s: save.subject, l: save.level,
      p: examMarks() ? Math.round((examMarks().main / game.exam.main) * 100) : Math.round((stats.firstTry / matchLen()) * 100),
      m: stats.totalMistakes, c: stats.totalMistakes === 0 ? 1 : 0, sec: secs,
    });

    let promoted = null;
    if (game.earnedPromotion) {
      const levels = subjectById(save.subject).levels, idx = levels.findIndex((l) => l.id === save.level);
      if (idx < levels.length - 1) { save.level = levels[idx + 1].id; prog().levelId = save.level; prog().consec = 0; promoted = levels[idx + 1]; }
    }
    persist(); refreshHeader(); sfx.fulltime(); confetti(); confetti();

    const st = game.matchStats;
    const scorePct = Math.round((st.firstTry / matchLen()) * 100);
    const em = examMarks();
    let topId = null, topN = 0;
    for (const k in st.mistakes) if (st.mistakes[k] > topN) { topN = st.mistakes[k]; topId = k; }
    const subjName = SUBJ_SHORT[save.subject];

    let html = em
      ? `<div class="score-big">${em.main} / ${game.exam.main}</div><p class="score-sub"><strong>${levelOf(game.subject, game.level).name}</strong> in ${subjName}: ${em.main} of ${game.exam.main} right first time, with no hint.</p>`
        + `<p class="score-bonus">★ Bonus problems: <strong>${em.bonus} / ${game.exam.bonus}</strong></p>`
        + (em.missed.length ? `<p class="score-missed">Go back over: ${em.missed.map((n) => (n > game.exam.main ? `Bonus ${n - game.exam.main}` : `Q${n}`)).join(', ')}.</p>` : '<p class="score-missed">Nothing to go back over. Full marks.</p>')
        + topicLines(em.topics)
      : `<div class="score-big">${scorePct}%</div><p class="score-sub">${st.firstTry} of ${matchLen()} solved first try in <strong>${subjName}</strong>.</p>`;
    html += `<ul class="stat-list">`;
    html += `<li>⚽ Goals this match: <strong>${matchLen()}</strong> &nbsp;·&nbsp; career total ${save.goalsScored}</li>`;
    html += `<li>🟡 Mistakes fixed before scoring: <strong>${st.totalMistakes}</strong></li>`;
    html += `<li>⏱️ Time on the pitch: <strong>${WAC.fmtDur(secs)}</strong></li>`;
    html += `<li>🏆 Unbeaten run: <strong>${save.streak} day${save.streak === 1 ? '' : 's'}</strong></li>`;
    html += `</ul>`;
    if (promoted) html += `<div class="promo">🎉 PROMOTED! You're through to <strong>${promoted.name}</strong> ${promoted.badge}</div>`;
    else if (!em) { const levels = subjectById(save.subject).levels, idx = levels.findIndex((l) => l.id === save.level); if (idx < levels.length - 1) html += `<p>Clean wins toward the next level: <strong>${prog().consec}/3</strong>.</p>`; }
    if (topId) {
      html += `<p>The trickiest thing today was <strong>${LABELS[topId] || 'one of the steps'}</strong>.</p>`;
      if (TIPS[topId]) html += `<p>💡 Tip: ${TIPS[topId]}</p>`;
    } else html += `<p>💡 Amazing — no mistakes at all today. Try a harder level next!</p>`;
    if (save.subject === 'y7comp' && WAC.masterySummary) {
      const just = game.justMastered || [];
      if (just.length) html += `<div class="promo">🏅 New ideas mastered: <strong>${just.map((c) => WAC.CS_CONCEPTS[c]).join(', ')}</strong></div>`;
      html += `<div class="mastery in-modal">${masteryHTML(just)}</div>`;
    }
    $('summaryBody').innerHTML = html;
    $('summaryModal').classList.remove('hidden');
  }

  // ---------------- scores & history ----------------
  // History rows are read back by the subject id they were SAVED with, which may no
  // longer own that level — ratio matches were logged as 'ratio' before ratio moved
  // under Fractions. Fall back to whichever tile holds the level now, so an old row
  // still reads "Share in a ratio" instead of the raw id.
  function ownerOf(subjectId, levelId) {
    const named = SUBJECTS.find((s) => s.id === subjectId);
    if (named && named.levels.some((x) => x.id === levelId)) return named;
    return SUBJECTS.find((s) => s.levels.some((x) => x.id === levelId)) || null;
  }
  function levelNameOf(subjectId, levelId) {
    const s = ownerOf(subjectId, levelId);
    const l = s && s.levels.find((x) => x.id === levelId);
    return l ? l.name.replace(/\s*🏆\s*$/, '') : levelId;
  }
  function levelRankOf(subjectId, levelId) {
    const s = ownerOf(subjectId, levelId);
    return s ? s.levels.findIndex((x) => x.id === levelId) : -1;
  }
  // Which month the calendar is showing. Reset to the current one each time the screen
  // is opened, so it never reopens stranded in March.
  let historyMonth = null;
  function renderHistoryPanel() {
    const today = todayStr();
    historyMonth = historyMonth || WAC.monthKey(today);
    $('historyBody').innerHTML = WAC.panelHTML(save.history, today, {
      names: SUBJ_SHORT, levelName: levelNameOf, levelRank: levelRankOf, month: historyMonth,
    });
    // The panel is rebuilt as a string, so the arrows have to be re-bound after every
    // render. A disabled arrow carries no month and simply does nothing.
    $('historyBody').querySelectorAll('.h-cal-arrow').forEach((btn) => {
      btn.onclick = () => {
        const m = btn.getAttribute('data-month');
        if (!m) return;
        historyMonth = m;
        renderHistoryPanel();
      };
    });
  }
  function showHistory() {
    historyMonth = null;                       // always open on this month
    renderHistoryPanel();
    $('startScreen').classList.add('hidden');
    $('historyScreen').classList.remove('hidden');
    window.scrollTo(0, 0);
  }
  function hideHistory() {
    $('historyScreen').classList.add('hidden');
    $('startScreen').classList.remove('hidden');
    window.scrollTo(0, 0);
  }
  function emailWeek() {
    if (!save.parentEmail) {
      const a = prompt('Which email address should the weekly summary go to?\n(Saved on this iPad only.)', '');
      if (!a || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.trim())) return;
      save.parentEmail = a.trim(); persist();
    }
    const body = WAC.weeklySummary(save.history, todayStr(), SUBJ_SHORT);
    const subject = `World Maths Cup — week to ${todayStr()}`;
    // mailto opens Mail with everything filled in; nothing is sent without a tap.
    location.href = `mailto:${encodeURIComponent(save.parentEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  function copyBackup() {
    const blob = JSON.stringify({ v: 1, history: save.history, progress: save.progress, goalsScored: save.goalsScored, streak: save.streak, mastery: save.mastery });
    const done = () => alert(`Copied ${save.history.length} matches to the clipboard.\nPaste it somewhere safe (Notes, a message to yourself).`);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(blob).then(done, () => prompt('Copy this:', blob));
    else prompt('Copy this:', blob);
  }
  function restoreBackup() {
    const raw = prompt('Paste a backup here to restore it.\nThis REPLACES the scores on this iPad.');
    if (!raw) return;
    let data;
    try { data = JSON.parse(raw); } catch (e) { alert("That doesn't look like a backup — nothing was changed."); return; }
    if (!data || !Array.isArray(data.history)) { alert("That doesn't look like a backup — nothing was changed."); return; }
    if (!confirm(`Restore ${data.history.length} matches? The scores currently on this iPad will be replaced.`)) return;
    save.history = data.history;
    if (data.progress) save.progress = data.progress;
    if (typeof data.goalsScored === 'number') save.goalsScored = data.goalsScored;
    if (typeof data.streak === 'number') save.streak = data.streak;
    if (data.mastery && WAC.masteryMigrate) save.mastery = WAC.masteryMigrate(data.mastery);
    persist(); refreshHeader(); showHistory();
  }

  function playAgain() { $('summaryModal').classList.add('hidden'); pendingSubject = save.subject; pendingLevel = save.level; startMatch(); }
  function endMatch() { recordPartial(); game = null; $('gameScreen').classList.add('hidden'); $('startScreen').classList.remove('hidden'); pendingSubject = save.subject; pendingLevel = save.level; renderMenu(); refreshHeader(); }

  // ---------------- "am I running the latest?" ----------------
  // The footer build number answers this, but only if you already know what the newest
  // number IS. So the app asks the server itself: version.json is fetched with no-store
  // (bypassing every cache, including the service worker's), and its build is compared
  // with the one stamped into this page. Offline, the fetch simply fails and nothing is
  // shown — being offline is normal here, not a problem to report.
  function runningBuild() {
    const m = ($('buildStamp') && $('buildStamp').textContent || '').match(/(\d+)/);
    return m ? Number(m[1]) : null;
  }
  async function latestBuild() {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('no version file');
    return Number((await r.json()).build);
  }
  async function checkForUpdate(loud) {
    const mine = runningBuild();
    let latest;
    try { latest = await latestBuild(); }
    catch (e) {
      if (loud) showBuildNote(navigator.onLine ? "Couldn't check just now — try again in a moment." : 'Offline, so nothing to check. The app works fine like this.');
      return;
    }
    if (!mine || !latest) return;
    if (latest > mine) {
      $('updateMsg').textContent = `A newer version is ready (build ${latest} — you have ${mine}).`;
      $('updateBar').classList.remove('hidden');
    } else if (loud) {
      showBuildNote(`Up to date — this is build ${mine}, the newest there is. ✓`);
    }
  }
  function showBuildNote(text) {
    $('updateMsg').textContent = text;
    $('updateBar').classList.remove('hidden');
    $('updateBtn').classList.add('hidden');
    setTimeout(() => { $('updateBar').classList.add('hidden'); $('updateBtn').classList.remove('hidden'); }, 6000);
  }
  // Clears the code caches and reloads. Scores and history live in localStorage, which
  // this deliberately does NOT touch.
  async function applyUpdate() {
    $('updateMsg').textContent = 'Updating…';
    try {
      if (navigator.serviceWorker) {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const r of regs) await r.unregister();
      }
      if (window.caches) {
        const keys = await caches.keys();
        for (const k of keys) await caches.delete(k);
      }
    } catch (e) { /* clearing is best-effort; the reload below still helps */ }
    location.reload();
  }

  // ---------------- confetti ----------------
  const cv = $('confettiCanvas'); const ctx2 = cv.getContext('2d');
  let parts = [], rafOn = false;
  function sizeCanvas() { cv.width = innerWidth; cv.height = innerHeight; }
  function confetti() {
    sizeCanvas();
    const colors = [save.team.c1, save.team.c2, '#ffffff', '#ff5252', '#4da3ff'];
    for (let i = 0; i < 90; i++) parts.push({ x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight / 3, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 12 - 3, s: Math.random() * 7 + 4, c: colors[i % colors.length], r: Math.random() * 6, a: 1 });
    if (!rafOn) { rafOn = true; requestAnimationFrame(drawConfetti); }
  }
  function drawConfetti() {
    ctx2.clearRect(0, 0, cv.width, cv.height);
    parts.forEach((p) => { p.vy += 0.4; p.x += p.vx; p.y += p.vy; p.r += 0.1; p.a -= 0.008; ctx2.globalAlpha = Math.max(0, p.a); ctx2.fillStyle = p.c; ctx2.save(); ctx2.translate(p.x, p.y); ctx2.rotate(p.r); ctx2.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx2.restore(); });
    parts = parts.filter((p) => p.a > 0 && p.y < cv.height + 20);
    if (parts.length) requestAnimationFrame(drawConfetti); else { ctx2.clearRect(0, 0, cv.width, cv.height); rafOn = false; }
  }
  window.addEventListener('resize', sizeCanvas);

  // ---------------- wire up ----------------
  function init() {
    applyTeam(); refreshHeader(); glossSetup();
    // The year buttons on the landing screen, and the way back to it.
    document.querySelectorAll('.year-card[data-year]').forEach((btn) => {
      btn.onclick = () => {
        const y = Number(btn.getAttribute('data-year'));
        // Years 2 and 4 are separate apps rather than sets of topic tiles. The choice is
        // remembered all the same, so the iPad each lives on opens straight to it.
        if (SEPARATE_APP[y]) { save.year = y; persist(); location.href = SEPARATE_APP[y]; return; }
        enterYear(y);
      };
    });
    $('yearBtn').onclick = showYearScreen;
    $('homeBtn').onclick = goHome;
    // A save that already knows its year goes straight to the menu; only a brand-new
    // one, or someone arriving from a separate app's back arrow (#year), is asked the question.
    if (location.hash === '#year') { renderMenu(); showYearScreen(); history.replaceState(null, '', location.pathname); }
    else if (SEPARATE_APP[save.year]) { location.replace(SEPARATE_APP[save.year]); return; }
    else if (save.year) enterYear(save.year);
    else { renderMenu(); showYearScreen(); }
    $('kickoffBtn').onclick = startMatch;
    $('historyBtn').onclick = showHistory;
    $('buildStamp').onclick = () => checkForUpdate(true);
    $('updateBtn').onclick = applyUpdate;
    $('updateLater').onclick = () => $('updateBar').classList.add('hidden');
    checkForUpdate(false);          // quiet check on every open
    $('historyBackBtn').onclick = hideHistory;
    $('emailWeekBtn').onclick = emailWeek;
    $('copyBackupBtn').onclick = copyBackup;
    $('restoreBtn').onclick = restoreBackup;
    $('btnCheck').onclick = checkStep;
    $('btnBack').onclick = backspaceToken;
    $('btnClear').onclick = () => { $('lineInput').value = ''; };
    $('lineInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') checkStep(); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !game || $('gameScreen').classList.contains('hidden')) return;
      if (document.activeElement === $('lineInput')) return;      // its own handler deals with it
      // Solved the problem? Enter means "on to the next one" — which is what the child is
      // reaching for anyway. Disabling lineInput blurs it, so we land here rather than above.
      const next = $('nextBtn');
      if (!next.classList.contains('hidden')) { next.click(); return; }
      const step = curStep();
      if (step && stepMode(step) !== 'build') checkStep();
    });
    $('btnHint').onclick = () => { const step = curStep(); if (step) markHelped(); if (step) showFeedback('info', 'Hint 💡', examHelp(helpG(mathHTML(step.hint)))); };
    $('btnWhy').onclick = () => { const step = curStep(); if (!step) return; markHelped(); let body = mathHTML(step.why); if (save.longWay && step.longWay) body += `<pre>${mathHTML(step.longWay)}</pre>`; showFeedback('info', 'Why does this work? 🤔', examHelp(helpG(body))); };
    $('btnLong').onclick = () => { const step = curStep(); if (!step) return; markHelped(); save.longWay = true; persist(); showFeedback('info', 'The long way 🧮', examHelp(helpG(`<pre>${mathHTML(step.longWay || step.hint)}</pre>`))); };
    $('nextBtn').onclick = nextProblem;
    $('quitBtn').onclick = endMatch;
    $('playAgainBtn').onclick = playAgain;
    $('muteBtn').onclick = () => { save.muted = !save.muted; persist(); refreshHeader(); };
    $('teamC1').oninput = (e) => document.documentElement.style.setProperty('--team1', e.target.value);
    $('teamC2').oninput = (e) => document.documentElement.style.setProperty('--team2', e.target.value);
  }
  init();
})();
