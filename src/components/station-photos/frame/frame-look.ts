// The look of a framed snapshot, taken from the page as it is now: the light or dark design
// tokens (src/app/theme.css), the matching KFUPM lockup (turquoise on light, white on dark),
// the brand's slanted-line pattern and the two brand fonts, all loaded before drawing.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).

export interface FramePalette {
  page: string;
  card: string;
  ink: string;
  inkQuiet: string;
  brand: string;
  brandDeep: string;
  onBrand: string;
  gold: string;
  goldInk: string;
  onGold: string;
  green: string;
  line: string;
}

export interface FrameLook {
  palette: FramePalette;
  isDark: boolean;
  lockup: HTMLImageElement | null;
  pattern: HTMLImageElement | null;
}

export const displayFont = '"KFUPM Display", "IBM Plex Sans Arabic", sans-serif';
export const bodyFont = '"IBM Plex Sans Arabic", sans-serif';

function readPalette(): FramePalette {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(`--${name}`).trim();
  return {
    page: token("page"),
    card: token("card"),
    ink: token("ink"),
    inkQuiet: token("ink-quiet"),
    brand: token("brand"),
    brandDeep: token("brand-deep"),
    onBrand: token("on-brand"),
    gold: token("gold"),
    goldInk: token("gold-ink"),
    onGold: token("on-gold"),
    green: token("green"),
    line: token("line"),
  };
}

/** Loads a picture for the canvas; null if it cannot load, so the frame still draws. */
export function loadPicture(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const picture = new Image();
    picture.onload = () => resolve(picture);
    picture.onerror = () => resolve(null);
    picture.src = url;
  });
}

async function loadFonts() {
  await Promise.all(
    [`700 80px ${displayFont}`, `700 40px ${bodyFont}`, `400 32px ${bodyFont}`].map((font) =>
      document.fonts.load(font).catch(() => []),
    ),
  );
}

export async function readFrameLook(): Promise<FrameLook> {
  const isDark = document.documentElement.dataset.theme === "dark";
  const lockupName = isDark ? "kfupm-lockup-negative" : "kfupm-lockup-positive";
  const [lockup, pattern] = await Promise.all([
    loadPicture(`/media/brand/${lockupName}.svg`),
    loadPicture("/media/brand/fast-matrix.svg"),
    loadFonts(),
  ]);
  return { palette: readPalette(), isDark, lockup, pattern };
}
