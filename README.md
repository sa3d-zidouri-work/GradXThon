# رحلة الخريج: Class 57 graduate journey

An Arabic web app that replaces long ceremony messages with a guided journey of 11 stations.
It opens on today's station (Riyadh time) and shows each graduate what to do now, when,
where, and one clear action, with a live 3D stadium and campus, cinematic chapters and a
scripted helper. Built for the KFUPM GradXThon, December 2026.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # lint, type check and unit tests
```

Node 22 or newer. `npm run build && npm run start` serves the production build, and
`npm run e2e` runs the browser tests on phone, tablet and desktop sizes (set
`CHROMIUM_PATH` to use a browser that is already installed).

## Try it in two minutes

1. Type the sample student ID `s202077581`, or pick gender, college and degree.
2. The journey opens on today's station. Swipe, use the arrow keys, or tap the running track.
3. Tap the clock (آلة الزمن) to jump to any station's day, for example ceremony night.
4. On ceremony night: station 9 (tap a seat to see its view), 10 (the procession: no
   certificates are handed out, so the march past the stage is your moment) and 11 (the exit
   simulation and your bus).
5. "جولة المحكّمين" plays a guided tour through all of it.

## How it is built

```text
data/*.json  ->  src/data (checks and normalizes)  ->  src/engine (journey logic)  ->  screens and 3D
```

- `data/`: every date, college, gate, lot and text. Change the JSON and the site follows.
  Values the organizers have not confirmed carry `"estimate": true`, and the screen says so.
- `src/contracts/`: the shapes all parts agree on.
- `src/data/`: the adapter. The only file to swap when the real portal is connected.
- `src/engine/`: plain TypeScript, no React, tested on all 151 sample graduates.
- `src/components/` and `src/three/`: station cards and the 3D world.
- `src/registry/station-extras.tsx`: which panels and 3D scene each station shows.

`WORKSTREAMS.md` explains who owns which folder; `CLAUDE.md` holds the repo rules.

## Grading map

| Criterion             | Weight | In the app                                                                                                                                                                                                                    | In the code                                                                                                                  |
| --------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| User experience       | 30%    | Asked once, opens on today's station, one clear action per card, swipe or tap to jump, time machine, helper with suggested questions, easy-read and read-aloud                                                                | `src/components/shell`, `src/components/cards`, `src/engine/stations.ts`, `src/components/helper`                            |
| UI and motion         | 20%    | Running-track progress and countdown, opening film that hands off to the live stadium, a chapter and a 3D object on every card, celebrations (biggest on ceremony night), sound and haptics                                   | `src/components/chapters`, `src/three/objects`, `src/components/moments`, `src/components/shell/RunningTrack.tsx`            |
| Works on every device | 15%    | Phone, tablet and desktop at any width; full 3D, lite 3D or 2D map by device; works offline after one visit and installs on the home screen                                                                                   | `src/three/world/device-tier.ts`, `src/components/stadium/StadiumMap2D.tsx`, `src/pwa`, `public/sw.js`, `tests/e2e`          |
| Creativity            | 15%    | The view from any seat, the family light pillar, your moment on the big screens, "walk with me" in the procession, exit crowd simulation with exit waves, digital bus card, arrival advisor, family share page and story card | `src/three/stadium`, `src/three/procession`, `src/three/campus/ExitCrowd.tsx`, `src/components/exit`, `src/components/share` |
| System design         | 10%    | Change a date or a college in `data/` and every screen follows                                                                                                                                                                | `data/` -> `src/data` -> `src/engine` -> screens; `src/contracts`, `src/registry`                                            |
| Code quality          | 10%    | Unit tests for every stream, browser tests on three screen sizes, CI on every pull request                                                                                                                                    | `tests/`, `.github/workflows/ci.yml`, `CLAUDE.md`                                                                            |

## Requirements map

| Organizers' requirement                                | Where to see it                              | In the code                                                                    |
| ------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------------------ |
| Ask once: gender, college, degree                      | First screen                                 | `src/components/shell/Onboarding.tsx`, `src/state/journey-store.ts`            |
| Show only what applies to this graduate                | Every card; seat, row and gown day filled in | `src/engine/stations.ts`, `src/engine/personal-text.ts`                        |
| Open on today's station, with a date-change tool       | Clock button                                 | `src/engine/stations.ts`, `src/components/shell/TimeMachine.tsx`               |
| What to do now, what to bring, next appointment        | Every card                                   | `src/components/cards`                                                         |
| Swipe or scroll, tap to jump                           | Cards and running track                      | `src/components/shell/StationCarousel.tsx`, `RunningTrack.tsx`                 |
| Progress, countdown, name and college on every station | Header and track                             | `src/components/shell`, `src/components/cards/CardHeader.tsx`                  |
| Stadium map: zoom and rotate to the college's seats    | Station 9                                    | `src/three/stadium`, `src/components/stadium`                                  |
| Route gate -> procession start -> seat                 | Stations 8 and 9                             | `src/three/campus/WalkPaths.tsx`, `src/components/exit/GatePanel.tsx`          |
| Procession showing the graduate's place                | Station 10                                   | `src/three/procession`, `src/engine/line-up.ts`, `src/engine/moment.ts`        |
| March order: seat, program, line up, walk to exit gate | Stations 9 to 11                             | `src/engine/procession-route.ts`, `src/engine/exit.ts`, `data/procession.json` |
| Invite two guests free (tickets)                       | Station 4, `/ticket` page                    | `src/components/tickets`, `src/app/ticket/page.tsx`                            |
| Celebration per station, biggest on graduation day     | Every station                                | `src/components/moments`                                                       |
| Parking, buses and the exit                            | Stations 6, 7 and 11                         | `src/components/exit`, `src/three/campus`, `src/engine/exit.ts`                |
| Three.js 3D, Arabic, all devices                       | Everywhere                                   | `src/three`, `src/app/layout.tsx`, `playwright.config.ts`                      |
| Nothing hardcoded                                      | Edit any file in `data/`                     | `data/`, `src/data`, `src/contracts/data-files.ts`                             |
