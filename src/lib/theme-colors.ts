// Theme colors that code needs outside CSS (browser bar, manifest, QR codes). They match the
// tokens in src/app/theme.css. Requirement: one look on every device. Owner: integration.

/** KFUPM turquoise: dark enough for QR codes on white. */
export const brandColor = "#115f66";

/** The page color of each look, `--page` in theme.css: the browser bar. */
export const pageColors = { light: "#f9f5ec", dark: "#0b1020" } as const;

/** The installed app opens in the default look, light. */
export const pageColor = pageColors.light;
