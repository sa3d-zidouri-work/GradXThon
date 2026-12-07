// "ليلة الحفل": the ceremony night as a full-screen film the graduate walks through in
// chapters. The stadium fills the screen; a glass panel tells each chapter in a few words
// while the camera flies to it. Arrow keys move between chapters, Escape closes.
// Requirement: the organizers' seating station (3D stadium, your zone, your way, the
// procession). Features 9 to 15. Owner: stream 3 (app shell and cards).
"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { Graduate, Profile } from "@/contracts/domain";
import { getJourneyData } from "@/data";
import { getProcessionPlan } from "@/three/procession/procession-plan";
import { useDeviceTier } from "@/three/world/device-tier";
import { ceremonyNight } from "./ceremony-chapters";
import { CeremonyPanel } from "./CeremonyPanel";
import { CeremonyRail } from "./CeremonyRail";
import { useCeremony } from "./ceremony-store";
import { ChapterAction } from "./ChapterAction";
import { FlatNight } from "./FlatNight";
import { useChapterClock } from "./use-chapter-clock";

const CeremonyWorld = dynamic(
  () => import("@/three/ceremony/CeremonyWorld").then((module) => module.CeremonyWorld),
  { ssr: false },
);

interface CeremonyOverlayProps {
  profile: Profile;
  graduate: Graduate | null;
}

export function CeremonyOverlay(props: CeremonyOverlayProps) {
  const open = useCeremony((state) => state.open);
  if (!open || typeof document === "undefined") return null;
  return createPortal(<CeremonyStage {...props} />, document.body);
}

function CeremonyStage({ profile, graduate }: CeremonyOverlayProps) {
  const data = getJourneyData();
  const { startAt, close } = useCeremony();
  const tier = useDeviceTier();
  const night = useMemo(() => ceremonyNight(data, profile, graduate), [data, profile, graduate]);
  const plan = getProcessionPlan(data, profile, graduate);
  const { chapters } = night;
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      chapters.findIndex((chapter) => chapter.id === startAt),
    ),
  );
  const [sitting, setSitting] = useState(false);
  const chapter = chapters[index];
  const go = (to: number) => {
    setSitting(false);
    if (to >= chapters.length) close();
    else setIndex(Math.max(0, to));
  };

  useChapterClock(plan, chapter.id);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key.startsWith("Arrow")) setSitting(false);
      // Right to left: the left arrow moves forward.
      if (event.key === "ArrowLeft") setIndex((at) => Math.min(chapters.length - 1, at + 1));
      if (event.key === "ArrowRight") setIndex((at) => Math.max(0, at - 1));
    };
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", keys);
    return () => {
      document.body.style.overflow = scroll;
      window.removeEventListener("keydown", keys);
    };
  }, [chapters.length, close]);

  const name = profile.name ?? graduate?.name;
  const collegeName = data.colleges.find((college) => college.code === profile.collegeCode)?.name;
  const showName = Boolean(name) && (chapter.id === "moment" || sitting);
  const screenMessage = showName
    ? { title: "مبروك التخرج", name, subtitle: collegeName }
    : undefined;

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label="ليلة الحفل"
      className="fixed inset-0 z-[70] overflow-hidden bg-[#04070d] text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute inset-0">
        {tier === "flat" ? (
          <FlatNight chapter={chapter.id} plan={plan} profile={profile} graduate={graduate} />
        ) : (
          <CeremonyWorld
            data={data}
            tier={tier}
            night={night}
            chapter={chapter}
            plan={plan}
            collegeCode={profile.collegeCode}
            sitting={sitting}
            screenMessage={screenMessage}
          />
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#04070d] via-[#04070d]/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#04070d]/85 to-transparent lg:h-1/3" />

      <header className="absolute inset-x-0 top-0 flex flex-col gap-2 px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm">
            <span className="size-2 rounded-full bg-gold shadow-[0_0_10px_var(--gold)]" />
            <span className="font-semibold">ليلة الحفل</span>
            <span className="text-white/50">· الدفعة {data.meta.batch}</span>
          </p>
          <button
            type="button"
            onClick={close}
            className="flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20"
          >
            إغلاق
            <span aria-hidden>✕</span>
          </button>
        </div>
        <CeremonyRail chapters={chapters} index={index} onPick={go} />
      </header>

      <div className="pointer-events-none absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:inset-x-8 sm:bottom-8 lg:inset-x-auto lg:start-10 lg:w-[420px]">
        <CeremonyPanel
          chapter={chapter}
          index={index}
          total={chapters.length}
          action={
            <ChapterAction
              chapter={chapter.id}
              plan={plan}
              timeZone={data.meta.timeZone}
              canSit={tier !== "flat" && night.seat !== null}
              sitting={sitting}
              onSit={setSitting}
            />
          }
          nextLabel={chapters[index + 1]?.label ?? null}
          onNext={() => go(index + 1)}
          onPrevious={index > 0 ? () => go(index - 1) : null}
        />
      </div>
      <ArrivalTitle batch={data.meta.batch} />
    </motion.div>
  );
}

/** The title card the night opens on, fading as the camera arrives. */
function ArrivalTitle({ batch }: { batch: number | string }) {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setShown(false), 1900);
    return () => clearTimeout(timer);
  }, []);
  return (
    <AnimatePresence>
      {shown && (
        <motion.div
          className="pointer-events-none absolute inset-0 grid place-items-center bg-[#04070d]"
          exit={{ opacity: 0, transition: { duration: 1.1 } }}
        >
          <motion.div
            className="flex flex-col items-center gap-3 text-center"
            initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: [0.2, 0.7, 0.1, 1] }}
          >
            <span className="h-px w-16 bg-gold" />
            <span className="text-5xl font-bold sm:text-7xl">ليلة الحفل</span>
            <span className="text-sm tracking-wide text-white/60">حفل تخرج الدفعة {batch}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
