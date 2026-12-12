# World Maths Cup ⚽🏆

A friendly football-themed maths trainer that works **one small step at a time**, with
hints, a "why does this work?" explanation, and the "long way" whenever you're stuck.
Made by **the Al Falasi brothers** (Year 6 → Year 7).

## Choosing a year

**The crest is the home button.** Tapping ⚽ **WORLD MATHS CUP** at the top left goes
back to the menu **for the year you are already in** — never to the year chooser. From
inside a match it asks first, because the crest is easy to catch by accident; saying yes
ends the match the same way the "End match" button does, so how far he got is still
recorded in his history.

The app opens on a **year chooser**: Year 4, Year 6 or Year 7. The choice is remembered, so it
is only asked once — after that it goes straight to the menu, and **🎓 change year** on
the menu brings the chooser back.

Only the chosen year's tiles are shown. **Scores, streaks and history are deliberately
NOT split by year** — it is the same child, and moving up a year should not wipe his
record.

### Year 7 (KS3) — Adding & Subtracting Mixed Numbers

Built from two sources, deliberately: the homework itself — a Dr Frost exercise,
*"Adding and Subtracting Mixed Numbers with the Same Denominator"* — plus photos of the
online questions set alongside it, and **Section 5 of the CGP Foundation book** for the
parts of the KS3 unit the homework does not reach.

Where each level came from:

| Source | Levels |
| --- | --- |
| Dr Frost sheet, Q2–Q4 | mixed numbers, same denominator · adding with carrying · subtracting with borrowing |
| Photos of the online questions | different denominators |
| His own written work (`42/16 = 2 5/8`) | improper → mixed, simplest form |
| CGP Section 5 | mixed ↔ improper · spot the odd one out · multiply · reciprocals & dividing |

**One departure from the sheet, on purpose.** Dr Frost interleaves carrying with
non-carrying (Q2 has both) and borrowing with non-borrowing (Q4 has both). Here they are
separate levels. Interleaving is better for testing; separating is better for
diagnosing — a low score on "adding with carrying" while "mixed numbers, same
denominator" stays clean says exactly where the problem is.

Not built yet: the sheet's **Q5 pyramid puzzles** ("the number in each box is the sum of
the two below it"), and the **three-term** questions from the phone photos
(`3 1/3 + 38/30 − 17/15`).

| Level | What it drills |
| --- | --- |
| Mixed ↔ improper | both directions, plus spotting which of three forms is the odd one out |
| Improper → mixed, simplest form | `42/16 = 2 5/8` — simplify, then split off the wholes |
| Mixed numbers, same denominator | `1 2/9 + 2 3/9`, and top-heavy pairs like `62/12 − 49/12` |
| Adding with carrying | `8 5/12 + 4 11/12` — the fractions make another whole |
| A whole take a fraction | `1 − 7/10`, `7 − 8/15` — the rename *is* the lesson |
| Subtracting with borrowing | `9 7/13 − 3 8/13`, simplifying when it is needed |
| Borrow or not? You decide | half need one, half don't — noticing is the skill |
| Different denominators | `3 2/15 + 6/5`, `3 15/22 − 5/2` |
| Multiply & divide | multiplying mixed numbers, reciprocals, dividing by a fraction |
| **Equivalent fractions** (CGP 5.1) | the missing number: `1/5 = ?/20`, `12/30 = 4/b` |
| **Lowest terms, step by step** (CGP 5.1) | cancel one common factor at a time; "express 20 as a fraction of 100" |
| **Ordering fractions** (CGP 5.3) | common denominator first, compare numerators, write them back |
| **What fraction is left?** (CGP 5.4) | "½ walk, ⅕ catch the bus, the rest come by car" |
| **Multiplying fractions** (CGP 5.5) | × a unit fraction is ÷, whole × fraction, "3/5 of 20", fraction × fraction |
| **Fractions ↔ decimals** (CGP 5.6) | via 10, 100, 1000; terminating or recurring; decimal back to a fraction |
| **Quick paper** 🔥 and **Exam 1 to 6** 🎓 | every level with the scaffolding removed: see *The exam format* below |

### 🎓 The exam format (builds 57 and 58)

An exam is **20 questions + 2 bonus problems**, the same shape in every topic that adopts it:

- **20 questions in order of difficulty.** Question 1 is the gentlest technique of the
  topic, question 20 the hardest. Every one is bare: the question whole, one answer, no
  walk-through.
- **2 bonus problem-solving questions**, asked last and marked on their own line, so the
  mark out of 20 means the same on every paper.
- **Six shadow papers per topic, fresh numbers at every sitting.** A paper can be sat as
  often as you like and never learnt by heart. The six share the blueprint and differ in
  their bonus problems. (`examPaper` still takes an optional `seed` for a fixed paper,
  for a printed mock.)
- **Marked like an exam.** A question counts only if it is right first time with no
  help. Hint, Why and the long way still open (a stuck child should finish the question)
  but the question then stops counting, and the screen says so. The result reads
  `18 / 20`, `★ Bonus 2 / 2`, `Go back over: Q3, Q5`.

The engine is `examPaper({ seed, main, bonus, bare })` in `src/unaided.js`. A topic adopts
the format by supplying 20 generators in order and 2 problem generators, and listing
`EXAM(key, k, paper, group)` levels in `src/problems.js`; the app reads the level's `len`
and `exam` fields and needs no other change. `node test/test-exam.js` checks the shape,
that a second sitting is a different paper, and recomputes every answer with exact
fractions from the words of the question.

