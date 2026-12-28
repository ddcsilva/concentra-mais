# ConcentraMais

[![Browser tests](https://github.com/ddcsilva/concentra-mais/actions/workflows/tests.yml/badge.svg)](https://github.com/ddcsilva/concentra-mais/actions/workflows/tests.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-57606A?style=flat)
![HTML](https://img.shields.io/badge/HTML-57606A?style=flat)
![CSS](https://img.shields.io/badge/CSS-57606A?style=flat)

ConcentraMais is a Pomodoro timer with a Brazilian Portuguese interface. Work in 25-minute sessions, take a short or long break, and see how many days in a row you have focused. Your history stays in your browser.

[Try the timer](https://ddcsilva.github.io/concentra-mais/) · [Run locally](#getting-started) · [Report an issue](https://github.com/ddcsilva/concentra-mais/issues)

![A focus session with 15 minutes and 17 seconds left, 75 minutes of completed focus today and Calm Currents playing](docs/foco.png)

<details>
<summary>Mobile views of a short break and weekly statistics</summary>

<p>
  <img src="docs/descanso.png" width="43%" alt="The five-minute break timer with its green progress ring" />
  <img src="docs/estatisticas.png" width="43%" alt="Sample history with three sessions today and a four-day streak" />
</p>

</details>

## Using the timer

| Mode | Duration | Counts towards your history |
| --- | ---: | --- |
| Foco | 25 min | Yes, on completion |
| Descanso Curto | 5 min | No |
| Descanso Longo | 15 min | No |

1. Choose **Foco** and press **Iniciar**. The ring fills as time passes. The browser tab shows the remaining time. **Foco hoje** adds up the focus sessions you have finished today.
2. Turn on **Música lo-fi** to play the track shown below the clock. It loops until you switch tracks or stop playback. The shuffle button switches between six lo-fi tracks by HoliznaCC0. **Pausar** pauses both music and timer. Choose **Retomar** to continue or **Reiniciar** to start over.
3. At `00:00`, choose a break and press **Iniciar**. The next session starts only when you choose it.
4. Open the chart to see today's focus time, the last seven days, streaks and lifetime totals. **Exportar JSON** downloads your records. **Resetar** asks for confirmation before clearing them.

Use the speaker button to mute or restore the start, pause and finish sounds independently of the music. The bell enables browser notifications for the current tab on supported browsers. Keep the page open. Closing or refreshing it ends the active countdown. A suspended browser may delay sounds and notifications.

<a id="como-usar"></a>

## Getting started

Use a modern browser with JavaScript enabled. Open [index.html](index.html) directly or serve the repository with Python 3 for a consistent storage origin and access to browser permissions.

```sh
git clone https://github.com/ddcsilva/concentra-mais.git
cd concentra-mais
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Select **Descanso Curto** and check that the display changes to `05:00`. Start, pause and reset it. The focus total should stay unchanged.

## How it works

- **Timing.** [Temporizador](js/temporizador.js) calculates time left from a deadline. If a background tab misses several ticks, the next update catches up. Pausing preserves the remaining milliseconds.
- **History.** [GerenciadorEstatisticas](js/gerenciador-estatisticas.js) records completed sessions by local calendar date in `localStorage`. Finishing three sessions on Monday adds one day to a streak. Missing all of Tuesday resets that streak on Wednesday. Older records keep their original date keys because they contain no individual timestamps.
- **Storage limits.** History belongs to the current browser profile and site origin. If the browser blocks storage or existing records cannot be read, a warning appears and new results stay in memory. Export them before leaving the tab.
- **Interface.** HTML dialogs handle keyboard focus and Escape. CSS adapts the layout and colors to the screen and selected mode. The page loads its scripts, icons, font and audio locally, with no build step or backend.

To customize durations in seconds, messages or audio paths, edit [js/configuracoes.js](js/configuracoes.js). Keep the duration labels in the help dialog and the tests in sync. For a new track, add the file to [sons/lofi](sons/lofi/), set its title, path and playback volume in `musicas`, and record its source, license and checksum below.

## Tests

The [Playwright suite](tests/concentra-mais.spec.js) runs in Chromium and Firefox with a controlled clock to test full sessions, missed ticks, midnight rollover, storage failures, JSON export, keyboard navigation, music playback, timer cues, muting and notification permissions. The permission test simulates the browser notification API.

Use Node.js 24, npm and Python 3 from the repository root. The test runner starts its own server on port 8185.

```sh
npm ci
npx playwright install chromium firefox --only-shell
npm test
```

On Linux hosts missing browser libraries, use `npx playwright install --with-deps chromium firefox --only-shell` for the installation step. To contribute, open an issue or submit a pull request with a reproducible example and the relevant tests.

For Safari, run the [Safari smoke test](https://github.com/ddcsilva/concentra-mais/actions/workflows/safari.yml) manually in GitHub Actions. It uses Apple's SafariDriver on macOS to check all three modes, pause and resume, reset, timer sounds, completion, persistence after reload, the weekly chart and dialogs. It shortens one focus session to two seconds in the test browser only.

## Origin and credits

[Danilo Silva](https://github.com/ddcsilva) developed ConcentraMais as an educational portfolio project. The [first layout](https://github.com/ddcsilva/concentra-mais/blob/6076423/src/index.html) describes its educational purpose, and the [original README](https://github.com/ddcsilva/concentra-mais/blob/c0872ff/README.md) documents the initial timer and music controls. The repository history identifies no specific course, tutorial or article as its source.

- The Pomodoro Technique was created by Francesco Cirillo.
- [Kenney](https://kenney.nl/) created the [timer sound effects](#timer-sound-effects).
- [HoliznaCC0](https://freemusicarchive.org/music/holiznacc0/) created the [six lo-fi tracks](#music-credits-and-license-evidence).
- [Montserrat](https://github.com/JulietaUla/Montserrat) is bundled via [Fontsource](https://fontsource.org/fonts/montserrat) under the [SIL Open Font License](fontes/OFL.txt). Earlier versions used Google Fonts and Font Awesome.

[Danilo Silva on LinkedIn](https://www.linkedin.com/in/ddcsilva/) · [MIT license for the code](LICENSE)

## Timer sound effects

The three cues come from [Interface Sounds 1.0 by Kenney](https://kenney.nl/assets/interface-sounds), dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The [included notice](sons/alertas/LICENSE.txt) preserves the creator's credits and terms. The WAV files match [Calinou's packaged copy](https://github.com/Calinou/kenney-interface-sounds/tree/4596a49eaf5a533948d49a47467f606bcdea70ff/addons/kenney_interface_sounds) byte for byte.

| Timer action | File | Source |
| --- | --- | --- |
| Start or resume | [open_001.wav](sons/alertas/open_001.wav) | [Kenney / open_001](https://github.com/Calinou/kenney-interface-sounds/blob/4596a49eaf5a533948d49a47467f606bcdea70ff/addons/kenney_interface_sounds/open_001.wav) |
| Pause | [close_001.wav](sons/alertas/close_001.wav) | [Kenney / close_001](https://github.com/Calinou/kenney-interface-sounds/blob/4596a49eaf5a533948d49a47467f606bcdea70ff/addons/kenney_interface_sounds/close_001.wav) |
| Finish a focus session or break | [confirmation_002.wav](sons/alertas/confirmation_002.wav) | [Kenney / confirmation_002](https://github.com/Calinou/kenney-interface-sounds/blob/4596a49eaf5a533948d49a47467f606bcdea70ff/addons/kenney_interface_sounds/confirmation_002.wav) |

## Music credits and license evidence

All six background tracks come from [Public Domain Lofi](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/) by HoliznaCC0. Each title links to its individual Free Music Archive page, where the artist lists the [CC0 1.0 Universal public domain dedication](https://creativecommons.org/publicdomain/zero/1.0/). This dedication applies to the music separately from the MIT license for the code.

| Track and license record | Local file | FMA ID |
| --- | --- | ---: |
| [Calm Currents](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/calm-currents-lofi-relax-calm/) | `sons/lofi/calm-currents.mp3` | 265835 |
| [Tokyo Sunset](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/tokyo-sunset-lofi-peaceful-soft/) | `sons/lofi/tokyo-sunset.mp3` | 243305 |
| [Lucid](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/lucid-lofi-dreamy-chill/) | `sons/lofi/lucid.mp3` | 243512 |
| [Peaceful Drift](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/peaceful-drift-lofi-nostalgic-calm/) | `sons/lofi/peaceful-drift.mp3` | 265836 |
| [Waiting Around](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/waiting-around-lofi-calm/) | `sons/lofi/waiting-around.mp3` | 238388 |
| [Down Time](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/down-time-lofi-peaceful-mp3/) | `sons/lofi/down-time.mp3` | 275832 |

The MP3 files retain their original audio and metadata. The player adjusts volume at playback to reduce loudness changes when switching tracks. GitHub Actions verifies the SHA-256 checksums for [music](sons/lofi/SHA256SUMS) and [timer sounds](sons/alertas/SHA256SUMS). To repeat the check locally, run the following command from the repository root.

```sh
sha256sum -c sons/lofi/SHA256SUMS sons/alertas/SHA256SUMS
```

[Earlier versions](https://github.com/ddcsilva/concentra-mais/blob/7011ea3/README.md#music-credits-and-license-evidence) credited Pixabay and FASSounds. Those files are no longer part of the current playlist.
