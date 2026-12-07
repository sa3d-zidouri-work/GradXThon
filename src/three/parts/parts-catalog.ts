// The list of detailed landmark parts the showroom (/parts) can show on their own: the Arabic
// name, a one-line note, and the camera shot that frames each part.
// Detailed 3D landmark parts (features 11, 16, 17, 24). Owner: landmark parts (src/three/parts).
import type { CameraShot } from "@/contracts/scene";

export type PartId = "stage" | "mast" | "gate" | "bus" | "tower";

export interface CatalogPart {
  id: PartId;
  name: string;
  note: string;
  shot: CameraShot;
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
    id: "tower",
    name: "برج المياه",
    note: "معلم الجامعة خلف المنصة (موقعه تقديري)",
    shot: { id: "part-tower", position: [60, 40, 70], target: [0, 36, 0], fov: 45 },
  },
];
