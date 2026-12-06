// Where the sun is in the sky at a moment and place: elevation above the horizon and compass
// bearing, from the standard low-precision solar formulas (accurate to about a degree, plenty
// for lighting). Plain math, no 3D. Feature 44 (living clock). Owner: stream 5.

const degrees = 180 / Math.PI;
const radians = Math.PI / 180;

export interface SunPosition {
  /** Degrees above the horizon; negative after sunset. */
  elevationDeg: number;
  /** Compass bearing in degrees: 0 north, 90 east. */
  bearingDeg: number;
}

export function sunPosition(epochMs: number, latitude: number, longitude: number): SunPosition {
  const days = epochMs / 86_400_000 - 10_957.5; // days since 1 Jan 2000, 12:00 UTC
  const meanAnomaly = (357.529 + 0.98560028 * days) * radians;
  const meanLongitude = 280.459 + 0.98564736 * days;
  const eclipticLongitude =
    (meanLongitude + 1.915 * Math.sin(meanAnomaly) + 0.02 * Math.sin(2 * meanAnomaly)) * radians;
  const obliquity = (23.439 - 0.00000036 * days) * radians;

  const rightAscension = Math.atan2(
    Math.cos(obliquity) * Math.sin(eclipticLongitude),
    Math.cos(eclipticLongitude),
  );
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(eclipticLongitude));
  const siderealDeg = 280.46061837 + 360.98564736629 * days + longitude;
  const hourAngle = siderealDeg * radians - rightAscension;
  const lat = latitude * radians;

  const elevation = Math.asin(
    Math.sin(lat) * Math.sin(declination) +
      Math.cos(lat) * Math.cos(declination) * Math.cos(hourAngle),
  );
  const bearing = Math.atan2(
    -Math.sin(hourAngle),
    Math.tan(declination) * Math.cos(lat) - Math.sin(lat) * Math.cos(hourAngle),
  );
  return {
    elevationDeg: elevation * degrees,
    bearingDeg: (((bearing * degrees) % 360) + 360) % 360,
  };
}

/**
 * A unit direction toward a compass bearing and elevation, in the stadium frame, where
 * frameBearingDeg is the compass bearing of +x (from data/campus.json). Turning clockwise on
 * the compass turns from +x toward +z.
 */
export function directionInFrame(
  bearingDeg: number,
  elevationDeg: number,
  frameBearingDeg: number,
): [number, number, number] {
  const turn = (bearingDeg - frameBearingDeg) * radians;
  const up = elevationDeg * radians;
  return [Math.cos(up) * Math.cos(turn), Math.sin(up), Math.cos(up) * Math.sin(turn)];
}
