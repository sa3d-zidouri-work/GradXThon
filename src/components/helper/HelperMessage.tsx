// One message in the helper's conversation: the graduate's question, or the helper's answer
// with a button that jumps to the station it belongs to, in Arabic and English. Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

import { useT } from "@/i18n/use-t";

export interface ConversationMessage {
  id: number;
  from: "graduate" | "helper";
  text: string;
  station: { id: string; title: string } | null;
}

interface HelperMessageProps {
  message: ConversationMessage;
  onOpenStation: (stationId: string) => void;
}

export function HelperMessage({ message, onOpenStation }: HelperMessageProps) {
  const t = useT();
  const { station } = message;
  const isGraduate = message.from === "graduate";
  return (
    <li
      className={`flex max-w-[85%] flex-col gap-2 rounded-2xl px-4 py-2 ${
        isGraduate
          ? "self-end rounded-ee-sm bg-brand text-on-brand"
          : "self-start rounded-es-sm border border-line bg-page"
      }`}
    >
      <p>{message.text}</p>
      {station && (
        <button
          type="button"
          onClick={() => onOpenStation(station.id)}
          className="self-start rounded-full bg-card px-3 py-1 text-sm font-bold text-brand"
        >
          {t("helper.openStation", { title: station.title })}
        </button>
      )}
    </li>
  );
}
