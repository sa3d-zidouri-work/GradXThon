// One snapshot on the class wall: the picture (or the station's stamp), the station it was
// taken at, who shared it with their college color, how long ago, their words, and a button to
// congratulate them. Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion, useReducedMotionConfig } from "motion/react";
import { relativeTime } from "@/components/cards/relative-time";
import type { College, Graduate } from "@/contracts/domain";
import { useLanguage, useT } from "@/i18n/use-t";
import type { WallPost } from "@/station-photos/types";
import { PartyIcon, StampIcon } from "./snapshot-icons";
import { useCheers } from "./wall-dialog-store";

interface WallPostCardProps {
  post: WallPost;
  station: { order: number; title: string };
  author: { name: string; college: College | null };
  now: number;
}

export function WallPostCard({ post, station, author, now }: WallPostCardProps) {
  const t = useT();
  const language = useLanguage();
  const reduceMotion = useReducedMotionConfig();
  const isCheered = useCheers((state) => state.cheeredIds.includes(post.id));
  const toggleCheer = useCheers((state) => state.toggleCheer);
  const collegeColor = author.college?.color ?? "var(--brand)";

  return (
    <article className="mb-3 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-card">
      <div className="relative">
        {post.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- sample and on-device pictures
          <img src={post.photoUrl} alt="" loading="lazy" className="w-full object-cover" />
        ) : (
          <div className="grid aspect-[5/4] place-items-center bg-brand-deep text-gold">
            <span className="flex size-32 -rotate-12 flex-col items-center justify-center gap-1 rounded-full border-4 border-double border-gold">
              <StampIcon className="size-7" />
              <span className="font-display text-4xl leading-none font-bold">{station.order}</span>
            </span>
          </div>
        )}
        <span className="absolute inset-x-0 top-0 h-1" style={{ background: collegeColor }} />
        <span className="absolute start-2 bottom-2 max-w-[85%] truncate rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">
          {station.order}. {station.title}
        </span>
      </div>
      <div className="flex flex-col gap-1.5 p-3">
        <p className="flex items-center gap-2 text-sm font-bold">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full"
            style={{ background: collegeColor }}
          />
          <span className="truncate">{post.isMine ? t("share.wallYou") : author.name}</span>
        </p>
        <p className="text-xs text-ink-quiet">
          {author.college?.name} · {relativeTime(post.postedAt, now, language)}
        </p>
        {post.caption[language] && (
          <p className="text-sm leading-relaxed">{post.caption[language]}</p>
        )}
        {!post.isMine && (
          <motion.button
            type="button"
            aria-pressed={isCheered}
            aria-label={t("share.wallCheer", { name: author.name })}
            onClick={() => toggleCheer(post.id)}
            whileTap={reduceMotion ? undefined : { scale: 1.25 }}
            className="flex min-h-9 items-center gap-1.5 self-start rounded-full border border-line px-3 text-sm font-bold text-ink-quiet aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-on-gold"
          >
            <PartyIcon className="size-4" />
            {post.cheers + (isCheered ? 1 : 0)}
          </motion.button>
        )}
      </div>
    </article>
  );
}

export type WallAuthor = WallPostCardProps["author"];

/** Who shared a post, from the sample graduates and colleges. */
export function authorOf(
  post: WallPost,
  graduates: Map<string, Graduate>,
  colleges: Map<string, College>,
  you: WallAuthor,
): WallAuthor {
  if (post.isMine || !post.studentId) return you;
  const graduate = graduates.get(post.studentId);
  return {
    name: graduate?.name ?? "",
    college: (graduate && colleges.get(graduate.collegeCode)) ?? null,
  };
}
