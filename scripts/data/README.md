# Data scripts (stream 1)

These scripts turn the organizers' files into the JSON in `/data`. The app never runs them;
they run once when a source file changes, and their output is committed. Each script says in
its header what it reads and writes.

They are Python because they read CAD vector drawings. Setup:

```bash
pip install pdfplumber pillow
```

## Seating: `seating/`

Source: the organizers' CAD seating plan, `مخطط الجلوس.pdf` (organizer pack, folder 2), drawn
to scale for Class 56.

| Script                    | What it does                                                                                                                                                                                                                                                                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cad_plan.py`             | Finds every chair symbol (2,988) and the 12 screens on the plan and converts them to meters in the stadium frame. Scale: 9.74 points per meter (both stage dimensions and the 3 m screens agree). Origin: the center of the stadium's outline rings.                                                                                               |
| `seat_blocks.py`          | Groups chairs into lines, lines into regular blocks (an aisle starts a new block), and names each block after its seat zone: the first block of `CCM-MB` is `CCM-MB`, the next ones `CCM-MB-2`, `CCM-MB-3`, from the stage backward, and lists the blocks in the order their graduates walk (women first, then each zone from the stage backward). |
| `build_seating_layout.py` | Writes the blocks and screens into `data/seating-layout.json`. The field, stage and gates in that file are set by hand and kept.                                                                                                                                                                                                                   |
| `overlay_proof.py`        | Draws every seat, block, screen and the stage from the JSON over the plan: `seating/seating-overlay.png`. Each dot sitting in a CAD chair proves the transcription.                                                                                                                                                                                |

```bash
python3 scripts/data/seating/build_seating_layout.py "<path>/مخطط الجلوس.pdf"
npx prettier --write data/seating-layout.json
python3 scripts/data/seating/overlay_proof.py "<path>/مخطط الجلوس.pdf"
```

What the plan gives and what we chose:

- From the plan: every chair, the women's undergraduate and graduate bands by college, the
  men's bands by college (counts 165, 277, 337, 348, 606, 624 match its labels), the stage
  (17.57 m x 36.31 m) and the screens.
- Our estimates (`"estimate": true`): the plan does not split men by degree, so graduate
  studies take the first two lines of their college's front section; screen height; the
  field size; gates 1, 2 and 4, placed from the organizers' gate map, which is not to scale.
  Gate 3 is the plan's own student entrance in the south-east corner.
- Reading a block: seat (row r, number n) sits at origin + ((n - 1) x seatSpacing along +x,
  (r - 1) x rowSpacing along +z). Seats in a row run away from the stage, 1.2 m apart; rows
  sit side by side, 0.5 m apart. Every chair faces the stage. `tests/content` checks that
  every mock graduate's seat exists and that no two seats overlap.

## Campus, parking and buses: `campus/`

Source: the organizers' approved parking and bus map for Class 57 (`خريطة المواقف والحافلات
المعتمدة.jpg`, organizer pack folder 4, sent Dec 7 2026), a north-up satellite map with the
stadium, every lot by category, the six colored bus lines, their stop signs, the two stadium
points and the three vehicle gates. It replaces the Class 56 bus plan.

| Script                     | What it does                                                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `map_frame.py`             | Converts map pixels to meters in the stadium frame: 0.83 m per pixel (the pitch is about 105 m and the CAD outer wall 242 m), frame bearing 60 degrees, origin at the pitch's center.                         |
| `traced-official-map.json` | The points traced by hand on that map, in pixels: lots, bus paths and stops, the stadium points and vehicle gates, buildings, roads, and the arrival and exit walks.                                          |
| `build_campus.py`          | Converts the traced points and fills the geometry, matched by id, into `data/campus.json`, `data/parking.json` and `data/bus-lines.json`. Names, categories and stop lists in those files are edited by hand. |
| `overlay_proof.py`         | Draws everything from the JSON back over the map: `campus/campus-overlay.png`. Each shape sitting on its printed lot, line or sign proves the tracing.                                                        |

```bash
python3 scripts/data/campus/build_campus.py
npx prettier --write data/campus.json data/parking.json data/bus-lines.json
python3 scripts/data/campus/overlay_proof.py "<path>/خريطة المواقف والحافلات المعتمدة.jpg"
```

What the maps give and what we chose:

- From the approved map: the lots and their category (families, students, female students,
  faculty, families at the consulate lots, VIPs, extra lots), the six bus lines and their
  stops, stadium point 1 (blue, green and orange lines) and stadium point 2 (pink, brown and
  purple lines), where riders get off before the ceremony and board after it, and vehicle
  gates 1 to 3. From the organizers' talk: the family fill order (59, 42, 73, ...) and which
  gate each category uses.
- Our estimates (`"estimate": true`): exact outlines and stop positions, lot capacities (the
  organizers' spreadsheet has not arrived, so they are empty), building footprints and roads
  (traced on the Class 56 plan and moved onto this map by the lots both maps share), the
  graduates' walks, and the prayer spots in `prayer.json`. `tests/content` checks that every
  lot, stop, walk, exit and station text lines up.
