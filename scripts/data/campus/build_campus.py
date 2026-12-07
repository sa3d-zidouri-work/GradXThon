# Turns the points traced on the organizers' approved parking and bus map
# (traced-official-map.json, in map pixels) into meters in the stadium frame and writes them into data/campus.json, data/parking.json
# and data/bus-lines.json. Names, categories and stop lists in those files are edited by hand;
# this script only fills in the geometry, matched by id.
# Usage: python3 scripts/data/campus/build_campus.py
# Serves the campus, parking and bus features (16, 18, 20 to 24). Owner: stream 1 (data).
import json
import math
from pathlib import Path

from map_frame import to_frame

ROOT = Path(__file__).resolve().parents[3]
TRACED_PATH = Path(__file__).with_name("traced-official-map.json")
# The stadium's outer wall from the CAD seating plan: two straight sides 72.4 m long joined by
# half circles of 84.8 m radius, centered on the field.
STADIUM_STRAIGHT_HALF_LENGTH = 36.2
STADIUM_END_RADIUS = 84.8
STADIUM_POINTS_PER_END = 12


def traced(section: dict, key: str) -> list:
    if key not in section:
        raise SystemExit(f"{key} has no traced points in {TRACED_PATH.name}")
    return section[key]


def to_path(pixels: list) -> list:
    return [to_frame(pixel) for pixel in pixels]


def stadium_outline() -> list:
    points = []
    for end, center_x in ((1, STADIUM_STRAIGHT_HALF_LENGTH), (-1, -STADIUM_STRAIGHT_HALF_LENGTH)):
        for step in range(STADIUM_POINTS_PER_END + 1):
            angle = math.pi * (step / STADIUM_POINTS_PER_END - 0.5) + (0 if end == 1 else math.pi)
            points.append(
                [
                    round(center_x + STADIUM_END_RADIUS * math.cos(angle), 1),
                    round(STADIUM_END_RADIUS * math.sin(angle), 1),
                ]
            )
    return points


def fill_campus(campus: dict, trace: dict) -> None:
    for building in campus["buildings"]:
        is_stadium = building["id"] == "36"
        building["footprint"] = (
            stadium_outline() if is_stadium else to_path(traced(trace["buildings"], building["id"]))
        )
    for road in campus["roads"]:
        road["path"] = to_path(traced(trace["roads"], road["id"]))
    for landmark in campus["landmarks"]:
        landmark["position"] = to_frame(traced(trace["landmarks"], landmark["id"]))
    for plan in campus["arrivalPlans"]:
        plan["walkPath"] = to_path(traced(trace["arrivalWalks"], plan["gender"]))
    for plan in campus["exitPlans"]:
        walk = to_path(traced(trace["exitWalks"], plan["exitName"]))
        plan["exitPosition"] = walk[0]
        plan["walkPath"] = walk
        plan["meetingPoint"]["position"] = to_frame(traced(trace["meetingPoints"], plan["exitName"]))


def fill_parking(parking: dict, trace: dict) -> None:
    for lot in parking["lots"]:
        lot["polygon"] = to_path(traced(trace["lots"], lot["id"]))


def fill_bus_lines(bus_lines: dict, trace: dict) -> None:
    for line in bus_lines["lines"]:
        line["path"] = to_path(traced(trace["busPaths"], line["id"]))
        for stop in line["stops"]:
            stop["position"] = to_frame(traced(trace["busStops"], stop["id"]))


def update(file_name: str, fill) -> None:
    path = ROOT / "data" / file_name
    content = json.loads(path.read_text(encoding="utf-8"))
    fill(content, json.loads(TRACED_PATH.read_text(encoding="utf-8")))
    path.write_text(json.dumps(content, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {path}")


if __name__ == "__main__":
    update("campus.json", fill_campus)
    update("parking.json", fill_parking)
    update("bus-lines.json", fill_bus_lines)
    print("Run `npx prettier --write data` to format them.")
