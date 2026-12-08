# رحلة الخريج: Class 57 graduate journey

An Arabic and English web app that replaces long ceremony messages with a guided journey of 11 stations.
It asks three questions once, opens on today's station (Riyadh time) and shows each graduate
what to do now, when, where, and one clear action, with a live 3D stadium and campus built
from the organizers' maps. Built for the KFUPM GradXThon, December 2026.

**Live:** https://gradxthon-production.up.railway.app · **Judge tour:** add `/?tour` ·
**Demo mode:** add `/?demo` · **Demo script:** [`docs/demo-script.md`](docs/demo-script.md)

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

- **Let it play:** open `/?tour` and press "ابدأ الجولة". A sample graduate is picked, and all
  11 stations play by themselves in about three minutes: each one says what to notice and
  glides down to its 3D scene. It ends on a QR code that opens the same journey on your phone,
  then a screen of what makes it different and how it is built, and the shows below.
- **Pitch mode:** open `/?demo` for the team and the idea, then "ابدأ رحلة … من المحطة 1"
  starts the first sample graduate at station 1.
- **Or drive it yourself:** type the sample student ID `s202077581`, press "ابدأ رحلتي", then
  use the clock ("آلة الزمن") in the header to jump to ceremony night. Tap a number on the
  running track, or swipe the card: station 9 is your seat, 10 the procession, 11 the exit.
- **Switch the look or the language:** the moon in the header turns on the night look, and
  "EN" switches every screen, film and 3D label to English.

| Show                            | Where                             | What happens                                                                                                                                                                                                                                                                              |
| ------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opening film                    | First visit                       | Plays once as the journey opens and hands off to the live 3D stadium ("تخطي" skips it)                                                                                                                                                                                                    |
| Chapter and 3D object           | Every station                     | A short chapter opens each station once (replay any time): seating's is a film made from the organizers' Class 55 stage photo, the rest play live in 3D. Each card has its own small 3D object; on strong devices the gown pickup card shows detailed 3D graduates in their college satin |
| الملعب يناديك (opening show)    | Under the header                  | The stadium lights up at night, a follow spot finds your own chair and your name appears with a cheer                                                                                                                                                                                     |
| ليلتك في دقيقة (night film)     | Under the header                  | Your whole ceremony night drawn on the campus map: lot, bus, gate, seat, march, exit, with a clock                                                                                                                                                                                        |
| اجلس في مقعدك (seat look)       | Station 9, under the 3D stadium   | Sit in your own chair; turn the phone (or drag) to look around; your name is on the big screens                                                                                                                                                                                           |
| بطاقة الخريج (graduation pass)  | Share menu under the station card | A hologram pass with your seat and gate that shimmers as the phone tilts; the QR opens the family page                                                                                                                                                                                    |
| Stride trail and done stamp     | Running track and every card      | Moving between stations runs a gold streak around the track; a finished station gets a stamp                                                                                                                                                                                              |
| Shake to celebrate              | Anywhere on a phone               | Shake the phone and the class celebrates with you: fireworks, caps and a cheer                                                                                                                                                                                                            |
| الليلة كاملة، حيّة (whole night) | Under the header                  | The whole ceremony night plays on the campus and stadium as one world: cars, buses, lots, crowds, the march                                                                                                                                                                               |
| زاوية المشاهدة (ride the march) | Station 10, under the procession  | Watch your march through your own eyes, from behind you, from the stands or from above                                                                                                                                                                                                    |
| Sit anywhere, see anyone        | Station 9, "اجلس في مقعدك"        | Tap any chair or family seat to sit there, or a college block to follow its line                                                                                                                                                                                                          |
| فكّ الاستاد (living model)       | Station 9, under the 3D stadium   | Stands, stage, screens, masts and gates lift apart with their names, then click back together                                                                                                                                                                                             |
| لقطتك في هذه المحطة (snapshot)  | End of every station card         | Frame a photo (or the stamp) in KFUPM colors for a post or a story, share it, and see the class wall                                                                                                                                                                                      |
| رحلتي بالصور (journey album)    | End of the journey                | Every station's snapshot in one album and one collage to share                                                                                                                                                                                                                            |
| صوري (find my photos)           | Station 11, `/photos`             | After the ceremony, one selfie finds every event photo you are in; the face check stays on the phone                                                                                                                                                                                      |

Sound and vibration start after the first tap (a browser rule); an iPhone on silent mutes
web sound.

## How it is built

```text
data/*.json  ->  src/data (checks and normalizes)  ->  src/engine (journey logic)  ->  screens and 3D
```

- `data/`: every date, college, gate, lot, bus line and text. Change the JSON and the site
  follows. Values the organizers have not confirmed carry `"estimate": true` in the data files.
- `src/contracts/`: the shapes all parts agree on.
- `src/data/`: the adapter. The only file to swap when the real portal is connected.
- `src/engine/`: plain TypeScript, no React, tested on all 151 sample graduates.
- `src/components/` and `src/three/`: station cards, the shows and the 3D world.
- `src/registry/station-extras.tsx`: which panels and 3D scene each station shows.
- `src/app/api/ask`: the helper's answers, scripted from `data/faq.json` (no AI key); the
  same route can call a model later without changing the page.

`WORKSTREAMS.md` explains who owns which folder; `CLAUDE.md` holds the repo rules.

## Grading map

Weights are the organizers' official ones.

