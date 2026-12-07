// One issued guest ticket on the invitations panel: the guest's name and code, and the ways to
// send it (WhatsApp, the share sheet or a copied link), open it, or cancel it.
// Feature: guest tickets. Owner: stream 4 (moments, sharing and offline).
"use client";

import { useState } from "react";
import { type GuestTicket, ticketLinkQuery } from "./guest-ticket";
import { ticketTexts as texts } from "./ticket-texts";

interface IssuedTicketProps {
  ticket: GuestTicket;
  graduateName: string;
  onCancel: () => void;
}

const actionClass = "rounded-lg border border-line px-3 py-1.5 text-sm hover:border-gold";

export function IssuedTicket({ ticket, graduateName, onCancel }: IssuedTicketProps) {
  const [copied, setCopied] = useState(false);
  const path = `/ticket?${ticketLinkQuery(ticket)}`;
  const link = () => `${window.location.origin}${path}`;
  const message = () => texts.whatsAppMessage(ticket.guestName, graduateName, link());

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: texts.pageTitle, text: message() });
        return;
      } catch (error) {
        if ((error as DOMException).name === "AbortError") return;
      }
    }
    await navigator.clipboard?.writeText(message()).catch(() => undefined);
    setCopied(true);
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-night/60 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <strong className="text-lg">{ticket.guestName}</strong>
        <span className="font-mono text-sm text-gold" dir="ltr">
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
          {texts.sendWhatsApp}
        </button>
        <button type="button" className={actionClass} onClick={share}>
          {copied ? texts.copied : texts.share}
        </button>
        <a className={actionClass} href={path} target="_blank" rel="noreferrer">
          {texts.open}
        </a>
        <button type="button" className={`${actionClass} text-text-quiet`} onClick={onCancel}>
          {texts.cancel}
        </button>
      </div>
    </div>
  );
}
