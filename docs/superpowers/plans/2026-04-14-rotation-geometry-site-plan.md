# Rotation Geometry Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone Ukrainian-language single-page site with 5 geometry rotation problems, two learning modes, local answer checking, scoring, SVG diagrams, and the three provided JPG photos.

**Architecture:** Keep all testable business logic in an ES5-compatible `logic.js` module so it can run both in the browser and under `cscript` without external dependencies. Use `script.js` only for DOM rendering, mode switching, event wiring, and updating the visible state; keep `index.html` as a minimal shell and `styles.css` as the visual system.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript (ES5-compatible for testable logic), Windows Script Host `cscript` for zero-dependency unit tests, PowerShell for smoke checks and asset copying.

---

## File Map

- `index.html`: page shell, app mount, script/style includes.
- `styles.css`: hero block, cards, progress panel, responsive layout, task/result states.
- `logic.js`: task data, accepted answers, normalization helpers, scoring helpers, SVG generators.
- `script.js`: DOM rendering, mode selection, answer submission, reset flow, summary updates.
- `tests/logic-tests.js`: zero-dependency unit tests for normalization, task order, score handling, and SVG output.
- `tests/site-smoke.ps1`: smoke checks for required files, references, assets, and core UI hooks.
- `assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg`: decorative photo for ladder task.
- `assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg`: decorative photo for ladder task.
- `assets/5402331679231250883.jpg`: decorative photo for square task.

**Source control note:** `C:\Users\ilyax\OneDrive\Desktop\dz` is not a git repository, so use the test commands and plan checkboxes as checkpoints instead of commit steps.

### Task 1: Create the zero-dependency logic test harness

**Files:**
- Create: `tests/logic-tests.js`
- Create: `logic.js`

- [ ] **Step 1: Write the failing logic tests**

```js
var tests = [];
function test(name, fn) { tests.push({ name: name, fn: fn }); }
function fail(message) { throw new Error(message); }
function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    fail(message + ' | expected: ' + expected + ' | actual: ' + actual);
  }
}
function assertContains(text, expected, message) {
  if (String(text).indexOf(expected) === -1) {
    fail(message + ' | missing: ' + expected);
  }
}
var fso = new ActiveXObject('Scripting.FileSystemObject');
var root = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName));
var logicPath = fso.BuildPath(root, 'logic.js');
if (fso.FileExists(logicPath)) {
  eval(fso.OpenTextFile(logicPath, 1).ReadAll());
}
var Logic = this.RotationSiteLogic;

test('logic module is exposed', function () {
  assertEqual(typeof Logic, 'object', 'RotationSiteLogic should exist');
});

test('buildTasks returns five tasks in ascending difficulty', function () {
  var tasks = Logic.buildTasks({
    squarePhoto: 'assets/5402331679231250883.jpg',
    ladderPhotoOne: 'assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
    ladderPhotoTwo: 'assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg'
  });
  assertEqual(tasks.length, 5, 'Task count');
  assertEqual(tasks[0].difficulty, 1, 'First difficulty');
  assertEqual(tasks[4].difficulty, 5, 'Last difficulty');
});

test('answer normalization accepts flexible numeric and time inputs', function () {
  assertEqual(Logic.normalizeAnswer(' n=90° ', 'number'), '90', 'Numeric normalization');
  assertEqual(Logic.normalizeAnswer('08:50', 'time'), '8:50', 'Time normalization');
});

test('task answer checker accepts the expected school answers', function () {
  var tasks = Logic.buildTasks({
    squarePhoto: 'assets/5402331679231250883.jpg',
    ladderPhotoOne: 'assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
    ladderPhotoTwo: 'assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg'
  });
  assertEqual(Logic.isAnswerCorrect(tasks[0], '90°'), true, 'Angle task');
  assertEqual(Logic.isAnswerCorrect(tasks[1], '8:50'), true, 'Clock task');
  assertEqual(Logic.isAnswerCorrect(tasks[3], '26 зелених, 25 червоних'), true, 'Ladder task');
});

var passed = 0;
for (var i = 0; i < tests.length; i += 1) {
  tests[i].fn();
  passed += 1;
}
WScript.Echo('PASS ' + passed + '/' + tests.length);
```

- [ ] **Step 2: Run the test file and verify the expected failure**

Run:

```powershell
cscript //nologo C:\Users\ilyax\OneDrive\Desktop\dz\tests\logic-tests.js
```

Expected: failure because `RotationSiteLogic` does not exist yet.