**Year 7 fractions is the first topic on it**, built from the five-level *Year 7 /
Fractions Practice* worksheet (`src/fracexam7.js`), which also added what the exam needs
to have been taught first:

| Level | What it is |
|---|---|
| **Mixed ± mixed, different denominators** | the worksheet's Level 3: `3 2/3 + 1 3/4`, `10 2/9 − 4 7/12`, where neither denominator divides the other |
| **Advanced × and ÷: the worksheet, Q1–Q8 (+2)** | the worksheet's Level 4 in its own order, then two more like it |
| **Advanced × and ÷: new numbers** | mixed × fraction, mixed ÷ fraction, mixed × mixed, mixed ÷ mixed, with a *cancel before you multiply* step whenever it saves work (`6 3/7 × 2 5/12` is `15/7 × 29/4`, not `1305/84`) |
| **Problems 1–10: one calculation** | choose the calculation, then do it: totals, what is left, a fraction of an amount, laps, sharing, recipes, area, pieces, the rest, how much further |
| **Problems 11–20: two steps** | three terms, brackets, target minus total, panels plus a gate, perimeter, bag minus loaves, share a total, complete pieces, the rest of an amount, the chess-points puzzle |
| **Problems 21–30: find the original** (build 59) | the school's Topic 1, LI4: the part is known and the whole is wanted. A fraction of a number, money spent, pages read, then the amount that is LEFT (turn the fraction round first), an increase (6/5 of the original), and two fractions gone with a number left |
| **Quick paper: 10 mixed questions** | the old Exam Practice paper, now drawing on every level above |
| **Exam 1 to Exam 6** | the format above |

A word problem is never met for the first time in an exam: every kind of bonus question
is one of the twenty guided problems with its steps removed.

**Five lessons and a drill drawer (build 58).** The tile had grown to 28 buttons, one per
sub-skill. The steps inside a question are still one move each; it was the *menu* that
was cut too fine. It now shows fourteen:

| On the menu | What it holds |
|---|---|
| **Lesson 1** equivalent, simplify, order, decimals | ten questions climbing through the four |
| **Lesson 2** mixed ↔ improper | both directions, lowest terms, the odd one out |
| **Lesson 3** adding, with carrying | same denominator → carrying → different denominators |
| **Lesson 4** subtracting, with borrowing | a whole take a fraction → borrowing → different denominators |
| **Lesson 5** multiplying and dividing | fraction of an amount → mixed × and ÷ → the worksheet's Level 4 |
| **Problems 1–10**, **Problems 11–20** | the guided problems |
| **Quick paper**, **Exam 1 to 6** | no steps |

All eighteen single-skill levels are still there under **🔧 Drill one skill**, a drawer
at the foot of the list, for when an exam's "go back over" points at one weakness.
A level joins the drawer with `drill: true`; a lesson is `LESSON(id, group, name, badge,
[ten generators in order])` in `src/problems.js`.

**Year 7 algebra (build 60)** is the school's Topic 2, and the third topic on the exam
format. `src/algebra7.js` adds what Year 7 asks beyond the Year 6 tile: simplifying products
(`3a × 4b`), expressions from sentences including the back-to-front ones, substitution with
one letter, with powers (`mn²`), and into real formulas (`v = u + at`, `s = ut + ½at²`).
The tile has three lessons (one per learning intention), ten guided problems, six exams and
a drill drawer. A one-term like-terms answer is chosen, a two-term one is built from cards
and accepted in either order. `test/test-algebra7.js` checks every answer by putting numbers
in for the letters.

**Year 7 sequences (build 61)** is the school's Topic 4, in `src/sequences7.js`. It covers
what the class book and revision sheets ask: continuing a sequence (linear, below zero,
decimals, Fibonacci-type, triangular, geometric), missing terms, the four types, square,
cube and triangular numbers, terms from an nth term (including `100 − 3n` and rules with
`n²`), finding the nth term, "which term is 41?", "is 97 in the sequence?" and stick
patterns drawn as SVG. The nth term follows the book's method (difference, times table
underneath, what turns one into the other), and that last question is a step of its own
because the usual slip is its sign: `5n + 3` for 2, 7, 12, 17. The final answer is built
from cards with both signs on the table, or typed, and `1 + 5n` and `13 − 3n` are accepted.
Five lessons, ten guided problems, six exams, a drill drawer. `test/test-sequences7.js`
works every answer out a second way, and counts the sticks the drawing code draws.

**Year 7 linear equations (build 62).** Topic 7 as its own tile (`src/equations7.js`): five lessons (one step, two steps, brackets and checking, unknowns on both sides, forming equations), ten guided problems, six exams of 20 + 2, and sixteen drills. Solving follows the balance method: every step names the move made to both sides and asks what the number side becomes. Forming equations starts from two angles on parallel lines (the drawings come from `geometry7.js`), then perimeters, equal sides and word problems. `test/test-equations7.js` puts every answer back into the printed equation.

