# THU Electrical & Electronic Engineering

The course now follows the Introduction to AI site's reading interface: white pages, purple navigation, teal experiments, a shared top navigation, and a focused topic reader. The homepage starts with a resistor experiment and a prediction about a new voltage. **Topics** opens the grouped course map; **Practice** opens the original homework engine; **Playground** opens the DC editor.

All nine learning topics have an inline experiment. Each topic connects a concept, a formula, an experiment, a worked example, a quick check and related homework. Answers, assistance state and experiment settings survive navigation and reloads. A Continue link returns to the last topic, and **Read the full course** puts all topics on one page. Existing homework and editor storage keys are preserved.

HW03 supports one question at a time, Previous/Next navigation, a full-question view, and paged worked calculations. The main homework count includes independent HW03 checks. HW03 remains official-only; randomized practice and worksheet generation cover HW01–02.

Run `npm ci` then `npm run test:interface` for DOM integration checks covering the homepage, legacy routes, topic experiments, saved answers, HW03 and editor initialization. These supplement the independent numerical checks below; they do not replace rendered desktop/mobile or print QA. JavaScript dependencies are used only for testing, never by the published site.

Independent course-practice website for Electrical and Electronic Engineering homework 1–3, course 10220074 (section 0), instructor Luo Haiyun. Instructor information comes from the introductory lecture slides; Wang Peng is listed separately as the experiments supervisor.

