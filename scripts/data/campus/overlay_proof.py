# Proof that data/campus.json, data/parking.json and data/bus-lines.json match the organizers'
# bus plan: converts every lot, building, road, stop, bus path and walk back to map pixels and
# draws it over the plan. Shapes sitting on the plan's own lots and lines prove the tracing.
# Usage: python3 scripts/data/campus/overlay_proof.py "<bus plan PDF path>" [output.png]
# Serves the campus, parking and bus features (16, 18, 20 to 24). Owner: stream 1 (data).
import json
import sys
from pathlib import Path

from PIL import ImageDraw, ImageFont

from map_frame import render_bus_plan, to_pixel

ROOT = Path(__file__).resolve().parents[3]
DEFAULT_OUTPUT = Path(__file__).with_name("campus-overlay.png")
# The part of the plan that holds the campus, in map pixels: left, top, right, bottom.
VIEW = (230, 720, 2110, 2760)
OUTPUT_SCALE = 0.6
CATEGORY_COLORS = {
    "family": "#1f5fd1",
    "singles": "#1e8a3c",
    "vip": "#0f7f7a",
    "male-students": "#8b5a2b",
    "female-students": "#c2186b",
    "faculty": "#e08a1e",
    "staff": "#b07a00",
    "overflow": "#555555",
}


def read(file_name: str) -> dict:
    return json.loads((ROOT / "data" / file_name).read_text(encoding="utf-8"))


def pixels(points: list) -> list:
    return [to_pixel(point) for point in points]


def draw_proof(pdf_path: str, output_path: Path) -> None:
    campus, parking, bus_lines = read("campus.json"), read("parking.json"), read("bus-lines.json")
    canvas = render_bus_plan(pdf_path)
    pen = ImageDraw.Draw(canvas)
    font = ImageFont.load_default(size=22)
    color_of_category = {category["id"]: CATEGORY_COLORS[category["id"]] for category in parking["categories"]}

    for road in campus["roads"]:
        pen.line(pixels(road["path"]), fill="#777777", width=4)
    for lot in parking["lots"]:
        outline = pixels(lot["polygon"])
        pen.polygon(outline, outline=color_of_category[lot["categoryId"]], width=5)
        pen.text(outline[0], lot["id"], fill=color_of_category[lot["categoryId"]], font=font)
    for building in campus["buildings"]:
        outline = pixels(building["footprint"])
        pen.polygon(outline, outline="black", width=5)
        pen.text(outline[0], building["id"], fill="black", font=font)
    for line in bus_lines["lines"]:
        pen.line(pixels(line["path"]), fill=line["color"], width=6)
        for stop in line["stops"]:
            x, y = to_pixel(stop["position"])
            pen.ellipse([x - 12, y - 12, x + 12, y + 12], fill="white", outline=line["color"], width=6)
    walks = [plan["walkPath"] for plan in campus["arrivalPlans"] + campus["exitPlans"]]
    for walk in walks:
        pen.line(pixels(walk), fill="#d11f1f", width=4)
    for landmark in campus["landmarks"]:
        x, y = to_pixel(landmark["position"])
        pen.rectangle([x - 8, y - 8, x + 8, y + 8], fill="#d11f1f")

    view = canvas.crop(VIEW)
    view = view.resize((round(view.width * OUTPUT_SCALE), round(view.height * OUTPUT_SCALE)))
    view.convert("RGB").quantize(colors=256).save(output_path, optimize=True)
    print(f"Wrote {output_path}")


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit('Usage: python3 scripts/data/campus/overlay_proof.py "<bus plan PDF path>" [output.png]')
    draw_proof(sys.argv[1], Path(sys.argv[2]) if len(sys.argv) == 3 else DEFAULT_OUTPUT)