**Typed answers and the textbook audit (build 63).** In the equations and sequences exams a question whose answer is a number is now typed on a number pad instead of picked from four options (`typedFrom` in `src/unaided.js`, switched on with `typed: true` in `examPaper`). A wrong entry is refused without showing the answer. The equations tile gained the textbook kinds it lacked: `15 − x = 7`, negative coefficients, decimal answers, `3x/4 = 6`, `x/3 = 7 − 2x`, a rectangle with both sides as expressions, regular polygons, and "three times as many" word problems.

**Year 7 number (build 64).** Topic 6 as its own tile (`src/number7.js`): five lessons (factors, multiples and primes; divisibility rules; prime factor trees; HCF and LCM by lists and by Venn diagram; real-world problems), ten guided problems, six exams of 20 + 2 with typed answers, and sixteen drills. Factor trees and Venn diagrams are drawn in SVG. Every word problem starts by asking which of HCF and LCM the story needs. `test/test-number7.js` works every answer out again by trial division and counting up, and reads the drawings back to check that they fit the numbers.

**Year 7 estimation (build 65).** Topic 3 as its own tile (`src/estimation7.js`): five lessons (significant figures in whole numbers, then in decimals; estimating a calculation; checking with an estimate; worded problems), ten guided problems, six exams of 20 + 2 with typed answers, and sixteen drills. Rounding follows the class method in four moves: where the figures start, where the line goes, what the next digit does, how the answer is written. Numbers are rounded as strings of digits, so 2.675 to 3 s.f. is 2.68 and 4.96 to 2 s.f. is 5.0. `test/test-estimation7.js` redoes every rounding with whole-number arithmetic and checks each verdict against the exact value.

**No options in the exams (build 66).** The school paper offers nothing to choose from, so the Year 7 exams no longer do either. `typedFrom` in `src/unaided.js` now marks five kinds of typed answer: numbers (also `74°` and `x = 15`), fractions and mixed numbers (`3/4`, `2 3/4`), lists (factors in any order, ordered fractions in the order asked), prime products in index form, and algebra (`3x + 2`, `23 − 4n`, `C = 5h + 25`), which is compared term by term so any correct order passes. The fractions and algebra exams used answer cards before this, and the cards were the answer cut into pieces. A wrong entry is never answered with the right one; a right value in the wrong form is told what is wrong with the form (cancel it down, collect like terms, write it in index form, drop the × sign). Each kind gets its own key pad with only the keys it needs. What still shows options is what only a person can mark: a sentence or verdict, the name of a sequence type, an angle label read off a diagram, and "which of these" questions. Typed share of exam answers: fractions 99%, algebra 96%, sequences 85%, estimation 86%, equations 95%, number 100%, angles 70%. Guided lessons keep their options, because there each wrong option is a known slip with its own correction. `test/test-typed.js` holds the marking to account.

**Textbook audit of number and estimation (build 67).** With no more class papers to work from, the CGP Foundation sections S04 (Multiples and Factors) and S02 (Approximations) were read against the two tiles, and the reachable part of the Higher book against both. Added to the number tile: factors in a context (every possible number in an equal row), list every multiple in a range, list every common multiple below a limit, an LCM story with numbers that share no factor (the answer is their product), and a two-step HCF story (how many plates altogether). Added to estimation: the decimal point has been left out of a product, use an estimate to put it back. All six are in lessons, drills and exams, and their exam answers are typed. Not built, by choice: bounds and error intervals, truncation, rounding to decimal places, and finding a pair of numbers from its HCF and LCM, which sit outside the class topic list.

**Expanding brackets, from the class book (build 67).** A page-by-page audit of the class exercise book against all seven tiles found one whole lesson block the algebra tile lacked: expanding a single bracket, then expand and simplify (three lessons in the book, two of the six questions on the class algebra test). It was missing because the tile was first built from the school's topic list, which names only notation, like terms and substitution. `algExpand` (number outside, negative outside, a letter outside, a term such as 3x outside, plus area and perimeter of a rectangle with an expression for its length) and `algExpandSimplify` (two brackets added, two subtracted, a number minus a bracket, two letters) now make Lesson 4, two drills, three of the twenty exam questions and two of the bonus questions. The wrong options are the slips marked in the book: only the first term multiplied, the outside added to the second term, and a minus sign that reaches only the first term. The tests check every expansion by putting numbers in for the letters.

**The rest of the class-book audit, and Quadrilaterals exams (build 68).** Four more gaps from the same audit are closed. Substitution now covers a negative squared and a negative inside a product (`algSubNeg`: x² + c, kx², ax − by², kabc), because (−4)² = 16 is corrected in red in the book; it sits in lesson 3, the negatives drill and the even-numbered exams. Sequences open with building the first five terms from a first term and a term-to-term rule (`seqGenerate`: add, subtract, crossing zero, decimals, multiply), answered as a typed list; the list key pad gains a decimal point when the answer needs one. Angles gain a reflex angle that must be taken from 360° before F, Z or C applies (`parReflex`), and quadrilaterals gain the plain and right-angled trapezium. The equations tile has a version of the two-expression angle question that does not stop at x but asks for the size of the marked angle (`eqAngleSize`). Quadrilaterals, the one tile without exams, now has six of 20 + 2. Because an exam shows a question without its steps, the questions whose real ask lived in a step (lines of symmetry, order of rotation, the statement to judge, the clues) are reworded for the exam so each stands alone; about half the answers there are typed numbers and half are shape names chosen from the full list.

