# Reads the organizers' CAD seating plan (Class 56, "مخطط الجلوس.pdf") and finds every chair and
# the 12 screens, in meters in the stadium frame (src/contracts/scene.ts).
# Serves the seating station (features 11 to 13) and the procession. Owner: stream 1 (data).
from dataclasses import dataclass

import pdfplumber

# The plan is drawn to scale in PDF points. Both stage dimensions (17.57 m and 36.31 m, read
# between their extension lines) and the 3 m side of the "2*3" screens give 9.74 points per meter.
POINTS_PER_METER = 9.74

# Each college's chairs are stroked in the color of its label on the plan.
COLLEGE_BY_COLOR = {
    (0.584, 0.0, 0.0): "CPG",  # "Petroleum & Geosciences"
    (0.804, 0.412, 0.157): "CCH",  # "Chemicals & Materials"
    (0.447, 0.224, 0.0): "CDB",  # "Design & Built Environment"
    (0.153, 0.463, 0.733): "KBS",  # "KFUPM Business School"
    (0.502, 0.502, 0.502): "CCM",  # "Computing & Mathematics"
    (1.0, 0.0, 0.0): "CEP",  # "Engineering & Physics"
}

# A chair symbol is a 0.42 m x 0.51 m outline; its back faces away from the stage.
CHAIR_WIDTH_POINTS = (3.5, 4.5)
CHAIR_DEPTH_POINTS = (4.5, 5.2)
# Each screen is a square frame of 3 m on the plan.
SCREEN_POINTS = 29.2

# The stadium's outline rings (stands and walls) are drawn as tall black curves.
RING_MIN_HEIGHT_POINTS = 1000


@dataclass(frozen=True)
class Chair:
    college_code: str
    x: float
    z: float


@dataclass(frozen=True)
class Plan:
    chairs: list[Chair]
    screen_centers: list[tuple[float, float]]
    # Where the field center (frame origin) sits on the page, and the scale; for the proof.
    origin_points: tuple[float, float]
    points_per_meter: float


def _rounded_color(shape: dict) -> tuple[float, ...] | None:
    color = shape.get("stroking_color")
    if not isinstance(color, tuple) or len(color) != 3:
        return None
    return tuple(round(float(channel), 3) for channel in color)


def _field_center(page) -> tuple[float, float]:
    """The field center is the center of the stadium's concentric outline rings."""
    rings = [
        curve
        for curve in page.curves
        if _rounded_color(curve) == (0.0, 0.0, 0.0)
        and curve["bottom"] - curve["top"] > RING_MIN_HEIGHT_POINTS
    ]
    left = min(ring["x0"] for ring in rings)
    right = max(ring["x1"] for ring in rings)
    top = min(ring["top"] for ring in rings)
    bottom = max(ring["bottom"] for ring in rings)
    return ((left + right) / 2, (top + bottom) / 2)


def _is_chair(curve: dict) -> bool:
    width = curve["x1"] - curve["x0"]
    depth = curve["bottom"] - curve["top"]
    return (
        CHAIR_WIDTH_POINTS[0] < width < CHAIR_WIDTH_POINTS[1]
        and CHAIR_DEPTH_POINTS[0] < depth < CHAIR_DEPTH_POINTS[1]
        and len(curve["pts"]) == 3
        and _rounded_color(curve) in COLLEGE_BY_COLOR
    )


def _is_screen(rect: dict) -> bool:
    width = rect["x1"] - rect["x0"]
    height = rect["bottom"] - rect["top"]
    return abs(width - SCREEN_POINTS) < 0.3 and abs(height - SCREEN_POINTS) < 0.3


def read_plan(pdf_path: str) -> Plan:
    """Every chair and screen on the plan. Page x grows east (away from the stage) and page y
    grows south, the same directions as the frame's +x and +z."""
    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[0]
        origin_x, origin_y = _field_center(page)

        def to_frame(page_x: float, page_y: float) -> tuple[float, float]:
            return (
                round((page_x - origin_x) / POINTS_PER_METER, 2),
                round((page_y - origin_y) / POINTS_PER_METER, 2),
            )

        chairs = []
        for curve in page.curves:
            if _is_chair(curve):
                x, z = to_frame((curve["x0"] + curve["x1"]) / 2, (curve["top"] + curve["bottom"]) / 2)
                chairs.append(Chair(COLLEGE_BY_COLOR[_rounded_color(curve)], x, z))
        screens = [
            to_frame((rect["x0"] + rect["x1"]) / 2, (rect["top"] + rect["bottom"]) / 2)
            for rect in page.rects
            if _is_screen(rect)
        ]
    return Plan(chairs, sorted(screens, key=lambda s: (s[1], s[0])), (origin_x, origin_y), POINTS_PER_METER)
