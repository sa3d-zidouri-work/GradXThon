// One issued guest ticket on the invitations panel: the guest's name and code, and the ways to
// send it (WhatsApp, the share sheet or a copied link), open it, or cancel it. The message and
// the link go out in the chosen language, so the guest's page opens in it too.
// Feature: guest tickets. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useState } from "react";
import { useLanguage, useT } from "@/i18n/use-t";
import { type GuestTicket, ticketLinkQuery } from "./guest-ticket";

interface IssuedTicketProps {
  ticket: GuestTicket;
  graduateName: string;
  onCancel: () => void;
}

const actionClass = "rounded-lg border border-line px-3 py-1.5 text-sm hover:border-brand";

export function IssuedTicket({ ticket, graduateName, onCancel }: IssuedTicketProps) {
  const language = useLanguage();
  const t = useT();
  const [copied, setCopied] = useState(false);
  const path = `/ticket?${ticketLinkQuery(ticket, language)}`;
  const link = () => `${window.location.origin}${path}`;
  const message = () =>
    t("tickets.whatsAppMessage", {
      guest: ticket.guestName,
      graduate: graduateName,
      link: link(),
    });

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: t("tickets.pageTitle"), text: message() });
        return;
      } catch (error) {
        if ((error as DOMException).name === "AbortError") return;
      }
    }
    await navigator.clipboard?.writeText(message()).catch(() => undefined);
    setCopied(true);
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-subtle p-3">
      <div className="flex items-baseline justify-between gap-2">
        <strong className="text-lg">{ticket.guestName}</strong>
        <span className="font-mono text-sm text-brand" dir="ltr">
          {ticket.code}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={actionClass}
          onClick={() =>
            window.open(
              `https://wa.me/?text=${encodeURIComponent(message())}`,
              "_blank",
              "noopener",
            )
          }
        >
          {t("tickets.sendWhatsApp")}
        </button>
        <button type="button" className={actionClass} onClick={share}>
          {copied ? t("tickets.copied") : t("tickets.share")}
        </button>
        <a className={actionClass} href={path} target="_blank" rel="noreferrer">
          {t("tickets.open")}
        </a>
        <button type="button" className={`${actionClass} text-ink-quiet`} onClick={onCancel}>
          {t("tickets.cancel")}
        </button>
      </div>
    </div>
  );
}
