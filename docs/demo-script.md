# Demo script: judging on Tuesday 8 December

Four minutes, in the order the judges weigh things (UX 30, UI and motion 20, devices 15,
creativity 15, system design 10, code quality 10). Button names are quoted in Arabic as they
appear on screen. If hands get busy, `/?tour` (or the round play button in the bottom corner)
plays the whole journey by itself in about two minutes.

## Before the judges arrive (30 minutes before)

1. Open the live site on the laptop and on two phones (one iPhone, one Android), once each, so
   the 3D and the offline copy are cached.
2. Laptop: Chrome, full screen, zoom 100%, sound on. Click once anywhere so sound is allowed.
3. Phones: silent switch off (an iPhone on silent mutes web sound), brightness up.
4. Start each phone fresh: "تعديل بياناتي" (pencil in the header), or a private tab. On a fresh
   device the opening film plays once as the journey starts: let it run, it is part of the show.
5. Backup: `npm run build && npm run start` on the laptop with the phone hotspot, in case the
   venue Wi-Fi fails. Screenshots of every show are in the project files (`wow/`, `qa/`).
6. If the projector laptop stutters in 3D, switch the stadium to "3D خفيف" or "2D" (top of
   the 3D view). Say it out loud: that switch is the device tiers working.

## The four minutes

| Time | Who       | Do                                                                                                                                                                                                         | Say                                                                                                                                 |
| ---- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 0:00 | Presenter | Hold up a phone.                                                                                                                                                                                           | Today a graduate gets long messages and PDFs. We give each one a journey that knows who they are and what day it is.                |
| 0:15 | Phone     | Type `s202077581`, press "ابدأ رحلتي". The opening film plays, then the journey opens on the station that matters today (in December that is station 1, which opens 21 March) with رهف's name and college. | Three questions once, or just the student ID. It opens on today's station, in Riyadh time. One clear action.                        |
| 0:40 | Phone     | Scroll the card: what to do now, what is hers, what to bring, the next appointment. Swipe to the next station: its chapter plays and the gold streak runs around the track.                                | Only what applies to her: her gown day, her gate, her seat.                                                                         |
| 1:00 | Laptop    | Same graduate on the big screen. The clock in the header ("آلة الزمن"), then "بداية الحفل". The live banner shows what is happening now.                                                                   | The time machine lets you live any day of the journey. Here is ceremony night.                                                      |
| 1:15 | Laptop    | Station 9: the 3D stadium with her seat lit. Tap any chair to see its view, then "اجلس في مقعدك".                                                                                                          | Built from the organizers' CAD seating plan. Tap any chair and the camera sits there.                                               |
| 1:40 | Phone     | On the phone: "اجلس في مقعدك" and turn around with the phone. Her name is on the big screens.                                                                                                              | Raise your phone and look around from your own seat, months before the night.                                                       |
| 2:00 | Laptop    | Station 10: the procession. Press "امشِ معي", then "لحظتي".                                                                                                                                                 | The organizers told us there is no certificate handover, so the march past the stage is the moment. She sees her place in the line. |
| 2:25 | Laptop    | Station 11: the exit crowd simulation, the meeting point and her bus card.                                                                                                                                 | Thousands of people leave in waves; each graduate knows their exit, their family's meeting point and their bus.                     |
| 2:45 | Laptop    | Under the header: "ليلتك في دقيقة". Let 20 seconds play.                                                                                                                                                   | Her whole night in one minute, drawn on the approved campus map: lot, bus, gate, seat, march, exit.                                 |
| 3:05 | Phone     | The share menu under the card: "افتح بطاقة الخريج". Tilt the phone. Then station 4: invite a guest by name and open the ticket.                                                                            | The family gets a pass and a guide; each of the two free guests gets a ticket with a gate code.                                     |
| 3:30 | Laptop    | Open the README grading map.                                                                                                                                                                               | All data lives in JSON, an adapter checks it, a tested engine decides, screens only draw. The real portal plugs in at one file.     |
| 3:50 | Phone     | Shake the phone (an iPhone allows motion after "اجلس في مقعدك" asked for it).                                                                                                                              | And when it is done, the whole class celebrates with you.                                                                           |

## If a judge asks

- **Is anything hardcoded?** No. Dates, colleges, gates, lots, bus lines and texts are in
  `data/`. With `npm run dev` running, change `seat_row` for `s202077581` from 1 to 3 in
  `data/graduates.json` and the seat, the pass and the night film all move. Undo with
  `git checkout data/`.
- **How would it connect to the real ceremony portal?** Swap `src/data` (the adapter) to read
  from the portal's API. The shapes are in `src/contracts`; nothing else changes.
- **Is the helper an AI?** Not yet: it answers from `data/faq.json` by keyword, personalized
  with the graduate's own seat and dates, with no API key. The `/api/ask` route can call a
  model later without changing the page.
- **What is an estimate?** Positions traced from the organizers' images (seats, lots, walks),
  exit timings and prayer spots. They carry `"estimate": true` in the data and the screen
  says so.
- **Weak phone, slow network?** The 3D picks full, light or a 2D map by device; after one visit
  the app works offline and installs on the home screen.
- **How is it tested?** Unit tests for the engine on all 151 sample graduates and for every
  stream, browser tests on phone, tablet and desktop sizes, all run by CI on every pull request.