**Mixed papers (build 69).** A school exam does not announce its topic, and until now every exam in the app did. The new tile *Mixed papers: all seven topics* holds six papers of 20 + 2 that draw whole questions out of freshly built topic exams: 3 fractions, 4 algebra, 2 estimation, 3 sequences, 2 angles, 1 quadrilaterals, 2 number, 3 equations, plus two bonus problems from two different topics. A topic exam climbs from slot 1 to slot 20, so the slot a question came from serves as its difficulty and the mixed paper is sorted by it, with neighbours from one topic pulled apart. Every question arrives already stripped of its steps, typed where it can be, and tested in its own topic; `test/test-mixed.js` checks the paper itself (length, spread, no repeats, bonus topics, fresh at each sitting). The same build adds the last gap from the class-book audit: substitution where the letter stands for a fraction (`algSubFrac`: 12x + 5 with x = 3/4, 8xy, x² with x = 1/3), as a drill and in algebra exams 3 and 6.

**Shape names are written, not chosen (build 70).** In the Quadrilaterals exams, and wherever those questions appear in a mixed paper, the name of a shape is typed on the keyboard (`typeWord`, kind `word` in `src/unaided.js`). Capitals and a leading "a" are forgiven; spelling is not. A near miss of any known shape name gets "check the spelling", a correctly spelt wrong shape gets "not that shape", and neither message says which name is right. Always, sometimes, never and true or false stay as choices, as they are on paper. Typed answers in that tile rise from 55% to 82%.

**Fixes found while sitting the papers (build 71).** The summary of a mixed paper now shows the score per topic and names the two weakest to revise first; each question carries the topic it came from. On the parallel-line drawings, a wide label such as (8x − 47)° used to be centred on the angle's bisector, so it could lie across the corner, sit between two arcs with no clear owner, or run off the edge. It now starts just outside its own arc and runs away from the corner, is kept inside the drawing, and shows its brackets. The answer box also turns off iOS autocorrect, so a typed shape name is not rewritten. A sweep of every Year 7 level (25 sittings each) for broken text, repeated options and sign slips found nothing else.

Fractions gained the last two things on the school's list in the same build: reciprocals
(of a fraction, a whole number, a mixed number) and division where one side is a whole number.

**Year 7 angles is the second topic on the format** (build 58): six exams built from the
tile's own guided levels, notation first and the algebra last. That topic has no word
problems, so its two bonus questions are the multi-step ones: a chain of facts through
a triangle, or an equation. An angle exam asks for the angle, not the written reason.

**Checked against the CGP book's Section 5 (Fractions)**, now readable from the family's Drive:
the six bold rows above are the parts of the section the tile did not reach, added as 16 levels
in four groups (basics, mixed numbers, adding and subtracting, multiply/divide/decimals).
`node test/test-fractions7.js` recomputes every one of their answers with exact fractions.

The original ten levels were ordered by difficulty and measured rather than assumed — step counts climb
1 → 6 across the ladder. Two rows carry more than one thing so the list stays short:
the odd-one-out rides inside the conversion level, and multiply shares a row with
divide. Borrowing keeps three rows of its own, because it is the lesson he is on.

Two dips in the step count are deliberate. *A whole take a fraction* is shorter than the
carrying level before it but is the gateway to borrowing and belongs beside it, and
*Exam Practice* is one step because removing the scaffolding **is** the difficulty.


**The unguided level.** Every other level walks through the method — find the common
denominator, rewrite, carry, simplify. That is how the method is learnt, but it is not
how he is asked in class, where a question arrives on its own and the first move has to
come out of his own head. A child can look fluent all the way down a guided ladder and
still stall on a bare question, because choosing where to start was never his job.
**Exam Practice** (called *No steps — just the answer* until build 56) gives the question
and asks only for the finished answer, built from cards rather than picked from a list, so
there is nothing to recognise between. Until build 56 it was one level drawing on six
adding-and-subtracting generators; it now draws on every guided level of the tile, as one quick paper and six exams, so equivalent fractions, ordering, multiplying, dividing and
decimals are examined too. Ordering, the odd one out and decimal answers keep their
options, because the answer there is a choice between things printed in the question. A
built answer with the right value in the wrong form (`7/4` for `1 3/4`, `6/8` for `3/4`) is
refused with "right value, not finished". The full worked solution stays behind the **Hint** and **Why?** buttons: help
on request, not help by default.

**Every level ends on "in its simplest form", and offers the unsimplified answer as a
choice.** That is deliberate: asked for `3 2/15 + 6/5`, he picked `4 5/15` from a list
that also held `4 1/3`. The value was right and it was still marked wrong. Choosing the
unsimplified form gets its own explanation — *"the value is right, but it is not
finished"* — rather than a generic "wrong".

The **borrowing** and **carrying** levels follow the class's method (keep the whole
numbers, borrow or carry one), **not** the CGP book's method of converting everything to
improper fractions. Where the two disagreed, the class's method won, so the app and the
exercise book do not teach two different routines.

**Fractions are drawn, not typed.** `src/mathfmt.js` turns "3 15/22" into a real stacked
fraction — numerator over denominator on a rule — everywhere it appears: the question,
every step prompt, every answer option, the solved-steps timeline, the hints and "the
long way". The vertical offset was measured in a browser rather than guessed, so the
rule lands level with the digits beside it and every rule on a line agrees, the way it
does in the exercise book.

