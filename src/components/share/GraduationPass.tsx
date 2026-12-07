// The graduation pass: a card with the graduate's name, college, ceremony date, gate and seat,
// and a QR code their family scans for the guest guide. A band of foil and the seal shimmer
// like a real hologram as the card leans with the phone or the mouse. The card keeps its own
// dark look in the light and dark themes. Feature 26 (story card), as a pass.
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion, useMotionTemplate, useTransform, type MotionValue } from "motion/react";
import { CapIcon } from "@/components/shell/icons";
import { useT } from "@/i18n/use-t";
import { brandColor } from "@/lib/theme-colors";
import type { PassContent } from "./pass-content";
import { useQrImage } from "./use-qr-image";

/** Degrees the card turns at full lean. */
const maxTurn = 14;

/** A band of rainbow foil that sweeps across the card as it leans. */
const foilBand =
  "linear-gradient(115deg, transparent 38%, #ff8a8a 43%, #ffe28a 46%, #8affc1 49%, #8ad8ff 52%, #c38aff 55%, transparent 60%)";
/** The card's background; in the dark theme --brand-deep turns light, so the card keeps the
 *  light theme's deep teal there. */
const cardBackground =
  "bg-[linear-gradient(165deg,var(--pass-college)_0%,var(--brand-deep)_40%,#0c2023_100%)] dark:bg-[linear-gradient(165deg,var(--pass-college)_0%,#1f454a_40%,#0c2023_100%)]";
const fineLines =
  "repeating-linear-gradient(55deg, transparent 0 5px, rgb(255 255 255 / 0.07) 5px 6px)";

interface GraduationPassProps {
  content: PassContent;
  tilt: { x: MotionValue<number>; y: MotionValue<number> };
}

export function GraduationPass({ content, tilt }: GraduationPassProps) {
  const qrImage = useQrImage(`/family?${content.familyQuery}`, brandColor, "#f7f3e6");
  const rotateY = useTransform(tilt.x, (lean) => lean * maxTurn);
  const rotateX = useTransform(tilt.y, (lean) => -lean * maxTurn);
  const foilX = useTransform(tilt.x, (lean) => 50 + lean * 50);
  const foilY = useTransform(tilt.y, (lean) => 50 + lean * 50);
  const glareX = useTransform(tilt.x, (lean) => 50 + lean * 55);
  const glareY = useTransform(tilt.y, (lean) => 40 + lean * 55);
  const sealTurn = useTransform(tilt.x, (lean) => lean * 160);
  const foilPosition = useMotionTemplate`${foilX}% ${foilY}%`;
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.5), transparent 45%)`;
  const seal = useMotionTemplate`conic-gradient(from ${sealTurn}deg, #ffd36b, #ff8ad8, #8ad8ff, #8affc1, #ffd36b)`;
  const t = useT();

  return (
    <motion.article
      aria-label={t("share.passLabel", { name: content.name })}
      className={`relative aspect-[5/8] w-[min(84vw,22rem,58dvh)] overflow-hidden rounded-[1.75rem] border border-white/25 text-[#f7f3e6] shadow-[0_30px_80px_rgb(0_0_0/0.6),0_0_60px_rgb(245_197_66/0.18)] ${cardBackground}`}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1000,
        ["--pass-college" as string]: content.collegeColor,
      }}
    >
      <div className="relative flex h-full flex-col p-5 sm:p-6">
        <header className="flex items-center justify-between text-sm font-bold text-gold">
          <span className="flex items-center gap-1.5">
            <CapIcon className="size-5" />
            {t("share.passCeremony")}
          </span>
          <span>{content.batchLabel}</span>
        </header>

        <div className="mt-6 flex flex-col gap-1">
          <p className="text-xs tracking-wide text-white/70">{t("share.passTitle")}</p>
          <h2 className="text-3xl leading-tight font-bold text-gold drop-shadow-[0_2px_12px_rgb(245_197_66/0.35)]">
            {content.name}
          </h2>
          <p className="text-sm">{content.collegeName}</p>
          <p className="text-xs text-white/70">{content.degree}</p>
        </div>

        <dl className="mt-auto grid grid-cols-2 gap-x-4 gap-y-3 border-t border-dashed border-white/25 pt-4">
          {content.fields.map((field) => (
            <div key={field.label} className={field.value.length > 22 ? "col-span-2" : ""}>
              <dt className="text-[0.7rem] text-white/65">{field.label}</dt>
              <dd className="text-sm font-bold">{field.value}</dd>
            </div>
          ))}
        </dl>

        <footer className="mt-4 flex items-center gap-3 border-t border-dashed border-white/25 pt-4">
          {qrImage && (
            // A generated data URL; next/image would add nothing here.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrImage} alt={t("share.passQrAlt")} className="size-16 rounded-md" />
          )}
          <p className="text-xs leading-relaxed text-white/80">
            {t("share.passFamilyNote")}
            {content.isEstimate && t("share.passSeatsEstimate")}
          </p>
        </footer>
      </div>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute end-5 top-16 flex size-12 items-center justify-center rounded-full text-ink shadow-[0_0_18px_rgb(255_255_255/0.25)] dark:text-[#21272a]"
        style={{ background: seal }}
      >
        <CapIcon className="size-6" />
      </motion.div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: fineLines }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 mix-blend-color-dodge"
        style={{
          backgroundImage: foilBand,
          backgroundSize: "260% 260%",
          backgroundPosition: foilPosition,
        }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{ background: glare }}
      />
    </motion.article>
  );
}
