// Small, fixed lots and bus lines on top of the real data, so the exit tests do not change
// when stream 1 traces the real campus. Owner: stream 7 (campus, buses and exit).
import type { JourneyData } from "@/contracts/domain";
import { getJourneyData } from "@/data";

const square = (x: number, z: number): [number, number][] => [
  [x, z],
  [x + 50, z],
  [x + 50, z + 40],
  [x, z + 40],
];

/** The real data with known lots, two bus lines, and exit and arrival plans. */
export function dataWithKnownPlans(): JourneyData {
  const data = getJourneyData();
  return {
    ...data,
    parking: {
      ...data.parking,
      categories: [
        { id: "family", name: "العوائل", capacity: 3000, fillOrder: ["59", "42"] },
        { id: "male-students", name: "الطلاب", capacity: 1000, fillOrder: ["P71"] },
        { id: "singles", name: "الأفراد", capacity: null, fillOrder: ["46"] },
      ],
      lots: [
        { id: "59", name: "موقف 59", categoryId: "family", capacity: 1000, polygon: square(0, 0) },
        { id: "42", name: "موقف 42", categoryId: "family", capacity: 2000, polygon: square(90, 0) },
        {
          id: "P71",
          name: "موقف P71",
          categoryId: "male-students",
          capacity: null,
          polygon: square(0, 90),
        },
        { id: "46", name: "موقف 46", categoryId: "singles", capacity: null, polygon: [] },
      ],
    },
    campus: {
      ...data.campus,
      origin: { latitude: 26.3077, longitude: 50.1517 },
      arrivalPlans: [
        {
          gender: "male",
          gatheringBuildingId: "27",
          gateId: 3,
          walkPath: [
            [230, -40],
            [95, 0],
          ],
        },
      ],
      exitPlans: [
        {
          exitName: "مخرج الخريجين",
          exitPosition: [-30, 75],
          meetingPoint: { name: "ساحة العيادة", position: [-150, 150] },
          walkPath: [
            [-30, 75],
            [-150, 150],
            [-200, 100],
          ],
          busStopId: "clinic",
        },
        {
          exitName: "مخرج الخريجات",
          exitPosition: [100, -10],
          meetingPoint: { name: "ساحة مبنى 54", position: [220, -10] },
          walkPath: [],
          busStopId: "b60",
        },
      ],
    },
    busLines: {
      ...data.busLines,
      lines: [
        {
          id: "green",
          name: "الخط الأخضر",
          color: "#2E9E5B",
          serves: "الطلاب",
          stops: [
            { id: "at-p71", name: "موقف P71", position: [10, 95], lotIds: ["P71"] },
            { id: "clinic", name: "بجانب العيادة", position: [-200, 100], lotIds: [] },
          ],
          path: [
            [10, 95],
            [-200, 100],
          ],
        },
        {
          id: "pink",
          name: "الخط الوردي",
          color: "#D9549E",
          serves: "الطالبات",
          stops: [
            { id: "schools", name: "مواقف مدارس الجامعة", position: [300, 300], lotIds: [] },
            { id: "b60", name: "ساحة مبنى 60", position: [240, 200], lotIds: [] },
          ],
          path: [
            [300, 300],
            [240, 200],
          ],
        },
      ],
    },
  };
}