- [ ] **Step 3: Write the minimal `logic.js` implementation to satisfy the first test batch**

```js
(function (root) {
  function normalizeSpaces(value) {
    return String(value || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  function normalizeAnswer(value, type) {
    var text = normalizeSpaces(value).toLowerCase();
    if (type === 'number') {
      text = text.replace(/n=/g, '').replace(/°/g, '');
      return text.replace(/\s+/g, '');
    }
    if (type === 'time') {
      var parts = text.split(':');
      if (parts.length === 2) {
        return String(parseInt(parts[0], 10)) + ':' + ('0' + parseInt(parts[1], 10)).slice(-2);
      }
    }
    return text;
  }

  function buildTasks(assetPaths) {
    return [
      { id: 'angle', difficulty: 1, answerType: 'number', acceptedAnswers: ['90'], photos: [] },
      { id: 'clock', difficulty: 2, answerType: 'time', acceptedAnswers: ['8:50'], photos: [] },
      { id: 'square', difficulty: 3, answerType: 'vector', acceptedAnswers: ['(-4-4√2;-4)'], photos: [assetPaths.squarePhoto] },
      { id: 'ladder', difficulty: 4, answerType: 'pair', acceptedAnswers: ['26зелених,25червоних'], photos: [assetPaths.ladderPhotoOne, assetPaths.ladderPhotoTwo] },
      { id: 'grisha', difficulty: 5, answerType: 'point', acceptedAnswers: ['(0;-5)'], photos: [] }
    ];
  }

  function isAnswerCorrect(task, rawValue) {
    var normalized = normalizeAnswer(rawValue, task.answerType).replace(/\s+/g, '');
    for (var i = 0; i < task.acceptedAnswers.length; i += 1) {
      if (normalized === task.acceptedAnswers[i]) {
        return true;
      }
    }
    return false;
  }

  root.RotationSiteLogic = {
    buildTasks: buildTasks,
    normalizeAnswer: normalizeAnswer,
    isAnswerCorrect: isAnswerCorrect
  };
}(this));
```

- [ ] **Step 4: Run the logic tests again and verify green**

Run:

```powershell
cscript //nologo C:\Users\ilyax\OneDrive\Desktop\dz\tests\logic-tests.js
```

Expected: `PASS 4/4`

- [ ] **Step 5: Mark Task 1 complete in the plan**

Checkpoint: leave `tests/logic-tests.js` and `logic.js` in place and continue without a git commit.

### Task 2: Expand logic for scoring, solutions, and SVG diagrams

**Files:**
- Modify: `logic.js`
- Modify: `tests/logic-tests.js`

- [ ] **Step 1: Add a second failing batch of logic tests**

Append these tests to `tests/logic-tests.js` before the final runner loop:

```js
test('submitAnswer awards one point only on the first correct submission', function () {
  var tasks = Logic.buildTasks({
    squarePhoto: 'assets/5402331679231250883.jpg',
    ladderPhotoOne: 'assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
    ladderPhotoTwo: 'assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg'
  });
  var state = Logic.createInitialState(tasks);
  var first = Logic.submitAnswer(state, tasks[0], '90', 'colloquium');
  var second = Logic.submitAnswer(state, tasks[0], '90', 'colloquium');
  assertEqual(first.score, 1, 'First correct answer should add a point');
  assertEqual(second.score, 1, 'Second correct answer should not add another point');
});

test('teacher mode exposes solution metadata and colloquium mode hides it', function () {
  var tasks = Logic.buildTasks({
    squarePhoto: 'assets/5402331679231250883.jpg',
    ladderPhotoOne: 'assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
    ladderPhotoTwo: 'assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg'
  });
  var state = Logic.createInitialState(tasks);
  var teacherResult = Logic.submitAnswer(state, tasks[1], '8:50', 'teacher');
  var colloquiumResult = Logic.submitAnswer(state, tasks[1], '8:50', 'colloquium');
  assertEqual(teacherResult.showSolution, true, 'Teacher mode should show the solution');
  assertEqual(colloquiumResult.showSolution, false, 'Colloquium mode should hide the solution');
});

test('diagram builders return SVG strings with task-specific markers', function () {
  assertContains(Logic.buildDiagramMarkup('clock'), '<svg', 'Clock SVG shell');
  assertContains(Logic.buildDiagramMarkup('square'), 'C1', 'Square diagram labels');
  assertContains(Logic.buildDiagramMarkup('ladder'), 'A1', 'Ladder diagram labels');
  assertContains(Logic.buildDiagramMarkup('grisha'), 'Q(1;-1)', 'Grisha diagram labels');
});
```