Generators keep writing plain `3 15/22`; nothing else changed. The renderer escapes
first and only then converts digit/digit runs, so the `/` card in build steps and words
like "above/below" are untouched, and no generated string can inject markup.
`test/test-mathfmt.js` strips the markup back off ~40,000 strings from every level and
fails if any of them reads differently than before.

Still no Year 7 **Toddle unit plan** in the repo, so `test/test-curriculum.js` prints
Year 7 under **NOT CHECKED** rather than pretending to verify it, and `test-vocab.js` has
no Year 7 terms to enforce yet. The homework-plus-CGP basis above is a deliberate choice,
not a placeholder — when the plan arrives it should be checked against, and the wording
reconciled, rather than the levels being thrown away.

### Year 4 — Star Tables

**Year 4** opens a separate app, `stars.html`: a times-tables drill (×4 to ×10) with
levels, a star map, stickers and ranks. It was built on its own first and is carried in
here nearly unchanged — the maths cup's topic tiles are not used for it.

- Picking Year 4 is **remembered**, so the iPad it lives on opens straight into it. The
  **←** in its header goes back to the year chooser.
- **Progress carried over.** The first version kept its save inside Claude, where this
  site cannot reach it, so a snapshot read on 18 Sept 2026 (34,550 points, 474 stickers)
  is built in and used **only on a device that has never saved here** — it can never
  overwrite anything played since. *Reset all progress* still resets to zero.
- **No child's name in the repo.** This site and repo are public, so the page says
  *Star Tables*, not a name. The greeting ("Hi …!") uses a name typed once under **For
  grown-ups**, stored on that iPad only — the same approach as the parent email.
  `test/test-build.js` now fails if any of the children's names appears in a published
  file, `stars.html` included.

### Français Y7 — Coupe des Temps (imparfait & passé composé)

`examen-de-francais/index.html` is a separate, self-contained page (no build, no `src/`
files) for the Year 7 French exam: **imparfait vs passé composé**. It is reached from the
Year 7 menu (🇫🇷 button) and from the year chooser. Built from the class revision sheet and
the class exercise sheet.

- Each player has their own points, stars and sticker album. Names are never written into
  the repo (`test-build.js` checks this page too).
- **12 stations:** the lesson (8 interactive slides: décor vs action, signal words, imparfait
  builder, passé composé, la maison d'être, agreement with être + a "bonus 5e" note on avoir
  with a COD placed before), avoir/être au présent, ÊTRE or AVOIR goal-shooting, participes
  passés, imparfait, passé composé, agreement, **La VAR** (choose the tense, then *why*),
  choose the tense in a sentence, fill-in match reports, then two mock exams: the teacher's
  sheet word for word, and a freshly generated one.
- **Every wrong answer is diagnosed:** wrong auxiliary, missing agreement, agreement wrongly
  made with avoir, imparfait typed for passé composé (and back), right stem with wrong ending.
  A missing accent gets one free retry.
- **Rewards:** points, streaks, 1 to 3 stars per station, a mystery sticker pack at 7/10,
  special stickers for exploits, ranks from Remplaçant to Ballon d'Or, a house leaderboard.
