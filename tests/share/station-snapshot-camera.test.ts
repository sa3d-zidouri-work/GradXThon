// Tests for the in-app camera's rules: what it asks the browser for, when a browser can open
// it, and how a failed start is explained. Station snapshots feature (in-app camera).
// Owner: stream 4 (moments, sharing and offline).
import { describe, expect, it } from "vitest";
import {
  cameraProblem,
  cameraRequest,
  canUseCamera,
  countCameras,
  otherFacing,
} from "@/station-photos/camera-rules";

const withCamera = { mediaDevices: { getUserMedia: () => undefined } };

describe("cameraRequest", () => {
  it("asks for the chosen camera as a wish, never for sound", () => {
    const request = cameraRequest("user");
    expect(request.audio).toBe(false);
    expect(request.video).toMatchObject({ facingMode: { ideal: "user" } });
    expect(cameraRequest("environment").video).toMatchObject({
      facingMode: { ideal: "environment" },
    });
  });

  it("switches between the front and back cameras", () => {
    expect(otherFacing("user")).toBe("environment");
    expect(otherFacing("environment")).toBe("user");
  });
});

describe("canUseCamera", () => {
  it("opens the camera only on a secure page that offers getUserMedia", () => {
    expect(canUseCamera({ isSecureContext: true, navigator: withCamera })).toBe(true);
    expect(canUseCamera({ isSecureContext: false, navigator: withCamera })).toBe(false);
    expect(canUseCamera({ isSecureContext: true, navigator: { mediaDevices: {} } })).toBe(false);
    expect(canUseCamera({ isSecureContext: true, navigator: {} })).toBe(false);
    expect(canUseCamera({})).toBe(false);
  });
});

describe("cameraProblem", () => {
  it("explains a refusal as denied", () => {
    expect(cameraProblem(new DOMException("no", "NotAllowedError"))).toBe("denied");
    expect(cameraProblem({ name: "SecurityError" })).toBe("denied");
  });

  it("explains a missing camera as unavailable", () => {
    expect(cameraProblem(new DOMException("none", "NotFoundError"))).toBe("unavailable");
    expect(cameraProblem({ name: "OverconstrainedError" })).toBe("unavailable");
  });

  it("explains anything else, like a camera in use, as failed", () => {
    expect(cameraProblem(new DOMException("busy", "NotReadableError"))).toBe("failed");
    expect(cameraProblem(new Error("odd"))).toBe("failed");
    expect(cameraProblem("text")).toBe("failed");
    expect(cameraProblem(null)).toBe("failed");
  });
});

describe("countCameras", () => {
  it("counts only cameras, not microphones or speakers", () => {
    const devices = [
      { kind: "videoinput" },
      { kind: "audioinput" },
      { kind: "videoinput" },
      { kind: "audiooutput" },
    ] as const;
    expect(countCameras(devices)).toBe(2);
    expect(countCameras([])).toBe(0);
  });
});
