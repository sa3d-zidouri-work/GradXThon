// Device tiers: weak or GPU-less devices start light, phones without WebGL get the 2D map,
// strong devices get the full 3D, and a weak phone graphics chip starts light even with plenty
// of memory. Feature 28. Owner: stream 5.
import { describe, expect, it } from "vitest";
import { tierFromSignals } from "@/three/world/device-tier";
import { isWeakMobileGpu } from "@/three/world/gpu-class";

const strongLaptop = {
  hasWebGL: true,
  softwareRenderer: false,
  weakGpu: false,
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

  it("is lite on an 8 GB phone with a weak graphics chip", () => {
    const midPhone = { ...strongLaptop, touchFirst: true, memoryGb: 8, cores: 8, weakGpu: true };
    expect(tierFromSignals(midPhone)).toBe("lite");
  });

  it("is flat (the 2D map) without WebGL", () => {
    expect(tierFromSignals({ ...strongLaptop, hasWebGL: false })).toBe("flat");
  });
});

describe("weak phone graphics chips", () => {
  it.each([
    "Adreno (TM) 610",
    "Adreno (TM) 619",
    "ANGLE (Qualcomm, Adreno (TM) 618, OpenGL ES 3.2)",
    "Adreno (TM) 710",
    "Mali-G52 MC2",
    "Mali-G57 MC2",
    "ANGLE (ARM, Mali-G68 MC4, OpenGL ES 3.2)",
    "Mali-G76 MP4",
    "Mali-G310",
    "Mali-T830",
    "PowerVR Rogue GE8320",
  ])("counts %s as weak", (renderer) => {
    expect(isWeakMobileGpu(renderer)).toBe(true);
  });

  it.each([
    "Adreno (TM) 650",
    "Adreno (TM) 730",
    "Adreno (TM) 750",
    "Mali-G78 MP14",
    "Mali-G610 MC6",
    "Mali-G715-Immortalis MC11",
    "Samsung Xclipse 920",
    "Apple GPU",
    "ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)",
    "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)",
  ])("counts %s as strong enough", (renderer) => {
    expect(isWeakMobileGpu(renderer)).toBe(false);
  });
});
