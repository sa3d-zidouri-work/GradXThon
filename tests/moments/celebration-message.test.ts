// The words of each celebration use the station title, the first name and the batch from
// the data. Feature 8 (celebration per station). Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import { celebrationWords } from "@/components/moments/celebration-message";

describe("celebration words", () => {
  it("names the station on a small celebration", () => {
    const words = celebrationWords({ size: "small", stationTitle: "استلام الزي", batch: 57 });
    expect(words.headline).toBe("أحسنت!");
    expect(words.detail).toContain("استلام الزي");
  });

  it("calls the graduate by first name", () => {
    const words = celebrationWords({
      size: "big",
      stationTitle: "الطريق إلى البوابة",
      batch: 57,
      name: "رهف الخالدي",
    });
    expect(words.headline).toBe("اليوم يومك يا رهف!");
  });

  it("congratulates the whole batch at the finale", () => {
    const words = celebrationWords({ size: "finale", stationTitle: "المسيرة", batch: 57 });
    expect(words.headline).toBe("مبروك التخرج!");
    expect(words.detail).toContain("57");
  });
});
