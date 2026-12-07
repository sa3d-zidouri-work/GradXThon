// Arabic wording for seats and seat views: who sits in a block, and what a seat view shows.
// Features 12 and 13. Owner: stream 5 (3D stadium and world).
import type { College } from "@/contracts/domain";
import type { SeatBlock } from "@/three/stadium/seat-layout";
import type { SeatViewPlace } from "@/three/stadium/stadium-view-store";

const groupNames = { men: "الخريجون", women: "الخريجات" } as const;
const degreeNames = { bachelor: "بكالوريوس", graduate: "دراسات عليا" } as const;

/** "كلية الحوسبة والرياضيات · الخريجون · بكالوريوس" */
export function blockLabel(block: SeatBlock, colleges: College[]): string {
  const college = colleges.find((candidate) => candidate.code === block.collegeCode);
  return [
    college?.name ?? block.collegeCode,
    groupNames[block.group],
    degreeNames[block.degreeGroup],
  ].join(" · ");
}

/** The caption over a seat view, or the tap hint on the overview. */
export function placeCaption(
  place: SeatViewPlace | null,
  blocks: SeatBlock[],
  colleges: College[],
): string {
  if (!place) return "اضغط على أي مقعد أو أي مكان في المدرجات لترى المنصة من هناك";
  if (place.kind === "family") return "هكذا ترى عائلتك مقعدك من المدرجات";
  if (place.kind === "stand") return "المنظر من المدرجات، حيث يجلس الضيوف";
  const block = blocks.find((candidate) => candidate.id === place.blockId);
  const where = `الصف ${place.row}، المقعد ${place.number}`;
  const owner = place.isYours ? "مقعدك" : block ? blockLabel(block, colleges) : place.blockId;
  return `${owner} · ${where}`;
}
