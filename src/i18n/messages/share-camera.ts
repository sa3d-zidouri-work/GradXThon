// Screen texts for the in-app camera of station snapshots: the live preview inside the
// station's frame, the shutter, timer and camera switch, the review, and what to do when the
// camera is blocked or missing, in Arabic and English. Part of the share area ("share.<key>").
// Station snapshots feature (in-app camera). Owner: stream 4 (moments, sharing and offline).
import { defineMessages } from "../define-messages";

export const shareCameraMessages = defineMessages({
  ar: {
    cameraTitle: "الكاميرا",
    cameraFrameLabel: "معاينة الكاميرا داخل إطار محطة {station}",
    cameraAsking: "اسمح للموقع باستخدام الكاميرا لتظهر صورتك داخل الإطار.",
    cameraDenied: "الكاميرا مقفلة لهذا الموقع. اسمح بها من إعدادات المتصفح، أو صوّر بكاميرا جوالك.",
    cameraUnavailable: "لم نجد كاميرا في هذا الجهاز. اختر صورة من جهازك بدلًا منها.",
    cameraFailed: "تعذّر تشغيل الكاميرا، ربما يستخدمها تطبيق آخر.",
    cameraRetry: "حاول مجددًا",
    cameraPhoneApp: "كاميرا الجوال",
    cameraShutter: "التقط الصورة",
    cameraSwitch: "بدّل الكاميرا",
    cameraTimer: "مؤقّت 3 ثوانٍ",
    cameraUse: "استخدم الصورة",
    cameraRetake: "أعد التصوير",
    cameraClose: "أغلق الكاميرا",
    cameraTakenAlt: "صورتك داخل إطار محطة {station}",
  },
  en: {
    cameraTitle: "Camera",
    cameraFrameLabel: "Camera preview inside the {station} frame",
    cameraAsking: "Allow this site to use your camera to see yourself inside the frame.",
    cameraDenied:
      "Camera blocked for this site. Allow it in browser settings, or use your phone's camera.",
    cameraUnavailable: "We couldn't find a camera on this device. Choose a photo instead.",
    cameraFailed: "The camera didn't start; another app may be using it.",
    cameraRetry: "Try again",
    cameraPhoneApp: "Phone camera",
    cameraShutter: "Take the photo",
    cameraSwitch: "Switch camera",
    cameraTimer: "3-second timer",
    cameraUse: "Use this photo",
    cameraRetake: "Retake",
    cameraClose: "Close the camera",
    cameraTakenAlt: "Your photo inside the {station} frame",
  },
});