| Criterion             | Weight | In the app                                                                                                                                                                                                                                                                                                                                                                                                                           | In the code                                                                                                                                                                                                                             |
| --------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User experience       | 30%    | Asked once (or one student ID), opens on today's station, one card per station with what to do now, what is yours, what to bring and the next appointment, one clear action, swipe or tap the running track, time machine, helper with suggested questions, easy-read and read-aloud                                                                                                                                                 | `src/components/shell`, `src/components/cards`, `src/engine/stations.ts`, `src/components/helper`                                                                                                                                       |
| UI and motion         | 20%    | Light KFUPM look by default with a night switch, Arabic and English, the running track with the countdown, an opening film that hands off to the live stadium, a chapter and a 3D object on every card, gold stride trail and done stamp, opening show, night film, celebrations that grow to fireworks on ceremony night                                                                                                            | `src/app/theme.css`, `src/i18n`, `src/components/shell/RunningTrack.tsx`, `src/components/chapters`, `src/three/objects`, `src/components/moments`                                                                                      |
| Works on every device | 15%    | Phone, tablet and desktop at any width; full 3D, light 3D or a 2D map chosen by the device (or by hand); works offline after one visit and installs on the home screen; motion and tilt on phones                                                                                                                                                                                                                                    | `src/three/world/device-tier.ts`, `src/components/stadium/FlatSeating.tsx`, `src/pwa`, `public/sw.js`, `tests/e2e`                                                                                                                      |
| Creativity            | 15%    | Sit in your seat and look around, the view from any chair, your name on the big screens, graduates in the real KFUPM gowns (bisht or gown with the college satin), "walk with me" in the procession, exit crowd simulation, the whole night alive, ride the march, sit anywhere, the stadium as a living model, station snapshots with a class wall, find my photos, hologram pass, guest tickets, live family companion, judge tour | `src/components/moments/seat-look`, `src/three/stadium`, `src/three/figures`, `src/three/procession`, `src/three/campus/ExitCrowd.tsx`, `src/components/share`, `src/components/tickets`, `src/components/station-photos`, `src/photos` |
| System design         | 10%    | Change a date, a college or a lot in `data/` and every screen, film and 3D scene follows; the real portal plugs in at one adapter                                                                                                                                                                                                                                                                                                    | `data/` -> `src/data` -> `src/engine` -> screens; `src/contracts`, `src/registry`                                                                                                                                                       |
| Code quality          | 10%    | Unit tests for every stream, browser tests on three screen sizes, CI on every pull request, one job per file with a header saying which requirement it serves                                                                                                                                                                                                                                                                        | `tests/`, `.github/workflows/ci.yml`, `CLAUDE.md`                                                                                                                                                                                       |

## Requirements map

| Organizers' requirement                                  | Where to see it                                       | In the code                                                                                             |
| -------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Ask once: gender, college, degree                        | First screen (or the student ID)                      | `src/components/shell/Onboarding.tsx`, `GraduateLookup.tsx`, `src/state/journey-store.ts`               |
| Show only what applies to this graduate                  | Every station; seat, row and gown day filled in       | `src/engine/stations.ts`, `src/engine/personal-text.ts`                                                 |
| Open on today's station, with a date-change tool         | Opens on today; the clock ("آلة الزمن") in the header | `src/engine/stations.ts`, `src/components/shell/TimeMachine.tsx`                                        |
| What to do now, what to bring, next appointment          | Every station card                                    | `src/components/cards`                                                                                  |
| Swipe or scroll, tap to jump                             | Swipe the card, tap a number on the running track     | `src/components/shell/StationCarousel.tsx`, `RunningTrack.tsx`                                          |
| Progress, countdown, name and college on every station   | Running track, header and every card                  | `src/components/shell/RunningTrack.tsx`, `CeremonyCountdown.tsx`, `src/components/cards/CardHeader.tsx` |
| Stadium map: zoom and rotate to the college's seats      | Station 9                                             | `src/three/stadium`, `src/components/stadium`                                                           |
| Route gate -> seat, then the march                       | Stations 8 and 9                                      | `src/three/campus/WalkPaths.tsx`, `src/components/exit/GatePanel.tsx`                                   |
| Procession showing the graduate's place (no certificate) | Station 10                                            | `src/three/procession`, `src/engine/line-up.ts`, `src/engine/moment.ts`                                 |
| March order: seat, program, line up, walk to own exit    | Stations 9 to 11                                      | `src/engine/procession-route.ts`, `src/engine/exit.ts`, `data/procession.json`                          |
| Invite two guests free (tickets)                         | Station 4, `/ticket` page                             | `src/components/tickets`, `src/app/ticket/page.tsx`                                                     |
| Parking, buses and the exit on the approved map          | Stations 6, 7 and 11                                  | `data/parking.json`, `data/bus-lines.json`, `src/three/campus`, `src/engine/exit.ts`                    |
| Celebration per station, biggest on graduation day       | Every station                                         | `src/components/moments`                                                                                |
| Three.js 3D, Arabic (and English), all devices           | Everywhere                                            | `src/three`, `src/i18n`, `src/app/layout.tsx`, `playwright.config.ts`                                   |
| Nothing hardcoded                                        | Edit any file in `data/`                              | `data/`, `src/data`, `src/contracts/data-files.ts`                                                      |

## Organizers' updates we follow

- **No certificate handover (Dec 7):** station 10 is the procession. Graduates sit, the program
  starts, then they line up and march past the stage; men leave by the men's exit and women by the
  women's exit.
- **Free guest tickets (Dec 7):** every graduate invites two people; each gets a ticket page
  with a gate code that fails if the name is edited.
- **Approved parking and bus map (Dec 7):** lots, bus lines and stops follow the new map.
  Positions traced from images are marked as estimates.
