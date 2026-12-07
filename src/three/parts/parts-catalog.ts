// The list of detailed landmark parts the showroom (/parts) can show: the Arabic name, a
// one-line note, the camera shot that frames each part, and whether it is shown in place in
// the night stadium (the VIP and faculty seats only make sense there).
// Detailed 3D landmark parts (features 11, 17, 24). Owner: landmark parts (src/three/parts).
import type { CameraShot } from "@/contracts/scene";

export type PartId = "stage" | "mast" | "gate" | "bus" | "seats" | "stadium";

export interface CatalogPart {
  id: PartId;
  name: string;
  note: string;
  shot: CameraShot;
  inStadium?: boolean;
}

export const partsCatalog: CatalogPart[] = [
  {
    id: "stage",
    name: "منصة الحفل",
    note: "شاشات LED وأبراج مضيئة وجسر إضاءة، على مقاس المخطط",
    shot: { id: "part-stage", position: [34, 13, 30], target: [-2, 5.5, 0], fov: 45 },
  },
  {
    id: "mast",
    name: "برج الإنارة",
    note: "هيكل فولاذي شبكي ومنصة صيانة و٢٤ كشافًا",
    shot: { id: "part-mast", position: [38, 26, 44], target: [0, 17, 0], fov: 50 },
  },
  {
    id: "gate",
    name: "بوابة الاستاد",
    note: "أعمدة وبوابات حديدية ومداخل دوّارة ولافتة الرقم",
    shot: { id: "part-gate", position: [-14, 8, -18], target: [0, 4, 1], fov: 45 },
  },
  {
    id: "bus",
    name: "حافلة النقل",
    note: "تأخذ لون خطها، بأبواب ونوافذ وإضاءة ليلية",
    shot: { id: "part-bus", position: [10, 5, 12], target: [0, 1.6, 0], fov: 45 },
  },
  {
    id: "seats",
    name: "مقاعد كبار الشخصيات وهيئة التدريس",
    note: "٧٥ مقعدًا لكبار الشخصيات ومقاعد هيئة التدريس، في أماكنها من مخطط الجلوس",
    shot: { id: "part-seats", position: [-16, 9, 30], target: [-42, 1, 4], fov: 50 },
    inStadium: true,
  },
  {
    id: "stadium",
    name: "الاستاد ليلة الحفل",
    note: "كل القطع مركبة في أماكنها من المخطط",
    shot: { id: "part-stadium", position: [45, 52, -88], target: [-18, 0, 4], fov: 50 },
    inStadium: true,
  },
];
