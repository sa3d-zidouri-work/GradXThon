# Workstreams

The foundation (this commit) froze the contracts. Ten workstreams now build at the same
time; each owns its folders and builds against the contracts below. Feature numbers refer to
the feature menu in the plan doc.

## How the parts connect

```text
/data/*.json ──> src/data (adapter: checks and normalizes) ──> src/engine (journey logic)
                                                                   │
              src/components (cards, panels)  <────────────────────┤
              src/three (stadium, procession, campus)  <───────────┤
              src/components/helper + /api/ask  <──────────────────┘
```

- **Contracts** (`src/contracts`): `data-files.ts` (shape of every JSON file), `domain.ts`
  (clean types: Station, Graduate, Profile, JourneyData), `engine.ts` (what the engine
  returns), `scene.ts` (the stadium frame, device tiers, scene and panel props).
- **Data**: `getJourneyData()` from `src/data` is the only way to read data.
- **State**: `useJourneyStore` (profile, time machine, selected station, easy-read, tier
  override) and `useNow()` (the current moment, real or simulated) in `src/state`.
- **Slots**: `src/registry/station-extras.tsx` maps each station id to its panels and its 3D
  scene. Each slot is a stub file in its owner's folder; fill your stub, keep its export name
  and props.
- **The stadium frame**: origin at the field center, meters, +x away from the stage, +z
  toward the south stands, +y up (details in `src/contracts/scene.ts`).

## Who owns what

| #   | Stream                       | Features                                             | Owns (write only here)                                                                                                                                                                                                         |
| --- | ---------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Data and content             | 37; data for 20 to 24, 49, 50                        | `data/` except `faq.json`, `chapters.json`, `camera-shots.json`; `scripts/data/`                                                                                                                                               |
| 2   | Journey engine               | 2, 14, 48; logic for 3, 23, 42, 49                   | `src/engine/`, `tests/engine/`                                                                                                                                                                                                 |
| 3   | App shell and station cards  | 1, 3, 4, 5, 6, 7, 28 (layout), 41, 43; badges for 48 | `src/components/shell/`, `src/components/cards/`, `src/app/globals.css`                                                                                                                                                        |
| 4   | Moments, sharing and offline | 8, 19, 25, 26, 27, 30, 35, 46, 47                    | `src/components/moments/`, `src/components/share/`, `src/pwa/`, `src/app/manifest.ts`, `public/icons/`, `public/sw.js`                                                                                                         |
| 5   | 3D stadium and world         | 9, 11, 12, 13, 17, 28 (tiers), 29, 44, 45            | `src/three/stadium/`, `src/three/world/`, `src/components/stadium/`, `data/camera-shots.json`, `scripts/seat-views/`, `public/seat-views/`                                                                                     |
| 6   | Procession and figures       | 10, 15; view for 14; the gowned figure               | `src/three/procession/`, `src/three/figures/`, `src/components/procession/`                                                                                                                                                    |
| 7   | Campus, buses and exit       | 16, 18, 20 to 24, 32; view for 49                    | `src/three/campus/`, `src/components/exit/`                                                                                                                                                                                    |
| 8   | Chapters and card objects    | 33, 34, 40                                           | `src/components/chapters/`, `src/three/objects/`, `public/media/`, `data/chapters.json`, `docs/higgsfield-prompts.md`                                                                                                          |
| 9   | Helper, live mode and prayer | 31; views for 42 and 50                              | `src/components/helper/`, `src/app/api/ask/`, `data/faq.json`                                                                                                                                                                  |
| 10  | Integration, QA and README   | 36, 38, 39; merging; every screen size               | everything else: configs, `package.json`, `src/contracts/`, `src/data/`, `src/lib/`, `src/state/`, `src/registry/`, `src/app/layout.tsx`, `src/app/page.tsx`, `tests/e2e/`, `tests/data/`, `README.md`, `CLAUDE.md`, this file |

Each stream also owns a folder under `tests/` for unit tests of its own logic: 1
`tests/content/`, 2 `tests/engine/`, 3 `tests/shell/`, 4 `tests/moments/` and `tests/share/`,
5 `tests/stadium/`, 6 `tests/procession/`, 7 `tests/campus/` and `tests/exit/`, 8
`tests/chapters/`, 9 `tests/helper/`. Vitest runs every `tests/**/*.test.ts`. Browser tests in
`tests/e2e/` stay with stream 10; ask there for a new screen check. Send contract, library and
ownership requests to the integration thread directly.

## Where each stream starts

1. **Data and content.** Replace the placeholders marked `estimate: true`: transcribe the CAD
   seating plan (organizer pack folder 2) into `seating-layout.json` and add an overlay proof
   script; trace the campus, lots and the 6 bus lines (organizer pack folder 4) into
   `campus.json`, `parking.json`, `bus-lines.json`; fill `colleges.json` counts, `prayer.json`
   spots and `crowd.json`. Keep `stations.json` and `graduates.json` exactly as the
   organizers sent them.
2. **Journey engine.** Implement the stubs (`moment`, `live`, `changes`, `arrival`, `exit`)
   and refine `pickTodayStation`, with tests across all 151 graduates.
3. **App shell and cards.** Replace the plain shell with the real design: onboarding, swipe
   between cards, running-track progress, countdown, name and college on every card, the
   time machine, bring checklist (saved on the phone), easy-read mode with Arabic
   read-aloud, "updated" badges, and a layout that works at every screen size.
4. **Moments, sharing and offline.** Celebrations (biggest on ceremony day), cap toss and
   fireworks, family share link, story card, add to calendar, judge tour with persona
   switcher, QR to continue on the phone, sound and vibration, offline install.
5. **3D stadium and world.** Real stadium model, tap a seat to see its view, family light
   pillar, night lighting with video on the screens, names on the screens, the living sky
   that follows the time machine, device tiers, the 2D fallback map, pre-rendered seat views.
6. **Procession and figures.** Gowned figures (yours highlighted), the animated procession
   on the track, your moment on the stage, and the first-person "walk with me" ride.
7. **Campus, buses and exit.** The miniature campus, lots with fill order, bus lines and
   stops, the digital bus card, gate path and walk mode, exit plan, the exit crowd
   simulation, phone compass, and the arrival advisor view.
8. **Chapters and card objects.** The chapter player (plays once, then a replay button), the
   opening that hands off to the live 3D, a small 3D object for each of the 11 cards, and a
   Higgsfield prompt sheet the team uses to make the clips.
9. **Helper, live mode and prayer.** The scripted Arabic helper (about 40 questions in
   `faq.json`, keyword match, suggested questions, each answer linked to its station), the
   live ceremony banner, and prayer times with prayer spots on the gate station.
10. **Integration.** Merge pull requests in order (1 and 2 first), keep CI green, test on every
    screen size, keep the README's grading map current.
