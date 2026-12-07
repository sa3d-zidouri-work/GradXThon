// Lays translated wording over a data file without touching its facts. The overlay mirrors the
// file's shape but holds only texts: list items are matched by id, code or stationId (or by
// position when they have none), and only a text that is already text in the source is
// replaced. Numbers, flags and anything the overlay leaves out keep the source value.
// Requirement: the whole site in Arabic and English. Owner: integration.

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const matchKeys = ["id", "code", "stationId"];

function isRecord(value: unknown): value is Record<string, Json> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function matchKeyOf(item: unknown): string | undefined {
  if (!isRecord(item)) return undefined;
  return matchKeys.find((key) => typeof item[key] === "string" || typeof item[key] === "number");
}

function overlayList(source: Json[], overlay: unknown[]): Json[] {
  return source.map((item, index) => {
    const key = matchKeyOf(item);
    const match = key
      ? overlay.find((candidate) => isRecord(candidate) && candidate[key] === (item as never)[key])
      : overlay[index];
    return match === undefined ? item : overlayText(item, match);
  });
}

export function overlayText<Value>(source: Value, overlay: unknown): Value {
  if (overlay === undefined || overlay === null) return source;
  if (typeof source === "string") {
    return (typeof overlay === "string" && overlay.trim() !== "" ? overlay : source) as Value;
  }
  if (Array.isArray(source)) {
    return (Array.isArray(overlay) ? overlayList(source, overlay) : source) as Value;
  }
  if (isRecord(source) && isRecord(overlay)) {
    // Keys that are themselves Arabic labels are renamed through the overlay's "$keys" map;
    // their order, and the value each one holds, stay the same.
    const keyNames = isRecord(overlay.$keys) ? overlay.$keys : {};
    const merged: Record<string, Json> = {};
    for (const key of Object.keys(source)) {
      const newName = keyNames[key];
      const name = typeof newName === "string" && newName.trim() !== "" ? newName : key;
      merged[name] = overlayText(source[key], overlay[key]);
    }
    return merged as Value;
  }
  return source;
}
