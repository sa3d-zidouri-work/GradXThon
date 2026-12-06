# Ties the organizers' bus plan image to the stadium frame (src/contracts/scene.ts), so points
# traced on the map become meters around the field center, and back again for the proof.
# Serves the campus, parking and bus features (16, 18, 20 to 24). Owner: stream 1 (data).
import math

import pdfplumber
from PIL import Image

# The bus plan PDF is rendered at this resolution and turned upright (north up).
PIXELS_PER_INCH = 200

# Measured on that image. The stadium's center is the centroid of its grey shape. The scale
# makes the stadium 242 m long (the CAD plan's outer ring) and the 400 m running track by
# Building 39 about 177 m long; both give 1.24 m per pixel.
STADIUM_CENTER_PIXEL = (1379.2, 1660.2)
METERS_PER_PIXEL = 1.24
# Compass bearing of the frame's +x axis (along the stadium, away from the stage). The
# stadium's long axis on the bus plan points 58.5 degrees and the organizers' gate map gives
# about 64; we use 60 (estimate).
FRAME_BEARING_DEG = 60.0


def render_bus_plan(pdf_path: str) -> Image.Image:
    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[0].to_image(resolution=PIXELS_PER_INCH).original.convert("RGB")
    return page.rotate(90, expand=True)


def to_frame(pixel: list[float]) -> list[float]:
    """Map pixel [column, row] to frame [x, z] in meters (x along the stadium, z to its south)."""
    east = (pixel[0] - STADIUM_CENTER_PIXEL[0]) * METERS_PER_PIXEL
    north = (STADIUM_CENTER_PIXEL[1] - pixel[1]) * METERS_PER_PIXEL
    bearing = math.radians(FRAME_BEARING_DEG)
    x = east * math.sin(bearing) + north * math.cos(bearing)
    z = east * math.cos(bearing) - north * math.sin(bearing)
    return [round(x, 1), round(z, 1)]


def to_pixel(point: list[float]) -> tuple[float, float]:
    """Frame [x, z] in meters back to a map pixel, for drawing the proof."""
    x, z = point
    bearing = math.radians(FRAME_BEARING_DEG)
    east = x * math.sin(bearing) + z * math.cos(bearing)
    north = x * math.cos(bearing) - z * math.sin(bearing)
    return (
        STADIUM_CENTER_PIXEL[0] + east / METERS_PER_PIXEL,
        STADIUM_CENTER_PIXEL[1] - north / METERS_PER_PIXEL,
    )
