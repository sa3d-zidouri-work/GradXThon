// Turns the raw organizer files into the clean domain types: Arabic labels become codes,
// local Riyadh times become exact moments. Owner: integration.
import type { GraduateRecord, StationRecord, StationsFile } from "@/contracts/data-files";
import type { Degree, Gender, Graduate, JourneyMeta, Station } from "@/contracts/domain";
import { zonedLocalToEpoch } from "@/lib/time-zone";

const genderByLabel: Record<GraduateRecord["gender"], Gender> = { ذكر: "male", أنثى: "female" };
const degreeByLabel: Record<GraduateRecord["degree"], Degree> = {
  بكالوريوس: "bachelor",
  ماجستير: "master",
  دكتوراه: "phd",
};

export function normalizeMeta(meta: StationsFile["meta"]): JourneyMeta {
  const at = (local: string) => zonedLocalToEpoch(local, meta.timezone);
  return {
    batch: meta.batch,
    note: meta.note,
    timeZone: meta.timezone,
    venue: meta.ceremony.venue,
    ceremonyStartsAt: at(`${meta.ceremony.date}T${meta.ceremony.start}`),
    rehearsal: {
      startsAt: at(`${meta.rehearsal.date}T${meta.rehearsal.start}`),
      endsAt: at(`${meta.rehearsal.date}T${meta.rehearsal.end}`),
    },
    gates: meta.stadium_gates,
    exits: meta.stadium_exits,
  };
}

export function normalizeStation(record: StationRecord, timeZone: string): Station {
  const at = (local: string) => zonedLocalToEpoch(local, timeZone);
  return {
    id: record.id,
    order: record.order,
    phase: record.phase,
    title: record.title,
    question: record.question,
    opensAt: at(record.opens_at),
    closesAt: at(record.closes_at),
    summary: record.summary,
    steps: record.steps,
    detailsByGender: { male: record.male, female: record.female },
    guests: record.guests ?? null,
    rules: record.rules ?? [],
    location: record.location,
    bring: record.bring,
    nextDeadline: record.next_deadline
      ? { label: record.next_deadline.label, at: at(record.next_deadline.at) }
      : null,
    links: record.links,
    note: record.note ?? null,
    source: record.source,
  };
}

export function normalizeGraduate(record: GraduateRecord): Graduate {
  return {
    id: record.graduate_id,
    studentId: record.student_id,
    name: record.name,
    gender: genderByLabel[record.gender],
    collegeCode: record.college_code,
    collegeName: record.college,
    degree: degreeByLabel[record.degree],
    major: record.major,
    marchGroup: record.march_group,
    collegeOrderInMarch: record.college_order_in_march,
    seat: { zone: record.seat_zone, row: record.seat_row, number: record.seat_number },
    guestTickets: record.guest_tickets,
    gownPickupDate: record.gown_pickup_date,
    gownPickupLocation: record.gown_pickup_location,
    stadiumGate: record.stadium_gate,
    stadiumExit: record.stadium_exit,
  };
}
