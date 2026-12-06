# Groups the chairs read from the CAD plan into regular seat blocks (the shape that
# data/seating-layout.json uses) and names each block after its seat zone ("CCM-MB").
# Serves the seating station (features 11 to 13). Owner: stream 1 (data).
from dataclasses import dataclass
from statistics import mean

from cad_plan import Chair

# Chairs in one line share z within this distance; a wider gap in x than this is an aisle.
SAME_LINE_METERS = 0.15
AISLE_GAP_METERS = 2.0
# Lines of one block are side by side (about 0.5 m apart); a wider gap is an aisle.
MAX_ROW_GAP_METERS = 0.8
SAME_START_METERS = 0.3
# The plan seats women north of the aisle at z = -17 m, undergraduates north of z = -25 m.
WOMEN_SOUTH_EDGE = -17.0
WOMEN_UNDERGRADUATE_SOUTH_EDGE = -25.0
# The plan does not split men by degree. Estimate: graduate studies take the first two lines
# of the front section (nearest the stage) of their college.
MEN_GRADUATE_LINES = 2


@dataclass
class Line:
    college_code: str
    z: float
    xs: list[float]


@dataclass
class Block:
    college_code: str
    lines: list[Line]
    group: str = ""
    degree_group: str = ""
    id: str = ""

    @property
    def north_west(self) -> tuple[float, float]:
        return (self.lines[0].z, self.lines[0].xs[0])

    @property
    def front_to_back(self) -> tuple[int, float]:
        """Nearest the stage first, then north to south."""
        return (round(self.lines[0].xs[0]), self.lines[0].z)

    def as_json(self) -> dict:
        row_gaps = [b.z - a.z for a, b in zip(self.lines, self.lines[1:])]
        seat_gaps = [b - a for line in self.lines for a, b in zip(line.xs, line.xs[1:])]
        return {
            "id": self.id,
            "collegeCode": self.college_code,
            "group": self.group,
            "degreeGroup": self.degree_group,
            "origin": [self.lines[0].xs[0], self.lines[0].z],
            "rows": len(self.lines),
            "seatsPerRow": len(self.lines[0].xs),
            "rowSpacing": round(mean(row_gaps), 3) if row_gaps else 0.5,
            "seatSpacing": round(mean(seat_gaps), 3) if seat_gaps else 1.2,
            "rotationDeg": 0,
        }


def chair_lines(chairs: list[Chair]) -> list[Line]:
    """Chairs of one college at the same z, west to east, split at aisles."""
    lines: list[Line] = []
    for college in sorted({chair.college_code for chair in chairs}):
        rows: list[list[Chair]] = []
        for chair in sorted((c for c in chairs if c.college_code == college), key=lambda c: c.z):
            if rows and chair.z - rows[-1][0].z <= SAME_LINE_METERS:
                rows[-1].append(chair)
            else:
                rows.append([chair])
        for row in rows:
            z = round(mean(chair.z for chair in row), 2)
            sections: list[list[float]] = []
            for x in sorted(chair.x for chair in row):
                if sections and x - sections[-1][-1] < AISLE_GAP_METERS:
                    sections[-1].append(x)
                else:
                    sections.append([x])
            lines.extend(Line(college, z, xs) for xs in sections)
    return lines


def _fits(block: Block, line: Line) -> bool:
    last = block.lines[-1]
    return (
        line.college_code == block.college_code
        and len(line.xs) == len(last.xs)
        and abs(line.xs[0] - last.xs[0]) <= SAME_START_METERS
        and SAME_LINE_METERS < line.z - last.z <= MAX_ROW_GAP_METERS
    )


def regular_blocks(lines: list[Line]) -> list[Block]:
    """Stacks lines of equal length and start into blocks; every block is an exact grid."""
    blocks: list[Block] = []
    for line in sorted(lines, key=lambda l: (l.college_code, l.z, l.xs[0])):
        match = next((block for block in blocks if _fits(block, line)), None)
        if match:
            match.lines.append(line)
        else:
            blocks.append(Block(line.college_code, [line]))
    return blocks


def _split_men_graduate_lines(blocks: list[Block]) -> list[Block]:
    result = [block for block in blocks]
    for college in sorted({block.college_code for block in blocks}):
        men = [b for b in result if b.college_code == college and b.group == "men"]
        front = min(men, key=lambda b: b.north_west)
        graduate = Block(college, front.lines[:MEN_GRADUATE_LINES], "men", "graduate")
        result[result.index(front)] = graduate
        if len(front.lines) > MEN_GRADUATE_LINES:
            result.append(Block(college, front.lines[MEN_GRADUATE_LINES:], "men", "bachelor"))
    return result


def name_zones(blocks: list[Block]) -> list[Block]:
    """Sets group and degree; the first block of a zone takes the zone id ("CCM-MB"), the
    next ones "CCM-MB-2", "CCM-MB-3", from the stage backward, then north to south."""
    for block in blocks:
        north = block.lines[0].z
        block.group = "women" if north < WOMEN_SOUTH_EDGE else "men"
        if block.group == "women":
            block.degree_group = (
                "bachelor" if north < WOMEN_UNDERGRADUATE_SOUTH_EDGE else "graduate"
            )
        else:
            block.degree_group = "bachelor"
    blocks = sorted(_split_men_graduate_lines(blocks), key=lambda b: b.front_to_back)
    count_by_zone: dict[str, int] = {}
    for block in blocks:
        zone = f"{block.college_code}-{'F' if block.group == 'women' else 'M'}"
        zone += "G" if block.degree_group == "graduate" else "B"
        count_by_zone[zone] = count_by_zone.get(zone, 0) + 1
        block.id = zone if count_by_zone[zone] == 1 else f"{zone}-{count_by_zone[zone]}"
    # Listed zone by zone, each zone from the stage backward (a stable sort keeps that order):
    # the order its graduates walk in.
    return sorted(blocks, key=lambda b: (b.group != "women", b.id.split("-")[:2]))
