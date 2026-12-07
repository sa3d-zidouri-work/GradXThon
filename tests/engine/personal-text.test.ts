// Station texts are personal: no raw field name such as "(seat_zone)" ever reaches a card.
// Known graduates see their own values; typed profiles see the sentence without the field.
import { describe, expect, it } from "vitest";
import type { Station } from "@/contracts/domain";
import type { StationView } from "@/contracts/engine";
import { getJourneyData } from "@/data";
import { getStationViews, profileFromGraduate } from "@/engine";
import { personalizeStation } from "@/engine/personal-text";
import { formatInZone, zonedLocalToEpoch } from "@/lib/time-zone";

const data = getJourneyData();
const timeZone = data.meta.timeZone;
const ceremonyEve = zonedLocalToEpoch("2027-04-14T21:00", timeZone);
const rawFieldName = /[a-z]+_[a-z]+/;

/** Every text a graduate reads on a station card. */
function textsOf(view: StationView): string[] {
  const details = Object.values(view.details ?? {}).flat();
  return [
    view.title,
    view.question,
    view.summary,
    view.location,
    view.note ?? "",
    ...view.steps,
    ...view.rules,
    ...view.bring,
    ...details,
  ];
}

const stepOf = (views: StationView[], stationId: string, index: number) =>
  views.find((view) => view.id === stationId)!.steps[index];

describe("personal station text for every mock graduate", () => {
  it.each(data.graduates.map((graduate) => [graduate.id, graduate] as const))(
    "%s sees their own values and no raw field name",
    (_id, graduate) => {
      const views = getStationViews(data, profileFromGraduate(graduate), ceremonyEve);
      for (const text of views.flatMap(textsOf)) expect(text).not.toMatch(rawFieldName);
      const { zone, row, number } = graduate.seat;
      expect(stepOf(views, "seating", 0)).toContain(`(المنطقة ${zone})`);
      expect(stepOf(views, "seating", 1)).toContain(`(الصف ${row} والمقعد ${number})`);
      expect(stepOf(views, "procession", 0)).toContain(
        `(الكلية رقم ${graduate.collegeOrderInMarch})`,
      );
    },
  );

  it("writes the gown pickup day as an Arabic date", () => {
    const graduate = data.graduates[0];
    const views = getStationViews(data, profileFromGraduate(graduate), ceremonyEve);
    const day = formatInZone(zonedLocalToEpoch(graduate.gownPickupDate, timeZone), timeZone, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    expect(views.find((view) => view.id === "gown-schedule")!.summary).toContain(`(${day})`);
  });
});

describe("personal station text for a typed profile", () => {
  const views = getStationViews(
    data,
    { gender: "female", collegeCode: "CCM", degree: "bachelor" },
    ceremonyEve,
  );

  it("drops the field names and keeps the sentence", () => {
    for (const text of views.flatMap(textsOf)) {
      expect(text).not.toMatch(rawFieldName);
      expect(text).not.toContain("()");
    }
    expect(stepOf(views, "seating", 0)).toBe("اعرف منطقة جلوسك من بياناتك.");
    expect(stepOf(views, "seating", 1)).toBe("اجلس في الصف والمقعد المحددين لك.");
  });

  it("keeps parentheses that name no field, such as a gate number", () => {
    const gate = views.find((view) => view.id === "gate")!;
    expect(gate.steps.join(" ")).toContain("(3)");
  });
});

describe("the organizer data stays as received", () => {
  it("still names the fields in stations.json after personalizing", () => {
    getStationViews(data, profileFromGraduate(data.graduates[0]), ceremonyEve);
    const seating = data.stations.find((station) => station.id === "seating")!;
    expect(seating.steps[0]).toContain("(seat_zone)");
  });

  it("drops a group whose field the record does not have", () => {
    const station: Station = { ...data.stations[0], summary: "موعدك (unknown_field) قريب." };
    expect(personalizeStation(station, data.graduates[0], timeZone).summary).toBe("موعدك قريب.");
  });
});

describe("personal text in English", () => {
  it("names the seat in English words and writes the day as an English date", () => {
    const graduate = data.graduates[0];
    const station: Station = {
      ...data.stations[0],
      summary: "Your seat (seat_row and seat_number), on (gown_pickup_date).",
    };
    const summary = personalizeStation(station, graduate, timeZone, "en").summary;
    expect(summary).toContain(`(row ${graduate.seat.row} and seat ${graduate.seat.number})`);
    expect(summary).toMatch(/\((Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday) /);
  });
});
