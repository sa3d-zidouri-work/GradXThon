// Tells a weak phone graphics chip from its WebGL renderer name, so a phone that reports
// plenty of memory and cores but has an entry or mid-range GPU (Adreno 610 to 630, Mali-G52,
// G57 or G68, PowerVR) starts on the lite tier instead of stuttering on the full one.
// Plain TypeScript, tested. Feature 28 (device tiers). Owner: stream 5 (3D stadium and world).

/** Qualcomm Adreno models below 640, and the 700 to 719 entry models, are weak. */
function isWeakAdreno(model: number): boolean {
  return model < 640 || (model >= 700 && model < 720);
}

/** Arm Mali: every Mali-4xx and Mali-T, the G31 to G76 line, and the G310 and G510. */
function isWeakMali(renderer: string): boolean {
  if (/Mali-(4\d\d|T\d+)/i.test(renderer)) return true;
  const model = renderer.match(/Mali-G(\d+)/i)?.[1];
  if (!model) return false;
  const number = Number(model);
  return model.length === 2 ? number <= 76 : Number(model[0]) <= 5;
}

export function isWeakMobileGpu(renderer: string): boolean {
  const adreno = renderer.match(/Adreno\D*(\d{3})/i)?.[1];
  if (adreno) return isWeakAdreno(Number(adreno));
  if (/Mali/i.test(renderer)) return isWeakMali(renderer);
  return /PowerVR|Rogue|Vivante|VideoCore/i.test(renderer);
}
