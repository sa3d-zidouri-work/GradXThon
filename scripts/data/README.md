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

| Script                    | What it does                                                                                                                                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cad_plan.py`             | Finds every chair symbol (2,988) and the 12 screens on the plan and converts them to meters in the stadium frame. Scale: 9.74 points per meter (both stage dimensions and the 3 m screens agree). Origin: the center of the stadium's outline rings. |
| `seat_blocks.py`          | Groups chairs into lines, lines into regular blocks (an aisle starts a new block), and names each block after its seat zone: the first block of `CCM-MB` is `CCM-MB`, the next ones `CCM-MB-2`, `CCM-MB-3`, from the stage backward.                 |
| `build_seating_layout.py` | Writes the blocks and screens into `data/seating-layout.json`. The field, stage and gates in that file are set by hand and kept.                                                                                                                     |
| `overlay_proof.py`        | Draws every seat, block, screen and the stage from the JSON over the plan: `seating/seating-overlay.png`. Each dot sitting in a CAD chair proves the transcription.                                                                                  |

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
