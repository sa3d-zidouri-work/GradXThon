# Reads the VIP and faculty chairs from the organizers' CAD seating plan ("مخطط الجلوس.pdf")
# and writes data/official-seats.json, in meters in the stadium frame (src/contracts/scene.ts).
# The plan draws 75 black VIP armchairs ("75 PXA") in three columns facing the stage, and the
# faculty block ("300 PXA") as grey chairs in diagonal rows of five south of them.
# Run: python3 scripts/data/seating/official_seats.py "<path to مخطط الجلوس.pdf>"
# Feature 11. Owner: stream 1 (data).
import json
import math
import re
import sys
from pathlib import Path

import pdfplumber

from cad_plan import POINTS_PER_METER, _field_center, _rounded_color

OUTPUT = Path(__file__).resolve().parents[3] / "data" / "official-seats.json"

# The VIP armchair is a black rectangle of about 0.79 m x 0.67 m between the stage and the
# graduates; the faculty chair is a grey outline of about 0.64 m x 0.38 m.
VIP_AREA = {"x": (-44, -36), "z": (-15, 14)}
VIP_SIZE = {"width": (0.75, 0.83), "depth": (0.64, 0.71)}
FACULTY_AREA = {"x": (-46, -19), "z": (4, 36)}
FACULTY_MIN_WIDTH = 0.5
BLACK = (0.0, 0.0, 0.0)
GREY = (0.502, 0.502, 0.502)


def _inside(point: tuple[float, float], area: dict) -> bool:
    return area["x"][0] < point[0] < area["x"][1] and area["z"][0] < point[1] < area["z"][1]


def _row_heading(chairs: list[tuple[float, float]]) -> float:
    """Turn (radians about +y) that makes a chair facing -x face the stage, square to its row.
    Each chair's nearest neighbor sits beside it in the same row of five."""
    sum_x = sum_z = 0.0
    for x, z in chairs:
        nx, nz = min((c for c in chairs if c != (x, z)), key=lambda c: math.dist(c, (x, z)))
        dx, dz = nx - x, nz - z
        if dx < 0:
            dx, dz = -dx, -dz
        sum_x, sum_z = sum_x + dx, sum_z + dz
    # The row runs along (sum_x, sum_z); facing is square to it, toward the stage (-x).
    face_x, face_z = -abs(sum_z), (sum_x if sum_z > 0 else -sum_x)
    length = math.hypot(face_x, face_z)
    face_x, face_z = face_x / length, face_z / length
    # A turn of t about +y sends (-1, 0, 0) to (-cos t, 0, sin t).
    return round(math.atan2(face_z, -face_x), 3)


def read_official_seats(pdf_path: str) -> dict:
    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[0]
        origin_x, origin_y = _field_center(page)

        def center(shape: dict) -> tuple[float, float]:
            return (
                round(((shape["x0"] + shape["x1"]) / 2 - origin_x) / POINTS_PER_METER, 2),
                round(((shape["top"] + shape["bottom"]) / 2 - origin_y) / POINTS_PER_METER, 2),
            )

        def size(shape: dict) -> tuple[float, float]:
            return (
                (shape["x1"] - shape["x0"]) / POINTS_PER_METER,
                (shape["bottom"] - shape["top"]) / POINTS_PER_METER,
            )

        vip = [
            center(rect)
            for rect in page.rects
            if _rounded_color(rect) == BLACK
            and _inside(center(rect), VIP_AREA)
            and VIP_SIZE["width"][0] < size(rect)[0] < VIP_SIZE["width"][1]
            and VIP_SIZE["depth"][0] < size(rect)[1] < VIP_SIZE["depth"][1]
        ]
        faculty = [
            center(curve)
            for curve in page.curves
            if _rounded_color(curve) == GREY
            and len(curve["pts"]) == 3
            and _inside(center(curve), FACULTY_AREA)
            and size(curve)[0] > FACULTY_MIN_WIDTH
        ]
    return {
        "source": "مخطط الجلوس.pdf (organizers' CAD seating plan)",
        "note": "Chair centers as drawn on the plan. The faculty label says 300 seats; the plan draws "
        f"{len(faculty)} faculty chairs, and every drawn chair is kept.",
        "groups": [
            {"id": "vip", "label": "كبار الشخصيات", "labeledCount": 75, "heading": 0.0,
             "chairs": [list(point) for point in sorted(vip)]},
            {"id": "faculty", "label": "أعضاء هيئة التدريس", "labeledCount": 300,
             "heading": _row_heading(faculty), "chairs": [list(point) for point in sorted(faculty)]},
        ],
    }


if __name__ == "__main__":
    seats = read_official_seats(sys.argv[1])
    text = json.dumps(seats, ensure_ascii=False, indent=1)
    # One chair per line keeps the file short and easy to read.
    text = re.sub(r"\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]", r"[\1, \2]", text)
    OUTPUT.write_text(text + "\n", encoding="utf-8")
    for group in seats["groups"]:
        print(group["id"], len(group["chairs"]), "heading", group["heading"])