- [ ] **Step 2: Run the logic tests and verify red**

Run:

```powershell
cscript //nologo C:\Users\ilyax\OneDrive\Desktop\dz\tests\logic-tests.js
```

Expected: failure because `createInitialState`, `submitAnswer`, and `buildDiagramMarkup` do not exist yet.

- [ ] **Step 3: Extend `logic.js` with state helpers, full task metadata, and SVG generators**

Add these functions and task fields:

```js
function createInitialState(tasks) {
  var answers = {};
  for (var i = 0; i < tasks.length; i += 1) {
    answers[tasks[i].id] = { solved: false, checked: false };
  }
  return { score: 0, checkedCount: 0, answers: answers };
}

function submitAnswer(state, task, rawValue, mode) {
  var entry = state.answers[task.id];
  var isCorrect = isAnswerCorrect(task, rawValue);
  if (!entry.checked) {
    state.checkedCount += 1;
    entry.checked = true;
  }
  if (isCorrect && !entry.solved) {
    entry.solved = true;
    state.score += 1;
  }
  return {
    isCorrect: isCorrect,
    score: state.score,
    checkedCount: state.checkedCount,
    showSolution: mode === 'teacher',
    correctAnswer: task.correctAnswer,
    solutionHtml: task.solutionHtml
  };
}

function buildDiagramMarkup(kind) {
  var diagrams = {
    clock: '<svg viewBox="0 0 320 180" aria-label="Годинник"><text x="20" y="30">15:30</text><text x="200" y="30">8:50</text></svg>',
    square: '<svg viewBox="0 0 320 220" aria-label="Квадрат"><text x="220" y="60">C1</text></svg>',
    ladder: '<svg viewBox="0 0 320 240" aria-label="Драбина"><text x="30" y="40">A1</text><text x="200" y="200">B2</text></svg>',
    grisha: '<svg viewBox="0 0 320 240" aria-label="Гриша"><text x="30" y="30">Q(1;-1)</text></svg>'
  };
  return diagrams[kind] || '';
}
```

Also extend each task in `buildTasks(...)` with:

```js
promptHtml
formatHint
correctAnswer
solutionHtml
diagramKey
```

Populate the exact school answers from the approved spec:

- task `angle`: correct answer `90°`
- task `clock`: correct answer `8:50`
- task `square`: correct answer `(-4-4√2; -4)`
- task `ladder`: correct answer `26 зелених, 25 червоних`
- task `grisha`: correct answer `(0; -5)`

- [ ] **Step 4: Re-run the logic tests and verify green**

Run:

```powershell
cscript //nologo C:\Users\ilyax\OneDrive\Desktop\dz\tests\logic-tests.js
```

Expected: `PASS 7/7`

- [ ] **Step 5: Mark Task 2 complete in the plan**

Checkpoint: keep `logic.js` as the single source of truth for task text, accepted answers, solutions, and diagram markup.

### Task 3: Build the HTML shell and browser renderer

**Files:**
- Create: `index.html`
- Create: `script.js`
- Create: `tests/site-smoke.ps1`

- [ ] **Step 1: Write the failing site smoke test**

```powershell
$root = 'C:\Users\ilyax\OneDrive\Desktop\dz'
$indexPath = Join-Path $root 'index.html'
$scriptPath = Join-Path $root 'script.js'

if (-not (Test-Path $indexPath)) { throw 'index.html is missing' }
if (-not (Test-Path $scriptPath)) { throw 'script.js is missing' }

$index = Get-Content -Raw $indexPath
if ($index -notmatch 'id="app"') { throw 'App mount is missing' }
if ($index -notmatch 'logic\.js') { throw 'logic.js include is missing' }
if ($index -notmatch 'script\.js') { throw 'script.js include is missing' }
if ($index -notmatch 'styles\.css') { throw 'styles.css include is missing' }

Write-Host 'PASS site shell'
```

- [ ] **Step 2: Run the smoke test and verify red**

Run:

```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\ilyax\OneDrive\Desktop\dz\tests\site-smoke.ps1
```

Expected: failure because `index.html` and `script.js` do not exist yet.

- [ ] **Step 3: Create `index.html` and `script.js` with the page shell and app renderer**

Create `index.html` with this structure:

```html
<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Поворот: 5 задач з геометрії</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div id="app"></div>
  <script src="logic.js"></script>
  <script src="script.js"></script>
</body>
</html>
```

