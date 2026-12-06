// The small line that tells the graduate a number is our estimate, not yet confirmed by the
// organizers (rule: unconfirmed values say so). Owner: stream 7 (campus, buses and exit).

export function EstimateNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="text-xs text-text-quiet">
      <span aria-hidden>≈ </span>
      {children ?? "قيم تقديرية لم يؤكدها المنظمون بعد."}
    </p>
  );
}