[Live website](https://LenniAConrad.github.io/thu-electrical-electronic-engineering/) · [GitHub repository](https://github.com/LenniAConrad/thu-electrical-electronic-engineering)

Open `index.html` directly in a browser, or run `./start.sh` and visit http://localhost:8765. No package installation or internet connection is needed. Progress is stored in the browser; use the same URL/browser to retain it. `Try again` clears the current attempt, while `Reset` clears all progress after confirmation.

## Coverage

**Official homework** keeps the official values. **Random practice** creates repeatable variations with tidy component values and the same solving procedure; **New numbers** starts another variation. Each mode saves its own progress and drafts. Random exercise links include the seed so the same numbers can be revisited.

**Step by step** adds intermediate calculations, source conversions, source-deactivation diagrams, and equivalent circuits. **Just the answer** checks the final results directly. Answer inputs beside or below each diagram stay synchronized with the answer form. Focusing an input highlights its circuit location without covering labels or symbols. **Given circuit** shows the starting circuit during an intermediate step. Diagrams use the full content width, can be enlarged, and scroll within their card on narrow screens so labels remain legible.

25 cards cover all 19 original questions. The four subparts of 1.5 and 1.6 are separate cards. Source conversions check magnitude, polarity/direction, resistance, and the reason an ideal source cannot be converted. 1.18 checks five independent branch equations. 2.1 draws the phasors from the entered RMS values and angles. 2.2 builds the three sine-form instantaneous expressions.

Source sheets: `HW01_EET.pdf` and `HW02_EET_luo.docx` (not included in this repository). Homework 1 answers were checked against `HW_01_Solutions (1)--71569e098d.pdf`. Homework 2 numerical answers were independently derived using KCL and Thévenin equivalents. `verify_math.py` records the independent checks.

**Source issue, HW2 1.21:** the prompt asks for current I but repeats 1.18's symbolic diagram (captioned P1.19), provides no component values, and has no single I label. The app preserves that network and explicitly labels the source issue. It checks the two node equations and expressions for all five labelled branch currents. A unique numerical answer cannot be supplied without a corrected question.

The random version of 1.21 explicitly supplies numerical values and checks both node potentials and all five branch currents.

The source wording is retained with mathematical symbols restored from embedded equation images and obvious punctuation/unit rendering defects cleaned up. Diagrams are redrawn as SVG with the same connectivity, values, source polarities, and current directions. For 1.18/1.21 the added A/B/reference labels identify the equation inputs. Crossing wires in 1.25 have no connection.

**Formulas** opens a compact reference for the current exercise. **All formulas** lists the 22 basic formula groups used across both homeworks. It contains formulas and short conditions, without worked numerical answers.

Random prompts retain the homework wording with substituted values. The bridge remains multiple choice, graph matching shuffles the curve positions, and 1.18 remains an equation-only task.

## Checking

Numerical inputs support fractions, arithmetic, pi, sqrt(...), scientific notation, decimal commas, and optional compatible units (e.g. `0.001 A` in an mA field). Numeric tolerance is 0.2%, phase tolerance is 0.1°, and equivalent phase angles modulo 360° are accepted. Zero answers use an absolute tolerance of 1e-8. The declared waveform convention is sine with RMS phasors.

The expression parser never uses eval. Symbolic equations are checked at twelve deterministic assignments; reordered expressions and constant multiples of a requested equation are accepted. This is a lightweight equivalence check for the specified equation rows, not a general symbolic proof engine or checker for arbitrary alternative systems of equations.

Viewing a solution marks the current attempt as assisted. Use `Try again` and solve it without revealing to record completion. There is no account or data upload.

Run `node test-checker.cjs` for checker and coverage checks, and `node test-models.cjs` for 3,000 seeded variants, original-answer parity, circuit equations, and 8,280 rendered visual steps. Browser QA uses Python with Playwright (`pip install playwright`, then `python -m playwright install chromium`); run `python test-browser.py` while the local server is running. Set `BASE_URL` to test another URL. It covers all guided steps in both modes, diagram input synchronization, wrong-answer feedback, progress, reloads, assisted attempts, mobile layouts, and offline use.

`node test-review.cjs` independently audits all 25 official cards and 100 seeds per card (2,525 models). It solves the drawn circuits by modified nodal analysis, checks source equivalents under external loads, reconstructs the complex phasors, and verifies diagram values and formula coverage. See `REVIEW.md` for the exercise-by-exercise review.

## Circuit playground

**Circuit playground** opens a separate editor for linear DC circuits. Start with a voltage divider, parallel resistors, a bridge, a current-source example, or a blank canvas. Add junctions, choose a component, then click its two terminals. Select a component to edit its value/units or switch state; choose **Apply** to recalculate. **Select / move** lets you drag junctions. A wire can be split by clicking it with the **Junction** tool. Crossings are not electrical connections unless endpoints share a junction.

Resistors, independent ideal voltage/current sources, wires and open/closed switches are supported. The first junction on a blank canvas is the ground reference; **Ground** changes it. Current is positive from the first terminal to the second; voltage-source positive polarity is at the first terminal. Results include every node voltage, branch voltage/current, and absorbed/supplied power. Click a junction to see KCL, its rearrangement and numerical substitution; click a component for Ohm's law, source constraints and power calculations. The complete coupled equations are available below the results. The solver uses [modified nodal analysis](https://qucs.sourceforge.net/tech/node14.html), with equilibrated elimination and residual checks.

**Current flow** overlays moving amber dots in the calculated conventional-current direction, including through wires and sources. Speed is proportional to current magnitude within the current circuit and is illustrative rather than physical drift speed. Negative branch currents move opposite their green reference arrows. Open/zero-current branches and invalid circuits do not animate; scaled round-off is suppressed. Pause/play, hide/show and a speed slider control the overlay. Reduced-motion preferences start it paused, and hidden tabs stop animating. Junction inspection lists incoming and outgoing currents and their totals; component inspection names the actual flow direction.

This is a DC tool, without AC/transient or semiconductor models. Floating networks, contradictory ideal sources and indeterminate ideal-source/wire loops are reported instead of displaying a solution. Up to 24 junctions and 48 components are supported. Resistors range from 1 µΩ to 1 GΩ; source limits are ±1 MV and ±1 kA. Extremely ill-conditioned networks may be rejected. Display values are rounded; calculations retain full floating-point precision.

The editor autosaves separately from homework progress. **Save circuit / Open circuit** exports and imports JSON circuit files; **Undo / Redo** also reverses example loads and deletions. It runs offline without sending the circuit anywhere.

Run `node test-circuit-solver.cjs` for independent prescribed-voltage networks, source polarity, supernodes, bridge balance, switches, wires, grounding, extreme resistances, KCL/power conservation and invalid networks. Run `python test-circuit-lab.py` with the local server to verify building/editing, equations, dragging, wire splitting, undo/redo, saving/loading, persistence, readable labels, mobile layouts and offline use. The solver test also runs before deployment.

`node test-circuit-flow.cjs` checks current direction, reference reversals, relative speed, junction balance and zero/open/invalid circuits. `python test-current-flow.py` verifies actual animation movement and speed ratios, controls, source changes, current splitting, reduced motion, mobile layout and offline use. The flow-model test also runs before deployment.

## Publishing

**Print / PDF** opens a worksheet preview for the selected homework and mode. Choose **New numbers** for another complete practice set, or reuse its sheet number to reproduce it. The current random exercise keeps its values when opening the preview; other exercises use that same sheet number. Each exercise gets an A4 page with a full-width circuit and blank answer/working space. **Include answer key** adds separate pages at the end; answers are excluded by default. Use **Print / Save PDF** and select the browser's PDF destination, with browser headers and footers turned off. Printing does not change saved progress and also works offline.

Run `python test-print.py` with Playwright and Poppler installed to check the worksheet controls, original/generated values, answer keys, reproducible sets, mobile/offline access and actual A4 PDF pagination for both homeworks and modes. Review PDFs and preview images are written to `.build/print-review`.

The site runs without a backend or build dependencies. GitHub Actions checks the question bank and builds a runtime-only artifact with `node build-site.cjs`, then publishes it to GitHub Pages on every push to `main`. The publishing source is **GitHub Actions**.

Progress is saved locally in the browser. The public website and localhost have separate browser storage; there is no account or cross-device sync. The browser key retains its original name to preserve existing local progress.

## Adding homework

The overview and homework selector come from `Course.sets()` in `course.js`. Homework 3 links to its separate official exercise reader; homework 4 is a placeholder until exercises are added; later homework numbers are discovered from the question bank automatically.

1. Add questions to `questions.js` using IDs such as `h3-1`. The homework number is derived from the ID.
2. Add the corresponding circuit SVG in `circuits.js`.
3. Add the random family and guided steps in `practice-models.js`; use `step-visuals.js` for intermediate circuits.
4. Add each exercise's formula references in `formulas.js` and a topic in `course.js`.
5. Extend the independent answer and model tests, review the source wording and diagrams, and run the browser checks before pushing.

The fixed coverage counts in the current tests intentionally require updating when a reviewed homework set is added. The independent review must explicitly cover every new exercise family.

The homework material belongs to its respective authors. This is an independent study tool, not an official Tsinghua University website.

`python test-visuals.py` checks 938 official/random diagram states for overlapping labels, arrowheads, and clipped text. It also checks six viewport widths, focus highlights, the enlarged mobile diagram, and coincident phasors. Diagram text stays at its native readable size; narrow screens scroll the drawing while keeping answer inputs visible.

## Exercise playgrounds

Every exercise has **Open in playground**, carrying its official values or exact random seed into an editable diagram. The DC editor supports all circuit exercises, including all four characteristic subcircuits, test loads for open terminals, and the homework switch. Click a component to change its value, or a junction for KCL and current flow. **Reset exercise values** restores the imported model. Exercise copies leave saved custom circuits and homework answers unchanged; use **Save circuit** to keep an edited copy.

Adaptations are stated above the drawing: boundary current sources close the fragment in HW1 question 1; illustrative component values realize the current-only KCL problem; symbolic networks receive example values; the black box uses its derived Thévenin equivalent; and unknown/open loads receive labeled test values. No internal black-box topology is asserted. The two AC exercises open a phasor/waveform playground with editable givens, phase comparison, and a time slider. They are not modeled as DC circuits.

`node test-exercise-playgrounds.cjs` checks 2,828 official/seeded exercise and subcircuit models against homework quantities, loaded equivalents, switch states, and AC reconstruction. `python test-exercise-playgrounds.py` checks every link in both modes, diagram labels/arrows, editing/reset, saved circuit isolation, AC controls, offline use, and narrow layouts. New exercises also need an adapter in `exercise-playgrounds.js` and matching tests.

## Foundations, HW03 and typeset equations (2026-10-09)

`learn.html` adds nine short topics: Ohm’s law, KCL, Thévenin, reading sine waves, phasors, inductors, capacitors, series impedance and AC power. Each follows concept → small worked example → independent quick check → related homework. Hints and explanations are separate; an assisted answer does not earn a new independent pass. The inductor/capacitor topics include a time slider and normalized voltage/current waveforms. Progress uses `eee-foundations-v1`, independently of existing homework progress.

`hw3.html` covers official exercises 1.14, 1.16, optional 1.17, 2.3, 2.4 and 2.5. The latter two are marked as deferrable exactly as the source sheet states. It includes redrawn circuits, numerical answer checks, worked steps and the 2.4 solution phasor diagram. The drawing itself is checked by the learner, not automatically graded. HW03 is official-only; randomized exercises and the existing 25-card progress remain HW01–02. HW03 uses a separate `eee-hw3-v1` storage key. The course overview and selector link to it in either mode, explicitly labelled official. No existing progress keys change.

Local KaTeX 0.16.22 assets and fonts in `assets/katex/` render the circuit playground’s generated equations, all 22 formula-reference groups, phasor formulas, foundations and HW03 solutions. No CDN connection is required. License is included. `math-render.js` translates the playground’s bounded arithmetic notation to fractions/subscripts without evaluating expressions. `checker.js` additionally accepts capacitance, inductance and apparent/reactive-power units.

`node test-hw3.cjs` independently reconstructs all three DC networks, verifies AC KVL and power identities, checks unit conversion and typesetting. Browser QA checks foundations, all HW03 forms, independent/assisted progress, desktop/mobile layouts, offline behavior and existing playgrounds. Source sheet and lecture PDFs are kept outside the published repository.

## Native lecture reader (2026-10-19)

The homepage opens `lectures.html`: nine theory/lab chapters and 60 topics with searchable prose, equations, worked examples, native SVG diagrams, calculated graphs, experiments and questions. The earlier nine foundation exercises remain at `learn.html` as supplementary practice. No slide screenshots or copied teaching images are published.

The content follows the uploaded circuit theory, DC, sinusoidal AC, AC power, harmonics, resonance/filter and laboratory decks. Repeated versions are consolidated; source references are tracked locally in `content/source-coverage.json`. Source errors are explicitly corrected under **WARNING**. The mapping records provenance rather than guaranteeing examination coverage. See `content/README.md` for editing and verification details.

The reading layout uses a white background, purple navigation and teal experiments. Reading position and controls use current-tab session storage. Navigation retains topic controls; playback starts only on request. Print lecture prepares the whole current chapter and restores the prior reader state afterward. The homepage credits Luo Haiyun with his official portrait and Tsinghua profile links; `assets/ATTRIBUTIONS.json` records the portrait source.

Run `npm run test:interface` for interface and independently reconstructed numerical examples. The native SVG diagrams were rendered and inspected with Inkscape. A connected browser was unavailable for this update, so browser layout and print pagination remain visually unverified.

## L06–L14 and timed practice (2026-12-01)

Six new chapters (31 topics) close the gap after resonance: **transients** (L06), **diodes and transistor basics** (L07–L08), **transistor amplifiers** (L09–L11), **negative feedback** (L12), **op-amp circuits** (L13) and **comparators and generators** (L14). Each topic is written natively in plain words, with new worked numbers, authored schematics and calculated plots. Nine new experiments (`analog-experiments.js`) cover RC charging, diode clipping, a Zener regulator, transistor states, Q-point distortion, feedback gain, op-amp gain, the integrator and a noisy hysteresis comparator. Conventions follow the slides: silicon diode 0.7 V, UCE(sat) ≈ 0.3 V, rbe = 300 Ω + (1 + β)·26 mV/IE, hysteresis thresholds with R1 to the reference and R2 to the output. Topics the slides mark as not tested or optional (differential amplifier, LC oscillators) get one sentence only.

**Timed practice** (`drill.html`, `drill-bank.js`, `drill.js`) gives exam-style questions with new numbers each time: 17 question types from RC/RL switching to square-wave generators, each with a circuit drawing, a "show the method" hint, per-answer marking and a worked solution. Sets run against an exam-pace clock (or relaxed, or no clock); running out of time ends the set. Answers accept units (for example `0.02 s` in an ms field) and allow 1 % (chained amplifier answers 1.5 %). Results and per-type accuracy stay in this browser under `eee-drill-v1`; a set in progress survives a reload in the tab (`eee-drill-run`). Each new topic links to its question types (`drill.html#t=rc-step,...`).

The top navigation and homepage again link to every practice area (timed practice, homework 1–2, HW03, warm-up exercises, playground); before this they were only reachable by direct URL. Existing storage keys and routes are unchanged.

`node test-analog.cjs` rebuilds every new worked example, all nine experiment models and 1,905 seeded practice questions with its own modified-nodal-analysis solver: backward-Euler transient simulation for RC/RL, piecewise diode/Zener/BJT states, finite-gain op-amps, a simulated integrator with rails, swept hysteresis comparators and a simulated square-wave oscillator. `node test-drill.cjs` checks the practice page (grading, units, tolerance, history, resume, time-out, malformed storage) and every new experiment slider at its limits. Both run in `npm run test:interface`. Desktop (1280 px) and phone (390 px) layouts were checked in headless Chromium: no horizontal page scroll and no console errors.

Known: `test-browser.py` and `test-circuit-lab.py` already failed on the previous commit (they predate the October redesign); `test-foundations.py` defaults to port 8766, so set `BASE_URL` when using `start.sh`.
