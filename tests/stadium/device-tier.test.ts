// Device tiers: weak or GPU-less devices start light, phones without WebGL get the 2D map,
// strong devices get the full 3D. Feature 28. Owner: stream 5.
import { describe, expect, it } from "vitest";
import { tierFromSignals } from "@/three/world/device-tier";

const strongLaptop = {
  hasWebGL: true,
  softwareRenderer: false,
  memoryGb: 16,
  cores: 10,
  touchFirst: false,
  saveData: false,
};

describe("the starting tier", () => {
  it("is full on a strong laptop and on a strong phone", () => {
    expect(tierFromSignals(strongLaptop)).toBe("full");
    expect(tierFromSignals({ ...strongLaptop, touchFirst: true, memoryGb: 8, cores: 8 })).toBe(
      "full",
    );
  });

  it("is lite on a mid phone, without a real GPU, or with data saver on", () => {
    expect(tierFromSignals({ ...strongLaptop, touchFirst: true, memoryGb: 4, cores: 8 })).toBe(
      "lite",
    );
    expect(tierFromSignals({ ...strongLaptop, softwareRenderer: true })).toBe("lite");
    expect(tierFromSignals({ ...strongLaptop, saveData: true })).toBe("lite");
    expect(tierFromSignals({ ...strongLaptop, memoryGb: 2 })).toBe("lite");
  });

  it("is flat (the 2D map) without WebGL", () => {
    expect(tierFromSignals({ ...strongLaptop, hasWebGL: false })).toBe("flat");
  });
});
