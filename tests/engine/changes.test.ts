// What changed between two versions of the station data, field by field. Feature 48.
import { describe, expect, it } from "vitest";
import type { Station } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { changesForProfile, diffStations, getStationViews } from "@/engine";

const data = getJourneyData();
const stations = data.stations;

/** A copy of the stations with one station edited, as the organizers might do. */
function withEdit(stationId: string, edit: (station: Station) => Station): Station[] {
  return stations.map((station) => (station.id === stationId ? edit(station) : station));
}

describe("diffStations", () => {
  it("finds nothing when nothing changed, even after a trip through saved JSON", () => {
    expect(diffStations(stations, stations)).toEqual([]);
    expect(diffStations(JSON.parse(JSON.stringify(stations)), stations)).toEqual([]);
  });

  it("ignores what the engine adds for the screen, such as today's status", () => {
    const profile = profileOf("male");
    const before = getStationViews(data, profile, Date.UTC(2027, 2, 1));
    const after = getStationViews(data, profile, Date.UTC(2027, 3, 15, 17));
    expect(diffStations(before, after)).toEqual([]);
  });

  it("reports a moved closing time", () => {
    const old = stations.find((station) => station.id === "gown-pickup")!;
    const later = old.closesAt + 86_400_000;
    const changes = diffStations(
      stations,
      withEdit("gown-pickup", (s) => ({ ...s, closesAt: later })),
    );
    expect(changes).toEqual([
      {
        stationId: "gown-pickup",
        field: "closesAt",
        before: String(old.closesAt),
        after: String(later),
      },
    ]);
  });

  it("reports a new step and a changed link", () => {
    const edited = withEdit("invitations", (station) => ({
      ...station,
      steps: [...station.steps, "خطوة جديدة"],
      links: [{ label: "رابط", url: "https://example.org/new" }, ...station.links.slice(1)],
    }));
    const fields = diffStations(stations, edited).map((change) => change.field);
    expect(fields).toContain("steps");
    expect(fields).toContain("links.0.url");
  });

  it("reports stations that appear or disappear", () => {
    const [first, ...rest] = stations;
    const extra = { ...first, id: "extra", title: "محطة إضافية" };
    expect(diffStations(stations, [...stations, extra])).toEqual([
      { stationId: "extra", field: "station", before: "", after: "محطة إضافية" },
    ]);
    expect(diffStations(stations, rest)).toEqual([
      { stationId: first.id, field: "station", before: first.title, after: "" },
    ]);
  });
});

describe("changesForProfile", () => {
  const edited = withEdit("gown-pickup", (station) => ({
    ...station,
    detailsByGender: {
      ...station.detailsByGender,
      male: { ...station.detailsByGender.male, location: "مبنى 54، غرفة 010" },
    },
  }));
  const changes = diffStations(stations, edited);

  it("names the gender in the field path", () => {
    expect(changes.map((change) => change.field)).toEqual(["detailsByGender.male.location"]);
  });

  it("shows a men-only change to men and hides it from women", () => {
    expect(changesForProfile(changes, profileOf("male"))).toHaveLength(1);
    expect(changesForProfile(changes, profileOf("female"))).toEqual([]);
  });
});

function profileOf(gender: "male" | "female") {
  return { gender, collegeCode: "CCM", degree: "bachelor" as const };
}
