// The chapters of "ليلة الحفل", built from the data for this graduate: the stadium, their
// college's zone, their seat, their way from the gate, the procession and their moment on
// stage. Each chapter says what to know in a few words and where the camera stands.
// Requirement: the organizers' seating station (find the college, see the way, live the
// procession). Features 9 to 15. Owner: stream 3 (app shell and cards).
import type { GroundPoint } from "@/contracts/data-files";
import type { Graduate, JourneyData, Profile } from "@/contracts/domain";
import type { CameraShot } from "@/contracts/scene";
import { formatInZone } from "@/lib/time-zone";
import { fieldCorners, nearestGate } from "./ceremony-places";
import { directionFrom, frameShot } from "@/three/ceremony/frame-shot";
import { pathLength, ringFromRoute, routeToSeat } from "@/three/ceremony/seat-route";
import { yourWalker } from "@/three/procession/procession-actions";
import { getProcessionPlan } from "@/three/procession/procession-plan";
import { gateIdFor } from "@/three/stadium/gate-lookup";
import { blockCorners, seatForProfile, zoneOf, type SeatSpot } from "@/three/stadium/seat-layout";

export type ChapterId = "stadium" | "zone" | "seat" | "route" | "march" | "moment";

export interface CeremonyChapter {
  id: ChapterId;
  /** One word for the chapter rail. */
  label: string;
  title: string;
  body: string;
  facts: { label: string; value: string }[];
  shot: CameraShot;
  /** The camera drifts slowly around while nobody touches it. */
  orbit: boolean;
}

export interface CeremonyNight {
  chapters: CeremonyChapter[];
  seat: SeatSpot | null;
  /** Gate, ring and aisle to the chair, when the seat is known. */
  route: GroundPoint[];
  gateId: number | undefined;
  /** The ground outline of each block in the graduate's zone, for the gold glow. */
  zone: GroundPoint[][];
}

const walkingMetersPerMinute = 70;

