// The station's steps as a numbered path, one clear thing at a time. The heading comes from
// the station page's "المطلوب منك" step. Requirement: what to do now. Feature 4.
// Owner: stream 3 (app shell and cards).
export function StepsList({ steps }: { steps: string[] }) {
  if (steps.length === 0) return null;
  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => (
        <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
          {index < steps.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute start-[0.8rem] top-7 bottom-0 w-px bg-line-strong"
            />
          )}
          <span className="flex size-6.5 shrink-0 items-center justify-center rounded-full border-2 border-green text-xs font-bold text-green tabular-nums">
            {index + 1}
          </span>
          <p className="leading-relaxed">{step}</p>
        </li>
      ))}
    </ol>
  );
}
