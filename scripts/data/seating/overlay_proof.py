# Proof that data/seating-layout.json matches the organizers' CAD plan: draws every seat,
# block, screen and the stage from the JSON over a faded render of the plan. A dot sitting
# inside each CAD chair outline means the transcription is right.
# Usage: python3 scripts/data/seating/overlay_proof.py "<plan PDF path>" [output.png]
# Serves the seating station (features 11 to 13). Owner: stream 1 (data).
import json
import sys
from pathlib import Path

import pdfplumber
from PIL import Image, ImageDraw, ImageFont

from cad_plan import read_plan

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_OUTPUT = Path(__file__).with_name("seating-overlay.png")
PIXELS_PER_INCH = 120
# The part of the stadium to show, in frame meters: stage, seats, screens and the track.
VIEW_X = (-75.0, 70.0)
VIEW_Z = (-45.0, 45.0)
SEAT_RADIUS = 2.5


def seat_points(block: dict):
    """Seat positions, read the same way the 3D stadium reads them (see the layout's note)."""
    x0, z0 = block["origin"]
    for row in range(block["rows"]):
        for number in range(block["seatsPerRow"]):
            yield (x0 + number * block["seatSpacing"], z0 + row * block["rowSpacing"])


def draw_proof(pdf_path: str, output_path: Path) -> None:
    plan = read_plan(pdf_path)
    layout = json.loads((ROOT / "data" / "seating-layout.json").read_text(encoding="utf-8"))
    colleges = json.loads((ROOT / "data" / "colleges.json").read_text(encoding="utf-8"))
    color_of = {college["code"]: college["color"] for college in colleges["colleges"]}
    pixels_per_point = PIXELS_PER_INCH / 72

    def to_pixel(x: float, z: float) -> tuple[float, float]:
        page_x = plan.origin_points[0] + x * plan.points_per_meter
        page_y = plan.origin_points[1] + z * plan.points_per_meter
        return (page_x * pixels_per_point, page_y * pixels_per_point)

    with pdfplumber.open(pdf_path) as pdf:
        render = pdf.pages[0].to_image(resolution=PIXELS_PER_INCH).original.convert("RGB")
    canvas = Image.blend(render, Image.new("RGB", render.size, "white"), 0.45)
    pen = ImageDraw.Draw(canvas)
    font = ImageFont.load_default(size=11)

    stage = layout["stage"]
    (sx, sz), half_depth, half_width = stage["center"], stage["depth"] / 2, stage["width"] / 2
    pen.rectangle([to_pixel(sx - half_depth, sz - half_width), to_pixel(sx + half_depth, sz + half_width)], outline="#1f5fd1", width=3)
    for screen in layout["screens"]:
        x, _, z = screen["center"]
        half = screen["width"] / 2
        pen.rectangle([to_pixel(x - half, z - half), to_pixel(x + half, z + half)], outline="#1f5fd1", width=3)
    for block in layout["blocks"]:
        points = [to_pixel(x, z) for x, z in seat_points(block)]
        for px, py in points:
            pen.ellipse([px - SEAT_RADIUS, py - SEAT_RADIUS, px + SEAT_RADIUS, py + SEAT_RADIUS], fill=color_of[block["collegeCode"]], outline="black")
        left, top = min(p[0] for p in points), min(p[1] for p in points)
        right, bottom = max(p[0] for p in points), max(p[1] for p in points)
        pen.rectangle([left - 5, top - 5, right + 5, bottom + 5], outline="black")
        if block["id"].count("-") == 1:
            pen.text((left - 4, top - 18), block["id"], fill="black", font=font)

    crop = [*to_pixel(VIEW_X[0], VIEW_Z[0]), *to_pixel(VIEW_X[1], VIEW_Z[1])]
    canvas.crop(tuple(round(value) for value in crop)).save(output_path, optimize=True)
    seats = sum(block["rows"] * block["seatsPerRow"] for block in layout["blocks"])
    print(f"{seats} seats in the JSON, {len(plan.chairs)} chairs on the plan. Wrote {output_path}")


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit('Usage: python3 scripts/data/seating/overlay_proof.py "<plan PDF path>" [output.png]')
    draw_proof(sys.argv[1], Path(sys.argv[2]) if len(sys.argv) == 3 else DEFAULT_OUTPUT)
