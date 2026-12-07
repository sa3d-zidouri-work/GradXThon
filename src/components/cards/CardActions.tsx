// The station's one clear action (its first link, in gold) and any other links beside it.
// Requirement: one clear action. Feature 4. Owner: stream 3 (app shell and cards).
import type { Station } from "@/contracts/domain";
import { ArrowEndIcon } from "@/components/shell/icons";

export function CardActions({ links }: { links: Station["links"] }) {
  if (links.length === 0) return null;
  const [primary, ...others] = links;
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
      <a
        href={primary.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-13 items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-lg font-bold text-on-brand shadow-lg shadow-brand/20 transition active:scale-[0.98]"
      >
        {primary.label}
        <ArrowEndIcon className="size-5 transition-transform ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
      </a>
      {others.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-13 items-center justify-center rounded-2xl border border-line-strong px-6 font-semibold transition-colors hover:border-brand"
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}