- **Module 2, compréhension + expression écrite** (the real test format: one reading
  comprehension, one piece of writing). 22 original texts in three levels (6e to 5e, A2),
  each with 9 questions: multiple choice, true/false, a short written answer (keyword check,
  then an honest self-check against the model answer), *hunt the verbs* (tap 2 or 3 verbs of
  one tense in the text), *why this tense?*, and two verbs to conjugate with the text hidden.
  🔊 reads the text aloud, 📘 gives useful words in English. Then a writing workshop: 10
  practice subjects, sentence starters, and a live coach that colours every imparfait and
  passé composé and flags the usual slips (agreement with être, *a tombé*, *c'est* instead
  of *c'était*, *il fait*, agreement wrongly made with avoir).
- **Four mock exams (/20)** in the real format: an unseen text (not one of the 22) with ten
  questions, two of them written answers, scored /10; then an imposed writing subject scored
  /10 by the coach (2 points per ticked box). The menu shows each exam's mark.
- **Three players.** The public page says *Joueur 1/2/3*. To fill the names on a device
  without putting them in this repo, open the page once with `#noms=Name1,Name2,Name3` at
  the end of its address: the names are stored on that device and the address is cleaned.
- `node test/test-francais.js` checks the engine against hand-checked forms, the worksheet
  answers, every question bank, every tagged verb in the 22 texts, the writing coach and
  every diagnosis.

### Year 7 (KS3): Angles & Parallel Lines · Quadrilaterals

Two Year 7 tiles for Topic 5, in `src/geometry7.js`, each split into exactly two sections, as
the family asked:

- **Revision · the lesson** uses only what is in his exercise book: the notes of 17 and 19
  November (what parallel lines are; the parallelogram, rectangle, square, rhombus,
  trapezium, isosceles trapezium and kite in the notes' own words; corners lettered in order,
  `AB = 5 cm`, `∠ABC`, `AB ∥ DC`), the corresponding / alternate / co-interior card, and the
  two class worksheets (find x, stating the rule; straight line, vertically opposite and
  triangles mixed in).
- **Homework · the sheet** uses only the two Corbettmaths sheets: the real questions in order,
  step by step (Q1–Q10 and the rest), then practice "like Q…" with new numbers.

Anything taught in neither (polygons, triangle types, diagonals, the exterior angle, angle
equations, the arrowhead, regular-polygon symmetry) is off the menu. The generators stay in
the file for when the class reaches them.

Built the Maths Cup way: one small move per step (which shape, which reason, equal or 180,
then the number), and every wrong option has its own sentence. The CGP Foundation book's
Section 15 was read too; its words appear only as a reminder in the "why" text (*allied
angles* = co-interior, *opposite angles* = vertically opposite).

**Drawn to scale.** Diagrams built from numbers are accurate: the arc labelled 64° is 64°
on the screen. `node test/test-geometry7.js` measures every one, checks the rules against
the homework sheet's lettered diagram, checks that each drawn shape measures as the shape
named, and checks the clue puzzles, diagonal facts, polygon sums and algebra. It caught
two quiet errors while being written: a "general" trapezium that could come out with a
right angle, and kites that could get right angles or equal diagonals by coincidence.

**Checked against the CGP book** (CGP *Mathematics for GCSE, Foundation Level*, Section 15
"Angles and 2D Shapes", book pages 168–188). After reading it, the tiles gained what the book
teaches and they lacked: angles within a right angle (perpendicular lines), **angle facts with
algebra** (form the equation, then solve it, the book's method), isosceles triangles from a
base angle, rhombus angles and the book's kite question, **"which quadrilaterals have this
property?"**, the unknown exterior angle (exterior angles make 360°), and the symmetry of
triangles and regular polygons. The book's words sit beside the school's: *allied angles* =
co-interior, *opposite angles* = vertically opposite, *acute-angled / obtuse-angled* triangles.
The book itself is not in this repo (it is copyrighted, and the repo is public); it lives,
split one section per file, in the family's private Google Drive.

## Topics — the actual Year 6 course

The menu follows the school's **Toddle unit plans**, topic by topic. Every
"Specific understanding" the school lists has at least one level, and `T5`, `T12` and so
on are the school's own topic numbers, shown on each tile.

| | Topic | Levels |
| --- | --- | --- |
| T1 | **Numeracy** | place value · ordering · decimals and negatives |
| T2 | **Integers** · **BIDMAS** | add/subtract · multiply/divide · two-step negatives · the six-rung BIDMAS ladder |
| T3 | **HCF** · **LCM** · **Primes** | listing method, small → big pairs · spot primes, prime hunt, two prime factors, factor trees · **squares, cubes and roots** |
| T4 | **Fractions** | simplify · of an amount · add & subtract · **mixed ↔ improper** · **what fraction of…?** · multiply & divide |
| T5 | **Algebra Basics** | **notation & writing expressions · substituting numbers · substituting negatives · collecting like terms · expressions for perimeter** |
| T6 | **Coordinates** · symmetry | read · negatives · reflect · complete a shape (symmetry lives under Shape facts) |
| T7 | **Rounding** | nearest 10/100/1000 · decimal places |
| T8 | **Decimals** | × ÷ by powers of ten · add & subtract · × and ÷ decimals |
| T9 | **Equations** | one-step → two-step → x on both sides → negatives everywhere |
| T10 | **Angles** | **name & estimate, vertically opposite** · on a line/around a point · triangles · quadrilaterals & isosceles |
| T11 | **Fractions↔Decimals↔%** | fraction → decimal → % · % → fraction · order a mixed set |
| T12 | **Perimeter & Area** · **Units & Measures** | rectangles · triangles · compound shapes & backwards · **metric conversion: length, mass, then area and volume** |
| T13 | **Statistics** | mode & range · mean · median · **compare two sets by mean and range** |
| T14 | **Data & Graphs** | bar charts · awkward scales · pictograms & means · **pie charts, line graphs & frequency tables** · **Venn diagrams** |
| T15 | **Percentages** | % of an amount · any whole % (10% + 1%) · **what percentage of…?** · increase & decrease |
| T16 | **Shape facts** | sides and angles · properties of quadrilaterals · **polygons and circle parts** |
| T17 | **Volume** | **name the solid & its net** · volume of a cuboid · faces, edges & vertices · prisms & missing sides |
| — | **Problem solving** | 10 worded problems, easy → hard, in one-step pieces |

**Bold** entries are the ones built from the unit plans after an audit found the app had
drifted from the course.

### 🔥 "Exam Practice: no steps, just the answer"

Every topic has one, at the end of its ladder. It draws a question from that topic's own
levels and removes the scaffolding: the question is shown whole, and only the answer is
asked for. The full worked solution stays behind **Hint** and **Why?** — help on request,
not help by default.

The point is that being walked through a question never makes you practise the one thing
class asks for: deciding what to do first. A child can look fluent all the way down a
guided ladder and still stall on a bare question.

Three rules keep these honest, enforced by `test/test-unaided.js`:

- **one step**, never a disguised walk-through;
- **answerable standing alone** — a step with neither options nor cards is a typed
  *line*, transforming the line above it, and with those lines gone there is nothing to
  transform, so the equation questions that work that way stay guided;
- **never a coin toss** — at least three options, with exactly one accepted.

Stretch levels are left out (this asks whether the *course* stuck), and **Shape facts**
has no such level at all: every one of its levels is already a single recall question,
so there is nothing to strip.

### ⭐ Stretch levels

A handful of levels go **beyond** the Year 6 course. They are kept — they are good
practice and the boys wanted harder work — but every one is marked `STRETCH` in the menu
so nobody mistakes it for something the school has taught:

significant figures · reverse percentages · surface area · trapezium area · parallel-line
angle rules and polygon angle sums · HCF/LCM of three numbers · two-way tables · reverse
mean · midpoints · brackets in equations · and the whole **Ratio** topic, which is not a
Year 6 Toddle topic at all.

`test/test-curriculum.js` enforces this: every objective must have a level, and every
level must either map to an objective or be flagged as stretch.

### Non-calculator

Topics 7, 8, 11 and 15 are explicitly non-calculator, so the generators are constrained to
match. Percentage change goes via a simplified fraction (38/190 → 1/5 → 20%), not
`38 ÷ 190 × 100`; reverse percentages step down to the HCF (75% = £30 → 25% = £10 → £40)
rather than dividing by 1%; and decimal multiplication is capped so stripping the points
never leaves something like 41 × 55.

For the number/geometry topics you **tap the chips** that belong (some wrong ones are mixed
in). Every wrong answer gets a kind, specific explanation — never just "wrong".

At **full-time** you get statistics: your score **%**, goals, how many mistakes you fixed
before scoring, your unbeaten run, and the trickiest thing that came up, with a tip.

## Put it on the iPads (works offline — e.g. on holiday) 📱

The app is a small website, so "installing" means opening the link once and adding it to each
iPad's Home Screen. After one visit on Wi-Fi it caches itself and runs with **no internet**.

**It's already online:** **https://wippimum.github.io/maths-cup/**

That's GitHub Pages serving this folder's `main` branch, so `git push` publishes an update
(live in about 30 seconds). When you change anything, bump `CACHE = 'wac-vN'` in `sw.js`,
every `?v=N` in `index.html`, the `build N` in the footer, **and `version.json`** — all to
the same number. `node test/test-build.js` fails if they disagree.

### Am I running the latest? 🔄

**Tap the `build N` stamp in the footer.** The app asks the server directly (it fetches
`version.json` with caching switched off) and tells you one of two things:

- *"Up to date — this is build N, the newest there is. ✓"*
- *"A newer version is ready (build N — you have M)."* with an **Update now** button.

It also checks quietly every time the app opens, and only says anything when there really
is something newer. Offline it stays silent, because being offline is normal here.

**Update now** clears the service worker and its caches and reloads. It does **not** touch
`localStorage`, so streaks, progress and match history all survive — that is the whole
reason for the button rather than telling you to clear site data, which would wipe them.

**Step 2 — Add to each iPad's Home Screen (~1 minute each).**
1. On the iPad, open the link in **Safari** (must be Safari for this to work like an app).
2. Wait ~5 seconds on the start screen so it finishes downloading for offline.
3. Tap the **Share** button → scroll down → **Add to Home Screen** → **Add**.
4. A ⚽ **Maths Cup** icon appears. Tapping it opens full-screen, just like an app.

**Step 3 — Offline / travelling.**
- Once added, it works with **no internet at all**.
- Before a trip, just open it once on each iPad while on Wi-Fi so everything is cached.
- Each iPad keeps its **own** streak and progress.
- Tip: iOS can clear a web app's cache if it's untouched for many weeks — daily use keeps it,
  and opening it once right before you travel guarantees it's ready.

## How to open it (on the Mac)

**The easy way:** double-click **`index.html`**. It opens in your web browser and just works —
no internet, no login, no install. Works on a laptop or a phone.

(If your browser is fussy about opening local files, you can instead run a tiny server from
this folder: `python3 -m http.server 8000`, then visit `http://localhost:8000` — but
double-clicking `index.html` is normally all you need.)

Your streak and progress are saved **in the browser on that device** (localStorage), so it
remembers you each morning.

## How to play

1. **Pick your team** (name + two colours) and **choose your round**, then press **KICK OFF**.
2. You get an equation. Solve it **line by line, going down the page**.
3. Before each line, the app tells you which move to make. Type the line and press **Check** (or Enter).
   - ✅ Right → the ball moves toward goal and the next line unlocks.
   - 🟡 Not yet → a gentle whistle, and it tells you **exactly** which slip you made and the rule, then lets you try that line again.
   - 🔵 **One touch at a time** → if you do two things in one line (e.g. move *and* work out the numbers), it nudges you to do just the one move first. This isn't a mistake and doesn't break your streak.
4. **Tap a term** (like `+3`) before typing and it tells you where it goes and how it flips.
5. **Hint 💡** gives a bigger clue. **Why? 🤔** explains the rule. **Show the long way** reveals the "do it to both sides" version.
6. Finish the **10-equation match** for a full-time whistle, a trophy, and a summary.
7. Win **3 clean matches in a row** to get **promoted** to the next round.

### One operation per line
The app breaks every solve into the smallest steps, so you're only ever asked to do **one thing** per line:
- **`ax + b = c`** → move the number (`ax = c − b`) → work out the numbers (`ax = 4`) → divide (`x = 4/5`).
- **`ax + b = cx + d`** → move the x-term → combine the x's → move the number → work out the numbers → divide.

Working out the numbers is its own line, so an arithmetic slip (like `33 − 2 = 34`) gets caught right where it happens.

### The rounds (World Cup style)
- 🤝 **Friendly (Warm-up)** — `x + b = c`
- ⚽ **Group Stage** — `ax + b = c`
- 🥅 **Round of 16** — `ax − b = c`, answers can be negative
- 🏟️ **Quarter-final** — `ax + b = cx + d` (x on both sides)
- 🥈 **Semi-final** — everything mixed, negatives anywhere
- 🏆 **The Final** — **brackets**: `a(x + b) = c`, expand before you move anything

## Scores & history 📈

Every finished match is recorded — date, topic, level, score %, mistakes fixed, and how
long it took. Tap **📈 My scores & history** on the menu to see:

- **totals** — matches played, average score, day streak, and total time practising;
- **a month calendar** — one month at a time, laid out Monday to Sunday like a wall
  calendar, with the days they played shaded (darker green for more than one match).
  The **‹ ›** arrows step through the months; they stop at the month of the very first
  match and at the current month, so you can never wander into an empty year. Under it
  sits a line for that month: days played and matches;
- **a personal best for every topic**, showing which level the best score was set on;
- **the last 30 matches**, newest first, with a 🏆 on any perfect one.

**Unfinished matches are recorded too.** If they stop part-way — End match, closing the
tab, reloading — the match is logged with how far they got and marked ⏸️ `stopped after
N of 10`. The work counts towards **time practising** and the **day streak**, so an
afternoon of real practice never reads as "did nothing". It deliberately does *not*
count as a match played, does not move the average, and can never take a personal best:
100% off two problems is not a 100% match. Stopping before finishing a single problem
records nothing, so a mis-tap leaves no row.

**Time is practice time, not wall-clock.** The clock adds up the gaps between one action
and the next and throws away any gap longer than two minutes, and it stops entirely while
the app is in the background — so putting the iPad down mid-match doesn't inflate the total.

**✉️ Email this week home** opens Mail with a plain-text summary already written: matches,
average, time, a per-topic breakdown, and a line flagging the weakest topic of the week.
The address is asked for once and stored **on that iPad only** — it is deliberately not in
this repo, which is public.

**Where it's stored, and the one risk.** Everything lives in that device's `localStorage`,
so it works completely offline and each iPad keeps its own record. The one way to lose it is
clearing website data or moving to a new iPad, so there's **📋 Copy backup** (puts the whole
history on the clipboard to paste somewhere safe) and **↩️ Restore from backup**.

## Tests

Three Node scripts, no dependencies — run them from this folder after any change:

```
node test/test-levels.js    # every level of every subject: steps answerable, exactly one
                            # right option, every wrong option explained, ≥3 levels per topic
node test/test-truth.js     # re-derives every challenge answer independently — catches a
                            # tidy-looking step that teaches the WRONG number
node test/test-bidmas.js    # the BIDMAS ladder, checked against an independent eval
node test/test-history.js   # the match log: totals, bests, streaks, durations and the
                            # weekly email — a parent reads these numbers, so they must
                            # be right (and topic names must be escaped, not injected)
node test/test-curriculum.js # every Toddle objective has a level, and every level either
                            # maps to an objective or is flagged as stretch
node test/test-build.js     # the app is correctly assembled: every src file has a script
                            # tag AND an sw.js entry, version stamps agree, load order is
                            # sound, and no names or addresses leaked into a public repo
node test/test-fractions7.js # Year 7 fractions from CGP Section 5: every answer recomputed exactly
node test/test-geometry7.js # Year 7 geometry: every drawn angle measured against its label,
                            # the rules, shapes, clues and polygon facts checked independently
node test/test-vocab.js     # the app says what the class says: every term from the unit
                            # plans appears in text a player actually reads, and no
                            # correct-but-different synonym is used instead
```

`REPS=200 node test/test-levels.js` runs a deeper sweep (the default is 60 problems per level).

## The method (the one Mum is teaching)

When a term crosses the `=` sign, its operation **flips to the opposite**:
- `+3` becomes `−3`
- the number multiplying `x` (like the `5` in `5x`) becomes **÷** when it crosses.

Plain numbers go to the side **without** x; x-terms go to the side **with** x. The goal is
to get `x` by itself. "Flipping" is just a fast way of doing the **same thing to both sides** —
tap **Show the long way** to see both side by side.

## What's in the folder (easy to edit later)

```
index.html            the page
src/styles.css        the football / pitch look
src/fraction.js       exact fractions (no decimals — answers stay like 22/9)
src/parser.js         reads each typed line into { x, constant }
src/format.js         pretty maths display (real minus signs)
src/explanations.js   the kid-friendly mistake explanations  ← edit the wording here
src/steps.js          the solve steps + which mistake each wrong line is
src/topics*.js        the step builders for each topic (HCF, fractions, angles, …)
src/bidmas.js         BIDMAS: a tiny expression engine that reduces one step at a time
src/problems.js       the topic/level menu, random problems & football stories
src/app.js            the game: flow, streak, sounds, celebrations
```

To add or change the explanations, edit `src/explanations.js`. To add problems or stories,
edit `src/problems.js`.

Made by the Al Falasi brothers ⚽
