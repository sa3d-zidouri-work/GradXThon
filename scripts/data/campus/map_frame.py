# Ties the organizers' approved parking and bus map (Class 57, a north-up satellite image) to
# the stadium frame (src/contracts/scene.ts), so points traced on the map become meters around
# the field center, and back again for the proof.
# Serves the campus, parking and bus features (16, 18, 20 to 24). Owner: stream 1 (data).
import math

from PIL import Image

# Measured on the image. The stadium's center is the center of its football pitch. The scale
# makes the pitch about 105 m long and the stadium's outer wall about 242 m (the CAD plan's
# outer ring); both give about 0.83 m per pixel.
STADIUM_CENTER_PIXEL = (1557.0, 1213.0)
METERS_PER_PIXEL = 0.83
# Compass bearing of the frame's +x axis (along the stadium, away from the stage). The pitch on
# the satellite image points 58.7 degrees; the frame keeps 60 so the stadium, the compass and
# the seat views stay as they are (estimate).
FRAME_BEARING_DEG = 60.0


def open_map(image_path: str) -> Image.Image:
    return Image.open(image_path).convert("RGB")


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
