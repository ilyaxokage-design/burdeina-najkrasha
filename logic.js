(function (root) {
  function trimText(value) {
    return String(value == null ? '' : value).replace(/^\s+|\s+$/g, '');
  }

  function normalizeNumber(value) {
    return trimText(value)
      .toLowerCase()
      .replace(/n\s*=/g, '')
      .replace(/degrees?/g, '')
      .replace(/deg/g, '')
      .replace(/grad(us|usi|usiv)?/g, '')
      .replace(/\u00b0/g, '')
      .replace(/\s+/g, '');
  }

  function normalizeTime(value) {
    var text = trimText(value).toLowerCase();
    var parts = text.split(':');
    var hour;
    var minute;

    if (parts.length !== 2) {
      return text.replace(/\s+/g, '');
    }

    hour = parseInt(parts[0], 10);
    minute = parseInt(parts[1], 10);

    if (isNaN(hour) || isNaN(minute)) {
      return text.replace(/\s+/g, '');
    }

    return String(hour) + ':' + ('0' + minute).slice(-2);
  }

  function normalizeVectorLike(value) {
    return trimText(value)
      .toLowerCase()
      .replace(/\u221a/g, 'sqrt')
      .replace(/\s+/g, '')
      .replace(/\[/g, '(')
      .replace(/\]/g, ')');
  }

  function normalizePair(value) {
    var matches = String(value == null ? '' : value).match(/\d+/g);

    if (!matches || matches.length < 2) {
      return trimText(value).toLowerCase().replace(/\s+/g, '');
    }

    return matches[0] + ',' + matches[1];
  }

  function normalizeAnswer(value, answerType) {
    if (answerType === 'number') {
      return normalizeNumber(value);
    }

    if (answerType === 'time') {
      return normalizeTime(value);
    }

    if (answerType === 'pair') {
      return normalizePair(value);
    }

    if (answerType === 'vector' || answerType === 'point') {
      return normalizeVectorLike(value);
    }

    return trimText(value).toLowerCase().replace(/\s+/g, '');
  }

  function buildTasks(assetPaths) {
    return [
      {
        id: 'angle',
        difficulty: 1,
        answerType: 'number',
        acceptedAnswers: ['90'],
        correctAnswer: '90',
        diagramKey: '',
        photos: []
      },
      {
        id: 'clock',
        difficulty: 2,
        answerType: 'time',
        acceptedAnswers: ['8:50'],
        correctAnswer: '8:50',
        diagramKey: 'clock',
        photos: []
      },
      {
        id: 'square',
        difficulty: 3,
        answerType: 'vector',
        acceptedAnswers: ['(-4-4sqrt2;-4)'],
        correctAnswer: '(-4-4sqrt2; -4)',
        diagramKey: 'square',
        photos: [assetPaths.squarePhoto],
        video: ''
      },
      {
        id: 'ladder',
        difficulty: 4,
        answerType: 'pair',
        acceptedAnswers: ['26,25'],
        correctAnswer: '26 green, 25 red',
        diagramKey: 'ladder',
        photos: [],
        video: assetPaths.ladderAnimation || ''
      },
      {
        id: 'grisha',
        difficulty: 5,
        answerType: 'point',
        acceptedAnswers: ['(0;-5)'],
        correctAnswer: '(0; -5)',
        diagramKey: 'grisha',
        photos: [],
        video: ''
      }
    ];
  }

  function isAnswerCorrect(task, rawValue) {
    var normalized = normalizeAnswer(rawValue, task.answerType);
    var i;

    for (i = 0; i < task.acceptedAnswers.length; i += 1) {
      if (normalized === task.acceptedAnswers[i]) {
        return true;
      }
    }

    return false;
  }

  function createInitialState(tasks) {
    var results = {};
    var i;

    for (i = 0; i < tasks.length; i += 1) {
      results[tasks[i].id] = {
        checked: false,
        solved: false,
        lastCorrect: false,
        lastValue: ''
      };
    }

    return {
      score: 0,
      checkedCount: 0,
      results: results
    };
  }

  function submitAnswer(state, task, rawValue, mode) {
    var entry = state.results[task.id];
    var isCorrect = isAnswerCorrect(task, rawValue);

    if (!entry.checked) {
      entry.checked = true;
      state.checkedCount += 1;
    }

    if (isCorrect && !entry.solved) {
      entry.solved = true;
      state.score += 1;
    }

    entry.lastCorrect = isCorrect;
    entry.lastValue = rawValue;

    return {
      isCorrect: isCorrect,
      score: state.score,
      checkedCount: state.checkedCount,
      showSolution: mode === 'teacher'
    };
  }

  function buildClockDiagram() {
    return ''
      + '<svg viewBox="0 0 420 220" class="diagram-svg" aria-label="Clock diagram">'
      + '  <defs>'
      + '    <circle id="clock-face" cx="0" cy="0" r="56"></circle>'
      + '  </defs>'
      + '  <g transform="translate(110 110)">'
      + '    <use href="#clock-face" fill="#fff8eb" stroke="#c2410c" stroke-width="3"></use>'
      + '    <line x1="0" y1="0" x2="0" y2="48" stroke="#1f2937" stroke-width="5" stroke-linecap="round"></line>'
      + '    <line x1="0" y1="0" x2="18" y2="-28" stroke="#c2410c" stroke-width="6" stroke-linecap="round"></line>'
      + '    <circle cx="0" cy="0" r="5" fill="#1f2937"></circle>'
      + '    <text x="-20" y="84" font-size="15" fill="#1f2937">15:30</text>'
      + '  </g>'
      + '  <g transform="translate(310 110)">'
      + '    <use href="#clock-face" fill="#fff8eb" stroke="#15803d" stroke-width="3"></use>'
      + '    <line x1="0" y1="0" x2="-48" y2="-8" stroke="#1f2937" stroke-width="5" stroke-linecap="round"></line>'
      + '    <line x1="0" y1="0" x2="-27" y2="31" stroke="#15803d" stroke-width="6" stroke-linecap="round"></line>'
      + '    <circle cx="0" cy="0" r="5" fill="#1f2937"></circle>'
      + '    <text x="-16" y="84" font-size="15" fill="#1f2937">8:50</text>'
      + '  </g>'
      + '  <text x="42" y="26" font-size="18" fill="#475569">before rotation</text>'
      + '  <text x="236" y="26" font-size="18" fill="#475569">after rotation</text>'
      + '</svg>';
  }

  function buildSquareDiagram() {
    return ''
      + '<svg viewBox="0 0 420 300" class="diagram-svg" aria-label="Square rotation diagram">'
      + '  <rect x="0" y="0" width="420" height="300" fill="#fffdf8"></rect>'
      + '  <g stroke="#e2e8f0" stroke-width="1">'
      + '    <line x1="210" y1="34" x2="210" y2="272"></line>'
      + '    <line x1="40" y1="154" x2="382" y2="154"></line>'
      + '  </g>'
      + '  <text x="54" y="52" font-size="18" fill="#475569">after 135°</text>'
      + '  <text x="246" y="52" font-size="18" fill="#475569">before</text>'
      + '  <polygon points="252,126 296,126 296,82 252,82" fill="rgba(194,65,12,0.16)" stroke="#c2410c" stroke-width="3"></polygon>'
      + '  <polygon points="118,96 90,68 62,96 90,124" fill="rgba(21,128,61,0.16)" stroke="#15803d" stroke-width="3" stroke-linejoin="round"></polygon>'
      + '  <text x="248" y="142" font-size="14">A</text>'
      + '  <text x="298" y="142" font-size="14">B</text>'
      + '  <text x="300" y="80" font-size="14">C</text>'
      + '  <text x="248" y="80" font-size="14">D</text>'
      + '  <text x="114" y="94" font-size="14">A1</text>'
      + '  <text x="86" y="60" font-size="14">B1</text>'
      + '  <text x="42" y="94" font-size="14">C1</text>'
      + '  <text x="82" y="128" font-size="14">D1</text>'
      + '  <text x="218" y="150" font-size="14">O(0;0)</text>'
      + '</svg>';
  }

  function buildLadderDiagram() {
    return ''
      + '<svg viewBox="0 0 420 280" class="diagram-svg" aria-label="Ladder diagram">'
      + '  <rect x="0" y="0" width="420" height="280" fill="#fffdf8"></rect>'
      + '  <line x1="70" y1="210" x2="140" y2="160" stroke="#c2410c" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="140" y1="160" x2="210" y2="110" stroke="#c2410c" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="210" y1="110" x2="280" y2="60" stroke="#c2410c" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="110" y1="250" x2="180" y2="200" stroke="#c2410c" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="180" y1="200" x2="250" y2="150" stroke="#c2410c" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="250" y1="150" x2="320" y2="100" stroke="#c2410c" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="70" y1="210" x2="110" y2="250" stroke="#15803d" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="140" y1="160" x2="180" y2="200" stroke="#15803d" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="210" y1="110" x2="250" y2="150" stroke="#15803d" stroke-width="7" stroke-linecap="round"></line>'
      + '  <line x1="280" y1="60" x2="320" y2="100" stroke="#15803d" stroke-width="7" stroke-linecap="round"></line>'
      + '  <text x="58" y="204" font-size="15">A1</text>'
      + '  <text x="108" y="266" font-size="15">B1</text>'
      + '  <text x="132" y="154" font-size="15">A2</text>'
      + '  <text x="178" y="216" font-size="15">B2</text>'
      + '  <text x="14" y="34" font-size="17">green boards</text>'
      + '  <text x="14" y="58" font-size="17" fill="#15803d">equal length</text>'
      + '</svg>';
  }

  function buildGrishaDiagram() {
    return ''
      + '<svg viewBox="0 0 420 280" class="diagram-svg" aria-label="Grisha rotation diagram">'
      + '  <rect x="0" y="0" width="420" height="280" fill="#fffdf8"></rect>'
      + '  <g stroke="#e2e8f0" stroke-width="1">'
      + '    <line x1="210" y1="20" x2="210" y2="260"></line>'
      + '    <line x1="40" y1="140" x2="380" y2="140"></line>'
      + '  </g>'
      + '  <polyline points="330,120 190,40 310,180 230,220" fill="none" stroke="#c2410c" stroke-width="4" stroke-dasharray="8 6"></polyline>'
      + '  <circle cx="330" cy="120" r="5" fill="#1f2937"></circle>'
      + '  <circle cx="190" cy="40" r="5" fill="#1f2937"></circle>'
      + '  <circle cx="310" cy="180" r="5" fill="#1f2937"></circle>'
      + '  <circle cx="230" cy="220" r="5" fill="#1f2937"></circle>'
      + '  <circle cx="250" cy="100" r="4" fill="#15803d"></circle>'
      + '  <circle cx="230" cy="160" r="4" fill="#15803d"></circle>'
      + '  <circle cx="210" cy="140" r="4" fill="#15803d"></circle>'
      + '  <text x="336" y="116" font-size="14">G(6;1)</text>'
      + '  <text x="142" y="38" font-size="14">G1(-1;6)</text>'
      + '  <text x="316" y="184" font-size="14">G2(5;-2)</text>'
      + '  <text x="118" y="224" font-size="14">G3(0;-5)</text>'
      + '  <text x="255" y="96" font-size="14">P(2;2)</text>'
      + '  <text x="234" y="174" font-size="14">Q(1;-1)</text>'
      + '  <text x="214" y="154" font-size="14">O(0;0)</text>'
      + '</svg>';
  }

  function buildDiagramMarkup(kind) {
    if (kind === 'clock') {
      return buildClockDiagram();
    }

    if (kind === 'square') {
      return buildSquareDiagram();
    }

    if (kind === 'ladder') {
      return buildLadderDiagram();
    }

    if (kind === 'grisha') {
      return buildGrishaDiagram();
    }

    return '';
  }

  root.RotationSiteLogic = {
    buildTasks: buildTasks,
    normalizeAnswer: normalizeAnswer,
    isAnswerCorrect: isAnswerCorrect,
    createInitialState: createInitialState,
    submitAnswer: submitAnswer,
    buildDiagramMarkup: buildDiagramMarkup
  };
}(this));