export function ceremonyNight(
  data: JourneyData,
  profile: Profile,
  graduate: Graduate | null,
): CeremonyNight {
  const { seating, procession, meta } = data;
  const time = (at: number) => formatInZone(at, meta.timeZone, { timeStyle: "short" });
  const stage: GroundPoint = [seating.stage.center[0], seating.stage.center[1]];
  const seat = seatForProfile(seating.blocks, profile, graduate);
  const chairs = seating.blocks.reduce((sum, block) => sum + block.rows * block.seatsPerRow, 0);
  const field = fieldCorners(data);

  const chapters: CeremonyChapter[] = [
    {
      id: "stadium",
      label: "الاستاد",
      title: "الاستاد الرياضي، ليلة الحفل",
      body: `منصة بعرض ${seating.stage.width} م في الطرف الغربي، والكراسي على أرض الملعب. هذه ليلتك، ولنمشِ فيها خطوة خطوة.`,
      facts: [
        { label: "كرسي للخريجين", value: chairs.toLocaleString("en") },
        { label: "بوابات", value: String(seating.gates.length) },
        { label: "يبدأ الحفل", value: time(meta.ceremonyStartsAt) },
      ],
      shot: frameShot("seat:night-stadium", [...field, stage], {
        from: [1, 0.62],
        elevation: 26,
        padding: 0.08,
      }),
      orbit: true,
    },
  ];

  let route: GroundPoint[] = [];
  let gateId: number | undefined;
  let zoneOutlines: GroundPoint[][] = [];
  if (seat) {
    const at: GroundPoint = [seat.x, seat.z];
    const zone = zoneOf(seat.blockId);
    const zoneBlocks = seating.blocks.filter((block) => zoneOf(block.id) === zone);
    zoneOutlines = zoneBlocks.map((block) => blockCorners(block, 0.9));
    const zoneCorners = zoneOutlines.flat();
    const zoneSeats = zoneBlocks.reduce((sum, block) => sum + block.rows * block.seatsPerRow, 0);
    const behind = directionFrom(stage, at);
    const college = data.colleges.find((candidate) => candidate.code === seat.collegeCode);
    gateId = gateIdFor(meta.gates, graduate?.stadiumGate) ?? nearestGate(data, at);
    const gate = seating.gates.find((candidate) => candidate.id === gateId) ?? seating.gates[0];
    route = routeToSeat(ringFromRoute(procession.route), gate.position, at);
    const meters = Math.round(pathLength(route) / 10) * 10;
    const gateName = meta.gates.find((candidate) => candidate.id === gate.id)?.name ?? "البوابة";

    chapters.push(
      {
        id: "zone",
        label: "منطقتك",
        title: college?.name ?? "منطقة كليتك",
        body: "مقاعد كليتك تتوهّج بالذهبي على أرض الملعب، والمنصة أمامكم مباشرة.",
        facts: [
          { label: "المنطقة", value: zone },
          { label: "مقعدًا", value: String(zoneSeats) },
          { label: "م من المنصة", value: String(Math.round(Math.hypot(...behind))) },
        ],
        shot: frameShot("seat:night-zone", [...zoneCorners, stage], {
          from: [behind[0] + 20, behind[1] + 45],
          elevation: 40,
          padding: 0.05,
        }),
        orbit: false,
      },
      {
        id: "seat",
        label: "مقعدك",
        title: `الصف ${seat.row} · المقعد ${seat.number}`,
        body: graduate
          ? "هذا مقعدك بالضبط. اجلس فيه لترى المنصة والشاشات كما ستراها تلك الليلة."
          : "مقعد تقريبي في منطقة كليتك. ادخل برقمك الجامعي لترى مقعدك بالضبط.",
        facts: [
          { label: "المنطقة", value: seat.blockId },
          { label: "الصف", value: String(seat.row) },
          { label: "المقعد", value: String(seat.number) },
        ],
        shot: frameShot("seat:night-seat", [at], {
          from: [behind[0], behind[1] + 12],
          elevation: 26,
          minRadius: 5,
        }),
        orbit: false,
      },
      {
        id: "route",
        label: "طريقك",
        title: `من ${gateName} إلى مقعدك`,
        body: "اتبع الخط الذهبي: تدخل من بوابتك، تمشي على ممر الخريجين حول الكراسي، ثم تدخل ممر صفك.",
        facts: [
          { label: "البوابة", value: String(gate.id) },
          { label: "م مشيًا", value: `~${meters}` },
          { label: "دقائق", value: `~${Math.max(1, Math.ceil(meters / walkingMetersPerMinute))}` },
        ],
        shot: frameShot("seat:night-route", route, { from: [0.3, 1], elevation: 62, padding: 0.1 }),
        orbit: false,
      },
    );
  }

  const plan = getProcessionPlan(data, profile, graduate);
  const walker = yourWalker(plan);
  const crossing = plan.crossingAt(plan.yourPlace?.position ?? 0);
  chapters.push(
    {
      id: "march",
      label: "المسيرة",
      title: "مسيرة الخريجين",
      body: "الدفعة كلها تقوم بالترتيب الرسمي، تدور حول الملعب وتعبر المنصة ثم تعود. أنت المتوهّج بالذهبي.",
      facts: walker
        ? [
            { label: "تقوم من مقعدك", value: time(plan.timeline.leavesSeatAt(walker)) },
            { label: "تعبر المنصة", value: time(crossing) },
            { label: "تعود لمقعدك", value: time(plan.timeline.backInSeatAt(walker)) },
          ]
        : [{ label: "تعبر المنصة", value: time(crossing) }],
      shot: frameShot("seat:night-march", procession.route, {
        from: [1, 0.75],
        elevation: 38,
        padding: 0.02,
      }),
      orbit: true,
    },
    {
      id: "moment",
      label: "لحظتك",
      title: "لحظتك على المنصة",
      body: "اسمك على الشاشات الكبرى، وعائلتك تراك من المدرجات. خذ نفسًا وابتسم؛ هذه اللحظة لك.",
      facts: [
        { label: "الوقت", value: time(crossing) },
        { label: "ترتيبك في المسيرة", value: plan.yourPlace ? `#${plan.yourPlace.position}` : "—" },
      ],
      shot: frameShot("seat:night-moment", [procession.stageCrossing], {
        from: [1, 0.3],
        elevation: 12,
        minRadius: 15,
        lookHeight: 4,
        fov: 48,
      }),
      orbit: false,
    },
  );

  return { chapters, seat, route, gateId, zone: zoneOutlines };
}
