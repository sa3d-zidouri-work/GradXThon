# Writes the chairs and screens of the organizers' CAD seating plan into
# data/seating-layout.json. The field, stage and gates in that file are measured by hand and kept.
# Usage: python3 scripts/data/seating/build_seating_layout.py "<path to مخطط الجلوس.pdf>"
# Serves the seating station (features 11 to 13) and the procession. Owner: stream 1 (data).
import json
import sys
from collections import Counter
from pathlib import Path

from cad_plan import read_plan
from seat_blocks import chair_lines, name_zones, regular_blocks

LAYOUT_PATH = Path(__file__).resolve().parents[3] / "data" / "seating-layout.json"
# The plan is a top view; the screens' height above the ground is our estimate.
SCREEN_CENTER_HEIGHT = 3.5
SCREEN_WIDTH = 3
SCREEN_HEIGHT = 2


def build(pdf_path: str) -> dict:
    plan = read_plan(pdf_path)
    blocks = name_zones(regular_blocks(chair_lines(plan.chairs)))
    layout = json.loads(LAYOUT_PATH.read_text(encoding="utf-8"))
    layout["screens"] = [
        {
            "id": f"S{number}",
            "center": [x, SCREEN_CENTER_HEIGHT, z],
            "width": SCREEN_WIDTH,
            "height": SCREEN_HEIGHT,
        }
        for number, (x, z) in enumerate(plan.screen_centers, start=1)
    ]
    layout["blocks"] = [block.as_json() for block in blocks]
    return layout


def print_summary(layout: dict) -> None:
    seats = Counter()
    for block in layout["blocks"]:
        seats[(block["collegeCode"], block["group"])] += block["rows"] * block["seatsPerRow"]
    for (college, group), count in sorted(seats.items()):
        print(f"{college} {group}: {count} seats")
    print(f"{len(layout['blocks'])} blocks, {sum(seats.values())} seats, {len(layout['screens'])} screens")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit('Usage: python3 scripts/data/seating/build_seating_layout.py "<plan PDF path>"')
    new_layout = build(sys.argv[1])
    LAYOUT_PATH.write_text(json.dumps(new_layout, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print_summary(new_layout)
    print(f"Wrote {LAYOUT_PATH}. Run `npx prettier --write data` to format it.")