Create `script.js` with these browser-only responsibilities:

```js
(function () {
  var app = document.getElementById('app');
  var assetPaths = {
    squarePhoto: 'assets/5402331679231250883.jpg',
    ladderPhotoOne: 'assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
    ladderPhotoTwo: 'assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg'
  };
  var tasks = window.RotationSiteLogic.buildTasks(assetPaths);
  var state = window.RotationSiteLogic.createInitialState(tasks);
  var mode = '';

  function render() {
    app.innerHTML = buildPageMarkup();
    bindEvents();
  }

  function buildPageMarkup() {
    return '<main class="page">' +
      buildHeroMarkup() +
      buildProgressMarkup() +
      buildTasksMarkup() +
      buildSummaryMarkup() +
      '</main>';
  }

  function buildHeroMarkup() { /* create the title, intro, and two mode buttons */ }
  function buildProgressMarkup() { /* show current mode, score, checked count */ }
  function buildTasksMarkup() { /* map over tasks and render five cards */ }
  function buildSummaryMarkup() { /* final score and reset button */ }
  function bindEvents() { /* mode buttons, check buttons, reset button */ }

  render();
}());
```

- [ ] **Step 4: Re-run the smoke test and verify green**

Run:

```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\ilyax\OneDrive\Desktop\dz\tests\site-smoke.ps1
```

Expected: `PASS site shell`

- [ ] **Step 5: Mark Task 3 complete in the plan**

Checkpoint: `index.html` loads `logic.js`, `script.js`, and the `#app` mount without a build step.

### Task 4: Wire interactions, copy assets, and apply the final visual design

**Files:**
- Create: `styles.css`
- Modify: `script.js`
- Modify: `tests/site-smoke.ps1`
- Create: `assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg`
- Create: `assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg`
- Create: `assets/5402331679231250883.jpg`

- [ ] **Step 1: Extend the smoke test so it fails until the page is fully wired**

Append these checks to `tests/site-smoke.ps1`:

```powershell
$stylePath = Join-Path $root 'styles.css'
if (-not (Test-Path $stylePath)) { throw 'styles.css is missing' }

$style = Get-Content -Raw $stylePath
if ($style -notmatch '--accent-red') { throw 'Theme variables are missing' }
if ($style -notmatch '\.task-card') { throw 'Task card styles are missing' }

$script = Get-Content -Raw $scriptPath
if ($script -notmatch 'data-mode="colloquium"') { throw 'Colloquium button wiring is missing' }
if ($script -notmatch 'data-mode="teacher"') { throw 'Teacher button wiring is missing' }
if ($script -notmatch 'Спробувати ще раз') { throw 'Reset flow is missing' }

$assets = @(
  'assets\3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
  'assets\6a0766c5-aa81-4919-ab80-9125e82d4672.jpg',
  'assets\5402331679231250883.jpg'
)

foreach ($asset in $assets) {
  if (-not (Test-Path (Join-Path $root $asset))) { throw "Missing asset: $asset" }
}

Write-Host 'PASS site wiring'
```

- [ ] **Step 2: Run the smoke test and verify red**

Run:

```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\ilyax\OneDrive\Desktop\dz\tests\site-smoke.ps1
```

Expected: failure because styles, assets, and full interaction wiring are not in place yet.

- [ ] **Step 3: Copy the JPG assets and finish the browser implementation**

Copy the photos:

```powershell
New-Item -ItemType Directory -Force -Path C:\Users\ilyax\OneDrive\Desktop\dz\assets | Out-Null
Copy-Item C:\Users\ilyax\Downloads\3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg C:\Users\ilyax\OneDrive\Desktop\dz\assets\
Copy-Item C:\Users\ilyax\Downloads\6a0766c5-aa81-4919-ab80-9125e82d4672.jpg C:\Users\ilyax\OneDrive\Desktop\dz\assets\
Copy-Item C:\Users\ilyax\Downloads\5402331679231250883.jpg C:\Users\ilyax\OneDrive\Desktop\dz\assets\
```

Finish `script.js` so each task card includes:

- difficulty badge `Складність: X/5`
- condition text
- SVG diagram from `window.RotationSiteLogic.buildDiagramMarkup(task.diagramKey)`
- decorative photo strip when `task.photos.length > 0`
- answer input with format hint
- `Перевірити` button
- result area that shows only `Правильно` / `Неправильно` in colloquium mode
- result area that also shows `Правильна відповідь` and `Розв’язок` in teacher mode

