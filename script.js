(function () {
  var assetPaths = {
    squarePhoto: 'assets/5402331679231250883.jpg',
    ladderPhotoOne: 'assets/3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
    ladderPhotoTwo: 'assets/6a0766c5-aa81-4919-ab80-9125e82d4672.jpg',
    ladderAnimation: 'assets/IMG_5462.MP4'
  };
  var baseTasks = window.RotationSiteLogic.buildTasks(assetPaths);
  var state = window.RotationSiteLogic.createInitialState(baseTasks);
  var mode = '';
  var currentTaskIndex = 0;
  var scenes = {
    start: document.querySelector('[data-scene="start"]'),
    quiz: document.querySelector('[data-scene="quiz"]'),
    result: document.querySelector('[data-scene="result"]')
  };
  var startCopy = document.getElementById('start-copy');
  var heroVisual = document.getElementById('hero-visual');
  var questionCard = document.getElementById('question-card');
  var resultCard = document.getElementById('result-card');
  var counterNode = document.getElementById('question-counter');
  var progressBarNode = document.getElementById('progress-bar');
  var scoreNode = document.getElementById('score-value');
  var modeNode = document.getElementById('mode-value');
  var tasks = mergeTasks(baseTasks, {
    angle: {
      category: 'Складність 1/5',
      title: 'Поворот точки A',
      subtitle: 'Швидкий вхід у тему повороту',
      prompt: 'Точка A(5;2) перейшла в точку A1(2;-5) внаслідок повороту навколо точки O(0;0). Знайди кут повороту n у градусах.',
      hint: 'Введи кут у градусах, наприклад: 45',
      correctAnswerText: '90°',
      solution: 'Перетворення (x; y) -> (y; -x) означає поворот на 90° за годинниковою стрілкою навколо початку координат. Отже, n = 90°.',
      helper: 'Найпростіша задача: тут треба впізнати стандартну формулу повороту.',
      mediaLabel: 'Warm-up',
      mediaHeadline: 'Один рух. Один кут. Одна правильна відповідь.',
      mediaNote: 'У цій задачі рисунок не потрібен: вся суть у формулі перетворення координат.'
    },
    clock: {
      category: 'Складність 2/5',
      title: 'Годинник і поворот стрілок',
      subtitle: 'Повороти читаємо як нове положення стрілок',
      prompt: 'На певний момент часу годинник показує 15:30. Яку годину він буде показувати, якщо повернути годинникову стрілку на 150° за годинниковою стрілкою, а хвилинну стрілку — на 120° за годинниковою стрілкою?',
      hint: 'Формат: гг:хх',
      correctAnswerText: '8:50',
      solution: 'Годинникова стрілка зміщується на 150°, тобто на 5 поділок по 30°, тож у межах цієї шкільної задачі отримуємо 8 годин. Хвилинна стрілка з 30 хв переходить на 50 хв. Відповідь: 8:50.',
      helper: 'Уважно читай умову: обидві стрілки повертаються окремо.',
      mediaLabel: 'Clock Shift',
      mediaHeadline: 'Час теж можна обертати.',
      mediaNote: 'Схема показує стартове і кінцеве положення стрілок.'
    },
    square: {
      category: 'Складність 3/5',
      title: 'Квадрат і вектор CC1',
      subtitle: 'Координатний поворот на 135°',
      prompt: 'Дано квадрат ABCD зі стороною 2 см. Сторони паралельні осям координат, а вершина A(2;2) є найближчою до початку координат. Квадрат повертають навколо початку координат на 135° проти годинникової стрілки. Знайди координати вектора CC1.',
      hint: 'Формат вектора: (a; b)',
      correctAnswerText: '(-4-4√2; -4)',
      solution: 'Спочатку знаходимо C(4;4). Після повороту на 135° маємо C1(-4√2; 0). Тоді CC1 = (x1 - x; y1 - y) = (-4√2 - 4; 0 - 4) = (-4 - 4√2; -4).',
      helper: 'Тут уже треба поєднати координати, поворот і вектор.',
      mediaLabel: 'Coordinate Drift',
      mediaHeadline: 'Побачити квадрат до і після обертання.',
      mediaNote: 'Фото праворуч лишається декоративним блоком біля цієї задачі.'
    },
    ladder: {
      category: 'Складність 4/5',
      title: 'Драбина Єгора',
      subtitle: 'Довжини, площа і послідовні повороти',
      prompt: 'Єгор будував драбину з однакових зелених і червоних дощечок, що утворювали послідовні повороти на 90°. Відомо, що сумарна довжина червоних дощечок з одного боку на 6 см більша, ніж з іншого, а площа фігури, утвореної всіма червоними дощечками і двома крайніми зеленими, дорівнює 225 см². Знайди, скільки було зелених і червоних дощечок.',
      hint: 'Формат: X зелених, Y червоних',
      correctAnswerText: '26 зелених, 25 червоних',
      solution: 'Кожна червона дощечка є гіпотенузою прямокутного рівнобедреного трикутника. Різниця сум довжин на боках дорівнює довжині однієї червоної дощечки, тобто 6 см. Тоді зелена має довжину 3√2 см, а площа одного трикутника дорівнює 9 см². 225 : 9 = 25, тому червоних дощечок 25, а зелених — 26.',
      helper: 'Одна з найважчих задач: тут допомагає побачити серію однакових трикутників.',
      mediaLabel: 'Ladder Build',
      mediaHeadline: 'Геометрія перетворюється на конструкцію.',
      mediaNote: 'Анімація допомагає побачити, як крок за кроком наростає конструкція драбини.'
    },
    grisha: {
      category: 'Складність 5/5',
      title: 'Кумедний Гриша',
      subtitle: 'Три повороти поспіль',
      prompt: 'Гриша намалював точку G(6;1). Потім він повернув її навколо початку координат на 90° проти годинникової стрілки, далі навколо точки P(2;2) на 180°, а потім навколо точки Q(1;-1) на 90° за годинниковою стрілкою. У яку точку перейшла точка G після всіх поворотів?',
      hint: 'Формат точки: (x; y)',
      correctAnswerText: '(0; -5)',
      solution: 'Після першого повороту маємо G1(-1;6). Після обертання на 180° відносно P(2;2) дістаємо G2(5;-2). Далі виконуємо поворот на 90° за годинниковою стрілкою відносно Q(1;-1) і отримуємо фінальну точку G3(0;-5).',
      helper: 'Найтяжча задача: тут треба акуратно пройти три послідовні образи.',
      mediaLabel: 'Final Twist',
      mediaHeadline: 'Гриша зібрав комбо з трьох поворотів.',
      mediaNote: 'Фінальний рівень складності: не поспішай, краще пройти крок за кроком.'
    }
  });

  function mergeTasks(list, contentMap) {
    var merged = [];
    var i;
    var task;
    var content;

    for (i = 0; i < list.length; i += 1) {
      task = list[i];
      content = contentMap[task.id];
      merged.push({
        id: task.id,
        difficulty: task.difficulty,
        answerType: task.answerType,
        acceptedAnswers: task.acceptedAnswers,
        diagramKey: task.diagramKey,
        photos: task.photos,
        video: task.video,
        category: content.category,
        title: content.title,
        subtitle: content.subtitle,
        prompt: content.prompt,
        hint: content.hint,
        correctAnswerText: content.correctAnswerText,
        solution: content.solution,
        helper: content.helper,
        mediaLabel: content.mediaLabel,
        mediaHeadline: content.mediaHeadline,
        mediaNote: content.mediaNote
      });
    }

    return merged;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getModeLabel(value) {
    if (value === 'teacher') {
      return 'З вчителькою';
    }

    if (value === 'colloquium') {
      return 'Колоквіум';
    }

    return 'Не обрано';
  }

  function getCorrectCount() {
    var total = 0;
    var i;

    for (i = 0; i < tasks.length; i += 1) {
      if (state.results[tasks[i].id].solved) {
        total += 1;
      }
    }

    return total;
  }

  function getResultSummary() {
    var score = getCorrectCount();

    if (score === tasks.length) {
      return 'Абсолютний поворотний майстер. Усі 5 задач підкорилися без втрат.';
    }

    if (score >= 4) {
      return 'Дуже сильний результат. Ти впевнено тримаєш тему повороту.';
    }

    if (score >= 2) {
      return 'База вже є. Ще трохи уважності до координат і послідовних поворотів.';
    }

    return 'Початок покладено. Пройди ще раз у режимі з вчителькою і звір кожен крок.';
  }

  function showScene(sceneName) {
    var key;
    var scene;

    for (key in scenes) {
      if (Object.prototype.hasOwnProperty.call(scenes, key)) {
        scene = scenes[key];
        if (key === sceneName) {
          scene.hidden = false;
          scene.classList.add('is-visible');
        } else {
          scene.hidden = true;
          scene.classList.remove('is-visible');
        }
      }
    }
  }

  function renderStartScene() {
    startCopy.innerHTML = [
      '<p class="eyebrow">Rotation Lab Edition</p>',
      '<h1>Поворот</h1>',
      '<p class="hero-text">5 задач з геометрії у форматі атмосферного quiz-сайту. Тут є базові оберти, координатні побудови, годинник, драбина Єгора і фінальний поворотний челендж від Гриші.</p>',
      '<div class="hero-meta">',
      '  <span>5 задач</span>',
      '  <span>2 режими</span>',
      '  <span>SVG-схеми</span>',
      '  <span>Бали та фініш</span>',
      '</div>',
      '<div class="mode-switcher">',
      '  <button class="mode-pill" type="button" data-action="pick-mode" data-mode="colloquium" data-active="' + String(mode === 'colloquium') + '">Колоквіум</button>',
      '  <button class="mode-pill" type="button" data-action="pick-mode" data-mode="teacher" data-active="' + String(mode === 'teacher') + '">З вчителькою</button>',
      '</div>',
      '<div class="hero-actions">',
      '  <button id="start-quiz" class="primary-button" type="button" data-action="start-quiz"' + (mode ? '' : ' disabled') + '>Почати</button>',
      '  <p class="hero-note">Спочатку обери режим. Потім підеш по задачах по черзі — від легкої до найважчої.</p>',
      '</div>'
    ].join('');

    heroVisual.innerHTML = [
      '<div class="visual-badge">Geometry Rotation</div>',
      '<div class="visual-grid" aria-hidden="true">',
      '  <div class="orb orb--one"></div>',
      '  <div class="orb orb--two"></div>',
      '  <div class="orb orb--three"></div>',
      '  <div class="grid-note">90°</div>',
      '  <div class="grid-note grid-note--b">135°</div>',
      '  <div class="grid-note grid-note--c">180°</div>',
      '</div>',
      '<div class="visual-copy">',
      '  <p>Повороти, координати, вектори</p>',
      '  <strong>Від першого кута до найважчого фіналу</strong>',
      '</div>'
    ].join('');
  }

  function buildMediaGallery(task) {
    var markup = [];
    var i;
    var galleryClass;
    var imageClass;

    if (task.video) {
      markup.push('<div class="media-video-frame">');
      markup.push('<video class="media-video" src="' + task.video + '" autoplay muted loop playsinline controls preload="metadata"></video>');
      markup.push('</div>');
    }

    if (task.photos && task.photos.length) {
      galleryClass = 'media-gallery';
      imageClass = 'media-gallery-photo';

      if (task.id === 'square') {
        galleryClass += ' media-gallery--portrait';
        imageClass += ' media-gallery-photo--portrait';
      }

      markup.push('<div class="' + galleryClass + '">');
      for (i = 0; i < task.photos.length; i += 1) {
        markup.push('<img class="' + imageClass + '" src="' + task.photos[i] + '" alt="Ілюстрація до задачі">');
      }
      markup.push('</div>');
    }

    return markup.join('');
  }

  function buildMediaMarkup(task) {
    var diagramMarkup = task.diagramKey
      ? '<div class="media-diagram">' + window.RotationSiteLogic.buildDiagramMarkup(task.diagramKey) + '</div>'
      : '<div class="media-diagram media-diagram--formula"><div class="formula-stack"><span>(x; y)</span><span>→</span><span>(y; -x)</span></div></div>';

    return [
      '<div class="question-media">',
      '  <div class="question-media-top">',
      '    <div class="visual-badge">' + task.mediaLabel + '</div>',
      '  </div>',
      diagramMarkup,
      buildMediaGallery(task),
      '  <div class="media-copy">',
      '    <p>' + task.mediaNote + '</p>',
      '    <strong>' + task.mediaHeadline + '</strong>',
      '  </div>',
      '</div>'
    ].join('');
  }

  function buildTeacherInfo(task, resultState) {
    var markup = [];

    if (mode !== 'teacher' || !resultState.checked) {
      return '';
    }

    markup.push('<div class="fact-panel is-visible">');
    markup.push('  <p class="fact-label">Правильна відповідь</p>');
    markup.push('  <p>' + task.correctAnswerText + '</p>');
    markup.push('</div>');
    markup.push('<div class="fact-panel is-visible">');
    markup.push('  <p class="fact-label">Розв’язок</p>');
    markup.push('  <p>' + task.solution + '</p>');
    markup.push('</div>');

    return markup.join('');
  }

  function buildStatusBlock(task, resultState) {
    var statusClass = resultState.lastCorrect ? 'is-correct' : 'is-wrong';
    var statusText = resultState.lastCorrect ? 'Правильно' : 'Неправильно';

    if (resultState.feedbackType === 'empty') {
      return '<div class="status-banner is-warning">Спочатку введи відповідь у поле нижче.</div>';
    }

    if (!resultState.checked) {
      return '<div class="status-banner is-idle">Після перевірки тут з’явиться результат.</div>';
    }

    return '<div class="status-banner ' + statusClass + '">' + statusText + '</div>';
  }

  function buildActionButtons(task, resultState) {
    var lastTask = currentTaskIndex === tasks.length - 1;

    if (!resultState.checked) {
      return '<button class="primary-button" type="button" data-action="check-answer">Перевірити</button>';
    }

    return '<button class="primary-button" type="button" data-action="next-task">' + (lastTask ? 'До результату' : 'Далі') + '</button>';
  }

  function renderQuizScene() {
    var task = tasks[currentTaskIndex];
    var resultState = state.results[task.id];
    var inputValue = resultState.lastValue || '';
    var progress = ((currentTaskIndex + 1) / tasks.length) * 100;

    counterNode.textContent = 'Задача ' + (currentTaskIndex + 1) + ' з ' + tasks.length;
    progressBarNode.style.width = progress + '%';
    scoreNode.textContent = String(getCorrectCount());
    modeNode.textContent = getModeLabel(mode);

    questionCard.innerHTML = [
      buildMediaMarkup(task),
      '<div class="question-copy">',
      '  <div class="question-copy-top">',
      '    <span class="question-category">' + task.category + '</span>',
      '    <h2 class="question-title">' + task.title + '</h2>',
      '    <p class="question-subtitle">' + task.subtitle + '</p>',
      '  </div>',
      '  <div class="prompt-block"><p>' + task.prompt + '</p></div>',
      '  <div class="answer-zone">',
      '    <label class="field-label" for="answer-field">Відповідь</label>',
      '    <input id="answer-field" class="answer-field" data-role="answer-input" value="' + escapeHtml(inputValue) + '" placeholder="' + escapeHtml(task.hint) + '"' + (resultState.checked ? ' disabled' : '') + '>',
      '    <p class="helper-text">' + task.helper + '</p>',
      '  </div>',
      buildStatusBlock(task, resultState),
      buildTeacherInfo(task, resultState),
      '  <div class="question-footer">',
      '    <div class="footer-copy">Режим: <strong>' + getModeLabel(mode) + '</strong></div>',
      buildActionButtons(task, resultState),
      '  </div>',
      '</div>'
    ].join('');
  }

  function renderResultScene() {
    var correctCount = getCorrectCount();
    var accuracy = Math.round((correctCount / tasks.length) * 100);

    resultCard.innerHTML = [
      '<p class="eyebrow">Фініш геометричного маршруту</p>',
      '<p class="result-rank">' + (correctCount === tasks.length ? 'Майстер повороту' : 'Тренер обертів') + '</p>',
      '<div class="result-score-line">',
      '  <span class="result-score-value">' + correctCount + '</span>',
      '  <span class="result-score-unit">балів</span>',
      '</div>',
      '<p class="result-summary">' + getResultSummary() + '</p>',
      '<div class="result-metrics">',
      '  <div class="result-metric">',
      '    <span class="metric-label">Правильних</span>',
      '    <strong>' + correctCount + ' / ' + tasks.length + '</strong>',
      '  </div>',
      '  <div class="result-metric">',
      '    <span class="metric-label">Точність</span>',
      '    <strong>' + accuracy + '%</strong>',
      '  </div>',
      '  <div class="result-metric">',
      '    <span class="metric-label">Режим</span>',
      '    <strong>' + getModeLabel(mode) + '</strong>',
      '  </div>',
      '  <div class="result-metric">',
      '    <span class="metric-label">Сцен</span>',
      '    <strong>Start / Quiz / Finish</strong>',
      '  </div>',
      '</div>',
      '<button class="primary-button" type="button" data-action="restart-quiz" data-reset="true">Спробувати ще раз</button>'
    ].join('');
  }

  function handleStartQuiz() {
    if (!mode) {
      return;
    }

    currentTaskIndex = 0;
    showScene('quiz');
    renderQuizScene();
  }

  function handleCheckAnswer() {
    var task = tasks[currentTaskIndex];
    var currentValue = state.results[task.id].lastValue || '';

    if (!String(currentValue).replace(/\s+/g, '')) {
      state.results[task.id].feedbackType = 'empty';
      renderQuizScene();
      return;
    }

    state.results[task.id].feedbackType = '';
    window.RotationSiteLogic.submitAnswer(state, task, currentValue, mode);
    renderQuizScene();
  }

  function handleNextTask() {
    if (currentTaskIndex < tasks.length - 1) {
      currentTaskIndex += 1;
      renderQuizScene();
      return;
    }

    showScene('result');
    renderResultScene();
  }

  function handleRestartQuiz() {
    state = window.RotationSiteLogic.createInitialState(baseTasks);
    mode = '';
    currentTaskIndex = 0;
    showScene('start');
    renderStartScene();
  }

  document.getElementById('app').addEventListener('click', function (event) {
    var button = event.target.closest('[data-action]');
    var action;

    if (!button) {
      return;
    }

    action = button.getAttribute('data-action');

    if (action === 'pick-mode') {
      mode = button.getAttribute('data-mode');
      renderStartScene();
      return;
    }

    if (action === 'start-quiz') {
      handleStartQuiz();
      return;
    }

    if (action === 'check-answer') {
      handleCheckAnswer();
      return;
    }

    if (action === 'next-task') {
      handleNextTask();
      return;
    }

    if (action === 'restart-quiz') {
      handleRestartQuiz();
    }
  });

  document.getElementById('app').addEventListener('input', function (event) {
    var input = event.target;
    var task = tasks[currentTaskIndex];

    if (!input || input.getAttribute('data-role') !== 'answer-input') {
      return;
    }

    state.results[task.id].lastValue = input.value;
    if (state.results[task.id].feedbackType === 'empty' && String(input.value).replace(/\s+/g, '')) {
      state.results[task.id].feedbackType = '';
    }
  });

  renderStartScene();
  showScene('start');
}());
