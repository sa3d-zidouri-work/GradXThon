// Where the pre-rendered seat-view pictures live, shared by the 2D fallback that shows them
// and the script that makes them. Feature 29. Owner: stream 5 (3D stadium and world).

export const seatViewImageSize = { width: 960, height: 600 };

export function seatViewImageUrl(zone: string): string {
  return `/seat-views/${zone}.jpg`;
}

/** The deep link that opens the 3D seat view from the middle of a zone, full screen. */
export const seatViewLinkKey = "seat-view";
