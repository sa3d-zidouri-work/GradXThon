// Words of congratulation at the top of the procession station: the graduate's name, their
// class, and a few lines for the night they pass the stage. Feature 14 (view).
// Owner: stream 6 (procession and figures).
import type { StationPanelProps } from "@/contracts/scene";
import { CapIcon } from "@/components/shell/icons";
import { getJourneyData } from "@/data";
import { findCollege } from "@/engine";

export function GraduationWishes({ profile, graduate }: StationPanelProps) {
  const data = getJourneyData();
  const isFemale = profile.gender === "female";
  const name = profile.name ?? graduate?.name;
  const college = findCollege(data, profile.collegeCode);

  return (
    <section
      aria-labelledby="graduation-wishes"
      className="relative flex flex-col gap-3 overflow-hidden rounded-3xl bg-turquoise p-6 text-white sm:p-8"
    >
      <CapIcon
        aria-hidden="true"
        className="pointer-events-none absolute -end-6 -top-8 size-44 text-white/10"
      />
      <p className="flex w-fit items-center gap-2 rounded-full bg-gold px-3 py-1 text-sm font-bold text-on-brand">
        <CapIcon className="size-4" />
        الدفعة {data.meta.batch}
      </p>
      <h3 id="graduation-wishes" className="text-3xl leading-tight font-bold sm:text-4xl">
        مبروك التخرج{name ? ` يا ${name}` : ""}!
      </h3>
      <p className="max-w-xl text-lg leading-relaxed text-white/90">
        {isFemale
          ? "سنوات من السهر والاجتهاد تتوَّج الليلة. هذه لحظتكِ: ارفعي رأسكِ، ابتسمي، وامشي إلى المنصة بفخر."
          : "سنوات من السهر والاجتهاد تتوَّج الليلة. هذه لحظتك: ارفع رأسك، ابتسم، وامشِ إلى المنصة بفخر."}
      </p>
      <p className="font-semibold text-white">
        {isFemale ? "أهلكِ وجامعتكِ فخورون بكِ" : "أهلك وجامعتك فخورون بك"}
        {college ? ` · ${college.name}` : ""}
      </p>
    </section>
  );
}
