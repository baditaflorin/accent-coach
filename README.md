# Accent Coach

Live site: https://baditaflorin.github.io/accent-coach/

Private browser-based accent coach that analyzes speech and drills phoneme-level pronunciation.

Accent Coach records a target sentence, extracts vowel formants locally, compares them with native reference targets, and suggests specific drills. Audio is not uploaded and no account is required.

## Quickstart

```bash
npm install
make install-hooks
make dev
make test
make build
```

## What Works in v0.1.0

- EN/ES/IT practice sentence selection.
- Browser microphone recording with local playback.
- Worker-backed LPC formant extraction.
- F1/F2 chart with native target markers.
- Phoneme-level scoring and drill cues.
- The sentence is cut at its voiceless sounds ("sh", "p", "s"), so pauses and pace do not move the vowels.
- Targets are raised by 17 percent for a high voice.
- Recent local sessions stored in IndexedDB.
- GitHub Pages build in `docs/`.

## What the score means

The score says how near your vowel is to an average, nothing more. The two English targets are the averages of 45 American men in Hillenbrand, Getty, Clark and Wheeler (1995); the Spanish and Italian ones are typical values. With the F1 and F2 that the study measured in its 139 speakers, 83 of the 93 adults would get at least 62 points for both vowels of "ship" and "sheep"; children would score too low. The measurement itself was tested with computed vowels: F1 is usually within 5 percent, at some pitches up to 12 percent off, F2 within 5 percent. It has not been tested with a panel of real voices.

## Architecture

```mermaid
flowchart LR
  U["Learner"] --> P["GitHub Pages static app"]
  P --> R["MediaRecorder + Web Audio"]
  P --> W["Web Worker LPC analysis"]
  W --> S["Phoneme scoring"]
  S --> UI["Feedback and formant chart"]
  S --> DB["IndexedDB session history"]
```

Docs:

- https://baditaflorin.github.io/accent-coach/
- docs/architecture.md
- docs/deploy.md
- docs/privacy.md
- docs/adr/

## Commands

```bash
make help
make dev
make lint
make test
make build
make smoke
make pages-preview
```

## Local Hooks

```bash
make install-hooks
```

Hooks run formatting checks, lint, typecheck, gitleaks, tests, build, and smoke tests locally. This repo intentionally does not use GitHub Actions.