Finish `styles.css` with:

```css
:root {
  --bg: #fffaf2;
  --surface: rgba(255, 255, 255, 0.82);
  --text-main: #1f2937;
  --accent-red: #c2410c;
  --accent-green: #15803d;
  --accent-gold: #d97706;
  --line: rgba(148, 163, 184, 0.32);
}

.task-card { border-radius: 24px; padding: 1.5rem; background: var(--surface); }
.mode-button[data-active="true"] { background: var(--accent-red); color: #fff; }
.result.is-correct { color: var(--accent-green); }
.result.is-wrong { color: #b91c1c; }
```

- [ ] **Step 4: Re-run the smoke test and logic tests**

Run:

```powershell
cscript //nologo C:\Users\ilyax\OneDrive\Desktop\dz\tests\logic-tests.js
powershell -ExecutionPolicy Bypass -File C:\Users\ilyax\OneDrive\Desktop\dz\tests\site-smoke.ps1
```

Expected:

- `PASS 7/7`
- `PASS site shell`
- `PASS site wiring`

- [ ] **Step 5: Mark Task 4 complete in the plan**

Checkpoint: at this point the full page is styled, interactive, and self-contained in the local folder.

### Task 5: Final content pass and manual verification

**Files:**
- Modify: `logic.js`
- Modify: `script.js`
- Modify: `styles.css`

- [ ] **Step 1: Add one final failing test batch for answer edge cases**

Append these tests to `tests/logic-tests.js` before the final runner loop:

```js
test('vector and point answers allow spaces and punctuation variants', function () {
  var tasks = Logic.buildTasks({
    squarePhoto: 'assets/5402331679231250883.jpg',
    ladderPhotoOne: 'assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
    ladderPhotoTwo: 'assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg'
  });
  assertEqual(Logic.isAnswerCorrect(tasks[2], '(-4-4√2; -4)'), true, 'Square vector');
  assertEqual(Logic.isAnswerCorrect(tasks[4], '(0; -5)'), true, 'Grisha point');
});
```

- [ ] **Step 2: Run the logic tests and verify red if normalization is incomplete**

Run:

```powershell
cscript //nologo C:\Users\ilyax\OneDrive\Desktop\dz\tests\logic-tests.js
```

Expected: fail if punctuation normalization for vector/point answers is still incomplete.

- [ ] **Step 3: Tighten normalization and polish the visible copy**

In `logic.js`, ensure vector-like answers remove spaces consistently:

```js
if (type === 'vector' || type === 'point' || type === 'pair') {
  text = text.replace(/\s+/g, '');
  text = text.replace(/\(/g, '(').replace(/\)/g, ')');
  return text;
}
```

In `script.js`, make sure the visible copy matches the approved spec:

- mode labels: `Колоквіум`, `З вчителькою`
- result labels: `Правильно`, `Неправильно`, `Правильна відповідь`, `Розв’язок`
- footer action: `Спробувати ще раз`

- [ ] **Step 4: Run all checks and open the page manually**

Run:

```powershell
cscript //nologo C:\Users\ilyax\OneDrive\Desktop\dz\tests\logic-tests.js
powershell -ExecutionPolicy Bypass -File C:\Users\ilyax\OneDrive\Desktop\dz\tests\site-smoke.ps1
Start-Process C:\Users\ilyax\OneDrive\Desktop\dz\index.html
```

Expected:

- `PASS 8/8`
- `PASS site shell`
- `PASS site wiring`
- Browser opens the standalone page locally

Manual checks in the browser:

- choose `Колоквіум` and confirm only correctness status is shown after checking an answer;
- choose `З вчителькою` and confirm correct answer plus solution block appear;
- verify the tasks are ordered by `Складність: 1/5` through `5/5`;
- confirm the three JPG photos appear next to the intended tasks;
- confirm the SVG diagrams render for tasks `2`, `3`, `4`, and `5`;
- confirm the score increases only once per task.

- [ ] **Step 5: Mark Task 5 complete in the plan**

Checkpoint: the local site is ready to hand back to the user without any build tooling.

## Self-Review Notes

- Spec coverage check: the plan covers both modes, scoring, five tasks, SVG diagrams, local photos, reset flow, and responsive page structure.
- Placeholder scan: removed generic TODO language; each task names exact files, concrete commands, and the expected outputs.
- Type consistency: the plan consistently uses `buildTasks`, `normalizeAnswer`, `isAnswerCorrect`, `createInitialState`, `submitAnswer`, and `buildDiagramMarkup`.
