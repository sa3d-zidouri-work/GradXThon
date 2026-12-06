// "ما عليك الآن": the station's steps as a numbered path, one clear thing at a time.
// Requirement: what to do now. Feature 4. Owner: stream 3 (app shell and cards).
export function StepsList({ steps }: { steps: string[] }) {
  if (steps.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg font-bold">ما عليك الآن</h3>
      <ol className="flex flex-col">
        {steps.map((step, index) => (
          <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute start-[0.9rem] top-8 bottom-0 w-px bg-line-strong"
              />
            )}
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-college text-sm font-bold text-white tabular-nums">
              {index + 1}
            </span>
            <p className="pt-0.5 leading-relaxed">{step}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
