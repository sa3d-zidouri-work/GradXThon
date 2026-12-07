// Before ceremony night: tells the family that this page will follow their graduate live,
// and lets them play a short preview of the minutes around the turn on stage.
// Feature 25 (family share link), ceremony night. Owner: stream 4 (moments, sharing and
// offline).
interface CompanionTeaserProps {
  who: string;
  isFemale: boolean;
  /** Missing when the line-up has no turn for this graduate: there is nothing to preview. */
  onPreview?: () => void;
}

export function CompanionTeaser({ who, isFemale, onPreview }: CompanionTeaserProps) {
  return (
    <section
      aria-label="المتابعة المباشرة ليلة الحفل"
      className="flex flex-col gap-2 rounded-lg border border-gold/50 bg-night-raised p-4"
    >
      <h2 className="text-lg font-bold text-gold">ليلة الحفل: تابعوا {who} مباشرة</h2>
      <p>
        في ليلة الحفل تخبركم هذه الصفحة أين {who} الآن، وتنبهكم قبيل {isFemale ? "صعودها" : "صعوده"}{" "}
        إلى المنصة لتجهزوا الكاميرا.
      </p>
      <p className="text-sm text-text-quiet">أبقوا الصفحة مفتوحة تلك الليلة ليصلكم التنبيه.</p>
      {onPreview && (
        <button
          type="button"
          onClick={onPreview}
          className="min-h-11 w-fit rounded-full bg-gold px-5 py-2 font-bold text-night"
        >
          شاهدوا كيف ستبدو
        </button>
      )}
    </section>
  );
}
