# ConcentraMais

[![Browser tests](https://github.com/ddcsilva/ConcentraMais/actions/workflows/tests.yml/badge.svg)](https://github.com/ddcsilva/ConcentraMais/actions/workflows/tests.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-57606A?style=flat)
![HTML](https://img.shields.io/badge/HTML-57606A?style=flat)
![CSS](https://img.shields.io/badge/CSS-57606A?style=flat)

ConcentraMais is a Pomodoro timer with a Brazilian Portuguese interface. Work in 25-minute sessions, take a short or long break, and see how many days in a row you have focused. Your history stays in your browser.

[Try the timer](https://ddcsilva.github.io/ConcentraMais/) · [Run locally](#getting-started) · [Report an issue](https://github.com/ddcsilva/ConcentraMais/issues)

<p>
  <img src="docs/foco.png" width="60%" alt="Focus session with 15 minutes and 17 seconds left, a progress ring and music controls" />
  <img src="docs/estatisticas.png" width="37.5%" alt="Mobile statistics with sample data showing three sessions today, a four-day streak and a seven-day chart" />
</p>

## Using the timer

| Mode | Duration | Counts towards your history |
| --- | ---: | --- |
| Foco | 25 min | Yes, on completion |
| Descanso Curto | 5 min | No |
| Descanso Longo | 15 min | No |

1. Choose **Foco** and press **Iniciar**. The ring fills as time passes. The browser tab shows the remaining time.
2. Turn on **Música** to play a looping track. The shuffle button switches between six tracks. **Pausar** pauses both music and timer. Choose **Retomar** to continue or **Reiniciar** to start over.
3. At `00:00`, choose a break and press **Iniciar**. The next session starts only when you choose it.
4. Open the chart to see today's focus time, the last seven days, streaks and lifetime totals. **Exportar JSON** downloads your records. **Resetar** asks for confirmation before clearing them.

The bell enables completion alerts for the current tab on supported browsers. Keep the page open. Closing or refreshing it ends the active countdown. A suspended browser may delay sounds and notifications.

<a id="como-usar"></a>

## Getting started

Use a modern browser with JavaScript enabled. Open [index.html](index.html) directly or serve the repository with Python 3 for a consistent storage origin and access to browser permissions.

```sh
git clone https://github.com/ddcsilva/ConcentraMais.git
cd ConcentraMais
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Select **Descanso Curto** and check that the display changes to `05:00`. Start, pause and reset it. The focus total should stay unchanged.

## How it works

- **Timing.** [Temporizador](js/temporizador.js) calculates time left from a deadline. If a background tab misses several ticks, the next update catches up. Pausing preserves the remaining milliseconds.
- **History.** [GerenciadorEstatisticas](js/gerenciador-estatisticas.js) records completed sessions by local calendar date in `localStorage`. Finishing three sessions on Monday adds one day to a streak. Missing all of Tuesday resets that streak on Wednesday. Older records keep their original date keys because they contain no individual timestamps.
- **Storage limits.** History belongs to the current browser profile and site origin. If the browser blocks storage or existing records cannot be read, a warning appears and new results stay in memory. Export them before leaving the tab.
- **Interface.** HTML dialogs handle keyboard focus and Escape. CSS adapts the layout and colors to the screen and selected mode. The page loads its scripts, icons, font and audio locally, with no build step or backend.

To customize durations in seconds, messages or audio paths, edit [js/configuracoes.js](js/configuracoes.js). Keep the duration labels in the help dialog and the tests in sync. Place any additional licensed tracks in [sons](sons/) and add their paths to `caminhosMusicas`.

## Tests

The [Playwright suite](tests/concentra-mais.spec.js) runs in Chromium and Firefox with a controlled clock to test full sessions, missed ticks, midnight rollover, storage failures, JSON export, keyboard navigation, audio and notification permissions. The permission test simulates the browser notification API.

Use Node.js 24, npm and Python 3 from the repository root. The test runner starts its own server on port 8185.

```sh
npm ci
npx playwright install chromium firefox --only-shell
npm test -- --browser=chromium --browser=firefox
```

On Linux hosts missing browser libraries, use `npx playwright install --with-deps chromium firefox --only-shell` for the installation step. To contribute, open an issue or submit a pull request with a reproducible example and the relevant tests.

For Safari, run the [Safari smoke test](https://github.com/ddcsilva/ConcentraMais/actions/workflows/safari.yml) manually in GitHub Actions. It uses Apple's SafariDriver on macOS to check all three modes, pause and resume, reset, completion, persistence after reload, the weekly chart and dialogs. It shortens one focus session to two seconds in the test browser only.

## Origin and credits

[Danilo Silva](https://github.com/ddcsilva) developed ConcentraMais as an educational portfolio project. The [first layout](https://github.com/ddcsilva/ConcentraMais/blob/6076423/src/index.html) describes its educational purpose, and the [original README](https://github.com/ddcsilva/ConcentraMais/blob/c0872ff/README.md) documents the initial timer and music controls. The repository history identifies no specific course, tutorial or article as its source.

- The Pomodoro Technique was created by Francesco Cirillo.
- The [earlier project documentation](https://github.com/ddcsilva/ConcentraMais/blob/f503d0a/README.md) credits [Pixabay](https://pixabay.com/) for the music. See the [music credits and license evidence](#music-credits-and-license-evidence) below.
- [Montserrat](https://github.com/JulietaUla/Montserrat) is bundled via [Fontsource](https://fontsource.org/fonts/montserrat) under the [SIL Open Font License](fontes/OFL.txt). Earlier versions used Google Fonts and Font Awesome.

[Danilo Silva on LinkedIn](https://www.linkedin.com/in/ddcsilva/) · [MIT license for the code](LICENSE)

## Music credits and license evidence

**`sons/music1.mp3`** matches [Lofi Study – Calm Peaceful Chill Hop by FASSounds](https://pixabay.com/music/beats-lofi-study-calm-peaceful-chill-hop-112191/) on Pixabay (track 112191). The [original filename](https://github.com/ddcsilva/ConcentraMais/commit/72abb7b) was `lofi-study.mp3`. Its SHA-256 matches the [public file inventory](https://github.com/BlockChain-BigBrain/AI/blob/7ddd36f6abcd0bfe0e04a3d5fe73b6d7618bfab8/api/runtime/premusic_lock300_preparation.json) entry for that artist, title and track ID.

**`sons/music2.mp3` through `sons/music6.mp3`** entered the repository under generic names. The files contain no artist, title or license tags. The individual tracks and their license terms remain unverified.

The [Pixabay Content License summary](https://pixabay.com/service/license-summary/) describes current conditions, including restrictions on standalone distribution. No original download certificates were located for these six tracks. The software's MIT license does not grant rights to the music.
