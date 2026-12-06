// A question answered with one tap: a group of large choice cards built on native radio
// buttons, so keyboard, screen readers and phones all work without extra code.
// Feature 1 (ask once). Owner: stream 3 (app shell and cards).
"use client";

import { CheckIcon } from "./icons";

export interface Choice<Value extends string> {
  value: Value;
  label: string;
  /** A color swatch shown before the label, e.g. the college color. */
  color?: string;
}

interface ChoiceGroupProps<Value extends string> {
  legend: string;
  name: string;
  choices: Choice<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  /** Tailwind grid columns for the cards, e.g. "grid-cols-2". */
  columns: string;
  /** Short labels in narrow cards: centered, without the check mark. */
  compact?: boolean;
}

export function ChoiceGroup<Value extends string>({
  legend,
  name,
  choices,
  value,
  onChange,
  columns,
  compact = false,
}: ChoiceGroupProps<Value>) {
  return (
    <fieldset className="flex flex-col">
      <legend className="mb-2 text-sm font-medium text-text-quiet">{legend}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {choices.map((choice) => (
          <label
            key={choice.value}
            className={`group relative flex min-h-13 cursor-pointer items-center gap-2.5 ${compact ? "justify-center" : ""} rounded-2xl border border-line bg-night px-3.5 py-3 transition-colors duration-200 hover:border-line-strong has-checked:border-gold has-checked:bg-night-high`}
          >
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
              className="absolute inset-0 cursor-pointer appearance-none rounded-2xl"
            />
            {choice.color && (
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-full ring-2 ring-white/10"
                style={{ background: choice.color }}
              />
            )}
            <span className="text-sm leading-snug font-semibold sm:text-base">{choice.label}</span>
            {!compact && (
              <CheckIcon className="ms-auto size-5 shrink-0 text-gold opacity-0 transition-opacity group-has-checked:opacity-100" />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
