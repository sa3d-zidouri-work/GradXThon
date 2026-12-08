// The night film's last frame, over the whole gold route: "this is your night", how far the
// graduate walks and rides and how many places they pass, then watch again, live ceremony
// night now on the time machine, or close, in Arabic or English. Part of "your night in a
// minute".
// Owner: stream 4 (moments, sharing and offline).
"use client";

import { motion } from "motion/react";
import { useLanguage } from "@/i18n/use-t";
import { nightFilmWords } from "./night-film-text";

interface NightFilmEndProps {
  firstName: string | null;
  walkedMeters: number;
  rodeMeters: number;
  placeCount: number;
  onAgain: () => void;
  onLiveTheNight: () => void;
  onClose: () => void;
}

export function NightFilmEnd(props: NightFilmEndProps) {
  const text = nightFilmWords(useLanguage());
  const facts = [
    text.walked(Math.round(props.walkedMeters / 10) * 10),
    ...(props.rodeMeters > 0 ? [text.rode(props.rodeMeters)] : []),
    text.stations(props.placeCount),
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="absolute inset-x-0 bottom-0 bg-linear-to-t from-brand-deep via-brand-deep/90 to-transparent px-4 pt-28 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white sm:px-8"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <h2 className="text-3xl font-bold text-gold sm:text-4xl">
          {text.endTitle(props.firstName)}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {facts.map((fact) => (
            <li key={fact} className="rounded-full border border-white/25 px-3 py-1 text-sm">
              {fact}
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            onClick={props.onLiveTheNight}
            className="col-span-2 h-12 rounded-full bg-gold px-5 font-bold text-brand-deep transition hover:brightness-110"
          >
            {text.liveTheNight}
          </button>
          <button
            type="button"
            onClick={props.onAgain}
            className="h-12 rounded-full border border-white/40 px-5 font-semibold transition hover:bg-white/10"
          >
            {text.again}
          </button>
          <button
            type="button"
            onClick={props.onClose}
            className="h-12 rounded-full border border-white/40 px-5 font-semibold transition hover:bg-white/10"
          >
            {text.close}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
