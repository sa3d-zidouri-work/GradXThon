// The in-app camera of station snapshots on phone, tablet and desktop: the live camera shows
// inside the station's frame, the shot is kept or retaken, closing turns the camera off, and a
// blocked camera explains itself and lets the graduate choose a photo instead. A painted canvas
// stands in for the device's camera. Station snapshots feature, in-app camera (stream 4).
import { expect, type Page, test } from "@playwright/test";

/** A stand-in camera: a moving painted canvas, kept on window so tests can check it stops. */
function fakeCamera() {
  navigator.mediaDevices.getUserMedia = async () => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 720, height: 1280 });
    const context = canvas.getContext("2d");
    let frame = 0;
    setInterval(() => {
      frame += 1;
      if (!context) return;
      context.fillStyle = frame % 2 ? "#d9b38c" : "#c8a27b";
      context.fillRect(0, 0, 720, 1280);
    }, 100);
    const stream = canvas.captureStream(10);
    (window as unknown as { fakeStream: MediaStream }).fakeStream = stream;
    return stream;
  };
}

function blockedCamera() {
  navigator.mediaDevices.getUserMedia = () =>
    Promise.reject(new DOMException("Permission denied", "NotAllowedError"));
}

async function startJourney(page: Page) {
  await page.goto("/");
  await page.getByRole("radio", { name: "خريجة" }).check();
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();
  await expect(page.locator('h2[id^="station-"]').filter({ visible: true })).toBeVisible();
}

test("a graduate takes a photo inside the station's frame and keeps it", async ({ page }) => {
  await page.addInitScript(fakeCamera);
  await startJourney(page);
  const snapshot = page.locator("#station-snapshot");
  await snapshot.getByRole("button", { name: "التقط صورة" }).click();

  const camera = page.getByRole("dialog", { name: "الكاميرا" });
  const shutter = camera.getByRole("button", { name: "التقط الصورة" });
  await expect(shutter).toBeEnabled();
  await shutter.click();
  await expect(camera.getByRole("img", { name: /^صورتك داخل إطار محطة / })).toBeVisible();

  await camera.getByRole("button", { name: "أعد التصوير" }).click();
  await shutter.click();
  await camera.getByRole("button", { name: "استخدم الصورة" }).click();
  await expect(camera).toBeHidden();
  await expect(snapshot.getByRole("img", { name: /^لقطة .* في محطة / })).toBeVisible();
  await expect(snapshot.getByRole("button", { name: "شارك اللقطة" })).toBeVisible();
});

test("closing the camera turns it off", async ({ page }) => {
  await page.addInitScript(fakeCamera);
  await startJourney(page);
  await page.locator("#station-snapshot").getByRole("button", { name: "التقط صورة" }).click();
  const camera = page.getByRole("dialog", { name: "الكاميرا" });
  await expect(camera.getByRole("button", { name: "التقط الصورة" })).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(camera).toBeHidden();
  const trackState = await page.evaluate(
    () => (window as unknown as { fakeStream: MediaStream }).fakeStream.getTracks()[0].readyState,
  );
  expect(trackState).toBe("ended");
});

test("a blocked camera explains itself and offers a photo instead", async ({ page }) => {
  await page.addInitScript(blockedCamera);
  await startJourney(page);
  const snapshot = page.locator("#station-snapshot");
  await snapshot.getByRole("button", { name: "التقط صورة" }).click();

  const camera = page.getByRole("dialog", { name: "الكاميرا" });
  await expect(camera.getByRole("alert")).toContainText("الكاميرا مقفلة لهذا الموقع");
  await expect(camera.getByRole("button", { name: "التقط الصورة" })).toBeDisabled();

  const chooser = page.waitForEvent("filechooser");
  await camera.getByRole("button", { name: "اختر صورة" }).click();
  await (await chooser).setFiles("public/photos/sample/caps-toss.jpg");
  await expect(camera).toBeHidden();
  await expect(snapshot.getByRole("img", { name: /^لقطة .* في محطة / })).toBeVisible();
});
