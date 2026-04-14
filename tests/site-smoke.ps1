$root = 'C:\Users\ilyax\OneDrive\Desktop\dz'
$indexPath = Join-Path $root 'index.html'
$scriptPath = Join-Path $root 'script.js'

if (-not (Test-Path $indexPath)) { throw 'index.html is missing' }
if (-not (Test-Path $scriptPath)) { throw 'script.js is missing' }

$utf8 = [System.Text.Encoding]::UTF8
$index = [System.IO.File]::ReadAllText($indexPath, $utf8)

if ($index -notmatch 'id="app"') { throw 'App mount is missing' }
if ($index -notmatch 'logic\.js') { throw 'logic.js include is missing' }
if ($index -notmatch 'script\.js') { throw 'script.js include is missing' }
if ($index -notmatch 'styles\.css') { throw 'styles.css include is missing' }
if ($index -notmatch 'app-shell') { throw 'Quiz-style app shell is missing' }
if ($index -notmatch 'scene--start') { throw 'Start scene is missing' }
if ($index -notmatch 'scene--quiz') { throw 'Quiz scene is missing' }
if ($index -notmatch 'scene--result') { throw 'Result scene is missing' }
if ($index -notmatch 'quiz-topbar') { throw 'Quiz topbar is missing' }

Write-Host 'PASS site shell'

$stylePath = Join-Path $root 'styles.css'
if (-not (Test-Path $stylePath)) { throw 'styles.css is missing' }

$style = [System.IO.File]::ReadAllText($stylePath, $utf8)
if ($style -notmatch '--accent-red') { throw 'Theme variables are missing' }
if ($style -notmatch '\.question-card') { throw 'Question card styles are missing' }
if ($style -notmatch '\.glass-panel') { throw 'Glass panel styling is missing' }
if ($style -notmatch '\.scene--start') { throw 'Scene styling is missing' }
if ($style -notmatch '\.quiz-topbar') { throw 'Quiz topbar styling is missing' }
if ($style -notmatch '\.answer-field::placeholder') { throw 'Readable placeholder styling is missing' }
if ($style -notmatch '\.media-video-frame') { throw 'Video frame styling is missing' }
if ($style -notmatch '\.media-gallery--portrait') { throw 'Portrait gallery styling is missing' }

$script = [System.IO.File]::ReadAllText($scriptPath, $utf8)
$angleHint = [regex]::Unescape('\u0412\u0432\u0435\u0434\u0438 \u043a\u0443\u0442 \u0443 \u0433\u0440\u0430\u0434\u0443\u0441\u0430\u0445')
$timeHint = [regex]::Unescape('\u0424\u043e\u0440\u043c\u0430\u0442: \u0433\u0433:\u0445\u0445')
$vectorHint = [regex]::Unescape('\u0424\u043e\u0440\u043c\u0430\u0442 \u0432\u0435\u043a\u0442\u043e\u0440\u0430: \(a; b\)')
$ladderHint = [regex]::Unescape('\u0424\u043e\u0440\u043c\u0430\u0442: X \u0437\u0435\u043b\u0435\u043d\u0438\u0445, Y \u0447\u0435\u0440\u0432\u043e\u043d\u0438\u0445')
$pointHint = [regex]::Unescape('\u0424\u043e\u0440\u043c\u0430\u0442 \u0442\u043e\u0447\u043a\u0438: \(x; y\)')
if ($script -notmatch 'data-mode="colloquium"') { throw 'Colloquium button wiring is missing' }
if ($script -notmatch 'data-mode="teacher"') { throw 'Teacher button wiring is missing' }
if ($script -notmatch 'data-reset="true"') { throw 'Reset flow is missing' }
if ($script -notmatch 'data-scene="start"') { throw 'Start scene markup is missing in script' }
if ($script -notmatch 'data-scene="quiz"') { throw 'Quiz scene markup is missing in script' }
if ($script -notmatch 'data-scene="result"') { throw 'Result scene markup is missing in script' }
if ($script -notmatch 'currentTaskIndex') { throw 'Sequential task flow is missing' }
if ($script -notmatch 'hero-visual') { throw 'Hero visual block is missing' }
if ($script -notmatch 'media-video-frame') { throw 'Video media markup is missing' }
if ($script -notmatch 'media-gallery--portrait') { throw 'Portrait media markup is missing' }
if (-not $script.Contains($angleHint)) { throw 'Generic angle hint is missing' }
if (-not $script.Contains($timeHint)) { throw 'Generic time hint is missing' }
if (-not $script.Contains($vectorHint)) { throw 'Generic vector hint is missing' }
if (-not $script.Contains($ladderHint)) { throw 'Generic ladder hint is missing' }
if (-not $script.Contains($pointHint)) { throw 'Generic point hint is missing' }

$assets = @(
  'assets\3913c595-b863-4f7b-b1c6-0dd3945a310c.jpg',
  'assets\6a0766c5-aa81-4919-ab80-9125e82d4672.jpg',
  'assets\5402331679231250883.jpg',
  'assets\IMG_5462.MP4'
)

foreach ($asset in $assets) {
  if (-not (Test-Path (Join-Path $root $asset))) { throw "Missing asset: $asset" }
}

Write-Host 'PASS site wiring'
