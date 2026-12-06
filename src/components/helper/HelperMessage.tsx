// One message in the helper's conversation: the graduate's question, or the helper's answer
// with a button that jumps to the station it belongs to. Feature 31.
// Owner: stream 9 (helper, live mode and prayer).
"use client";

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
  const { station } = message;
  const isGraduate = message.from === "graduate";
  return (
    <li
      className={`flex max-w-[85%] flex-col gap-2 rounded-2xl px-4 py-2 ${
        isGraduate
          ? "self-end rounded-ee-sm bg-gold text-night"
          : "self-start rounded-es-sm border border-line bg-night"
      }`}
    >
      <p>{message.text}</p>
      {station && (
        <button
          type="button"
          onClick={() => onOpenStation(station.id)}
          className="self-start rounded-full bg-night-raised px-3 py-1 text-sm font-bold text-gold"
        >
          افتح محطة «{station.title}»
        </button>
      )}
    </li>
  );
}
