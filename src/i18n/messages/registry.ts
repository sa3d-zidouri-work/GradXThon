// Screen texts for the slot registry: the heading of each station's map or 3D step, in Arabic
// and English, read as "registry.<key>" (src/registry/station-extras.tsx names them by key).
// Requirement: the whole site in Arabic and English. Owner: integration; filled by stream 3's
// language batch.
import { defineMessages } from "../define-messages";

export const registryMessages = defineMessages({
  ar: {
    inviteGuests: "ادعُ ضيوفك",
    parkingOnMap: "موقفك على الخريطة",
    busAndLine: "حافلتك وخطها",
    wayToGate: "طريقك إلى البوابة",
    seeSeat: "شاهد مقعدك",
    liveProcession: "عِش لحظة المسيرة",
    exitPlan: "خطة خروجك",
  },
  en: {
    inviteGuests: "Invite your guests",
    parkingOnMap: "Your parking on the map",
    busAndLine: "Your bus and its route",
    wayToGate: "Your way to the gate",
    seeSeat: "See your seat",
    liveProcession: "Live the procession",
    exitPlan: "Your way out",
  },
});
