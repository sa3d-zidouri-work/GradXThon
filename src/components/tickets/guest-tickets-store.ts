// The guests a graduate has invited, saved on the phone so the tickets are still there
// tomorrow. Feature: guest tickets (invitations station). Owner: stream 4.
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface GuestTicketsState {
  /** Ticket holder key -> guest names by slot (index 0 = ticket 1); "" for an empty slot. */
  guestsByHolder: Record<string, string[]>;
  issue: (holder: string, slot: number, guestName: string) => void;
  cancel: (holder: string, slot: number) => void;
}

function withSlot(names: string[], slot: number, value: string): string[] {
  const next = [...names];
  while (next.length < slot) next.push("");
  next[slot - 1] = value;
  return next;
}

export const useGuestTickets = create<GuestTicketsState>()(
  persist(
    (set) => ({
      guestsByHolder: {},
      issue: (holder, slot, guestName) =>
        set((state) => ({
          guestsByHolder: {
            ...state.guestsByHolder,
            [holder]: withSlot(state.guestsByHolder[holder] ?? [], slot, guestName),
          },
        })),
      cancel: (holder, slot) =>
        set((state) => ({
          guestsByHolder: {
            ...state.guestsByHolder,
            [holder]: withSlot(state.guestsByHolder[holder] ?? [], slot, ""),
          },
        })),
    }),
    { name: "gradxthon-guest-tickets", version: 1 },
  ),
);
