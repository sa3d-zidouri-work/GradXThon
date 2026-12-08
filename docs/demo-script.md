# Demo script: the final pitch

Seven minutes of live demo, then five minutes of questions, no slides, in the organizers'
order: the team, a graduate entering at station 1, key stations, the stadium (seating and the
march), the phone, and what makes it different with the system design. Demo mode carries each
part: `/?demo` opens the title screen, and the judge tour menu ("جولة المحكّمين", the round
button in the bottom corner) has shortcuts to the team screen, station 1, the stadium stop,
the phone QR and the closing screen. Button names are quoted in Arabic as they appear on screen.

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

## The seven minutes

| Time | Where  | Do                                                                                                                                                                                                                              | Say                                                                                                                       |
| ---- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 0:00 | Laptop | Open `/?demo`: the title screen with the team and the idea.                                                                                                                                                                     | Introduce the team. Today a graduate gets long messages and PDFs; we give each one a journey that knows the day.          |
| 0:40 | Laptop | Press the gold "ابدأ رحلة رهف الخالدي من المحطة 1". The journey opens on station 1 as the first sample graduate, on the day it opens.                                                                                           | One graduate, one clear action today. Everything comes from her record: name, college, seat, gate.                        |
| 1:00 | Laptop | Key stations with "التالية": gown pickup (the real bisht or gown in her college satin), invitations (two free tickets with a gate code), parking, gate.                                                                         | Only what applies to her. Each station opens on its own day, and the time machine at the top jumps between them.          |
| 3:00 | Laptop | Tour menu, "الملعب": the tour plays the stadium stop for رهف: the view from her seat, the stadium part by part, her chair (tap any chair, then close), and walking with her in the march. "إيقاف مؤقت" or "التالي" as you talk. | Built from the organizers' seating plan: her seat, any seat, the stadium's parts, and her march past the stage.           |
| 4:45 | Both   | The tour moves on by itself to station 11, then the phone QR: a judge scans it. On the phone, "اجلس في مقعدك" and turn around with the phone.                                                                                   | The same journey opens on any phone, on the same day and station. Look around from your own seat, months early.           |
| 5:45 | Laptop | The closing screen follows the QR ("ما يميّزنا" in the tour menu opens it too): six standout features and the diagram data → adapter → engine → screens.                                                                         | All data is JSON, an adapter checks it, a tested engine decides, screens only draw. The real portal plugs in at one file. |
| 6:40 | Laptop | Close the screen and leave the journey on show for questions.                                                                                                                                                                   | Thank the judges.                                                                                                         |

If hands get busy, the tour menu's "ابدأ الجولة" plays all eleven stations by itself in about
three minutes, ends on the phone QR and the closing screen, and has Pause and Next.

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
  exit timings and prayer spots. They carry `"estimate": true` in the data.
- **Weak phone, slow network?** The 3D picks full, light or a 2D map by device; after one visit
  the app works offline and installs on the home screen.
- **How is it tested?** Unit tests for the engine on all 151 sample graduates and for every
  stream, browser tests on phone, tablet and desktop sizes, all run by CI on every pull request.
