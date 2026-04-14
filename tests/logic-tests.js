var tests = [];

function test(name, fn) {
  tests.push({ name: name, fn: fn });
}

function fail(message) {
  throw new Error(message);
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    fail(message + ' | expected: ' + expected + ' | actual: ' + actual);
  }
}

var fso = new ActiveXObject('Scripting.FileSystemObject');
var root = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName));
var logicPath = fso.BuildPath(root, 'logic.js');

if (fso.FileExists(logicPath)) {
  eval(fso.OpenTextFile(logicPath, 1).ReadAll());
}

var Logic = this.RotationSiteLogic;
var assetPaths = {
  squarePhoto: 'assets/5402331679231250883.jpg',
  ladderPhotoOne: 'assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
  ladderPhotoTwo: 'assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg',
  ladderAnimation: 'assets/IMG_5462.MP4'
};

test('logic module is exposed', function () {
  assertEqual(typeof Logic, 'object', 'RotationSiteLogic should exist');
});

test('buildTasks returns five tasks in ascending difficulty order', function () {
  var tasks = Logic.buildTasks(assetPaths);
  assertEqual(tasks.length, 5, 'Task count');
  assertEqual(tasks[0].difficulty, 1, 'First task difficulty');
  assertEqual(tasks[4].difficulty, 5, 'Last task difficulty');
});

test('buildTasks preserves square photo and exposes ladder animation', function () {
  var tasks = Logic.buildTasks(assetPaths);
  assertEqual(tasks[2].photos[0], assetPaths.squarePhoto, 'Square task should keep its photo');
  assertEqual(tasks[3].video, assetPaths.ladderAnimation, 'Ladder task should expose the animation');
});

test('normalizeAnswer supports numeric and time values', function () {
  assertEqual(Logic.normalizeAnswer(' n=90 deg ', 'number'), '90', 'Numeric normalization');
  assertEqual(Logic.normalizeAnswer('08:50', 'time'), '8:50', 'Time normalization');
});

test('isAnswerCorrect accepts school answers for angle, clock, and ladder tasks', function () {
  var tasks = Logic.buildTasks(assetPaths);
  assertEqual(Logic.isAnswerCorrect(tasks[0], '90'), true, 'Angle answer');
  assertEqual(Logic.isAnswerCorrect(tasks[1], '8:50'), true, 'Clock answer');
  assertEqual(Logic.isAnswerCorrect(tasks[3], '26 green, 25 red'), true, 'Ladder answer');
});

test('submitAnswer awards one point only for the first correct submission', function () {
  var tasks = Logic.buildTasks(assetPaths);
  var state = Logic.createInitialState(tasks);
  var firstResult = Logic.submitAnswer(state, tasks[0], '90', 'colloquium');
  var secondResult = Logic.submitAnswer(state, tasks[0], '90', 'colloquium');
  assertEqual(firstResult.score, 1, 'First correct answer should add one point');
  assertEqual(secondResult.score, 1, 'Repeated correct answer should not add another point');
});

test('teacher mode exposes the solution while colloquium mode keeps it hidden', function () {
  var tasks = Logic.buildTasks(assetPaths);
  var teacherState = Logic.createInitialState(tasks);
  var colloquiumState = Logic.createInitialState(tasks);
  var teacherResult = Logic.submitAnswer(teacherState, tasks[1], '8:50', 'teacher');
  var colloquiumResult = Logic.submitAnswer(colloquiumState, tasks[1], '8:50', 'colloquium');
  assertEqual(teacherResult.showSolution, true, 'Teacher mode should show the solution');
  assertEqual(colloquiumResult.showSolution, false, 'Colloquium mode should hide the solution');
});

test('diagram builders return svg markup with task-specific markers', function () {
  var clockMarkup = Logic.buildDiagramMarkup('clock');
  var squareMarkup = Logic.buildDiagramMarkup('square');
  var ladderMarkup = Logic.buildDiagramMarkup('ladder');
  var grishaMarkup = Logic.buildDiagramMarkup('grisha');
  assertEqual(clockMarkup.indexOf('<svg') > -1, true, 'Clock markup should include svg');
  assertEqual(squareMarkup.indexOf('C1') > -1, true, 'Square markup should include C1');
  assertEqual(ladderMarkup.indexOf('A1') > -1, true, 'Ladder markup should include A1');
  assertEqual(grishaMarkup.indexOf('Q(1;-1)') > -1, true, 'Grisha markup should include Q(1;-1)');
});

test('clock diagram labels both the start and the result states', function () {
  var clockMarkup = Logic.buildDiagramMarkup('clock');
  assertEqual(clockMarkup.indexOf('before rotation') > -1, true, 'Clock diagram should mark the starting state');
  assertEqual(clockMarkup.indexOf('after rotation') > -1, true, 'Clock diagram should mark the final state');
});

var passed = 0;
var i;

for (i = 0; i < tests.length; i += 1) {
  tests[i].fn();
  passed += 1;
}

WScript.Echo('PASS ' + passed + '/' + tests.length);
