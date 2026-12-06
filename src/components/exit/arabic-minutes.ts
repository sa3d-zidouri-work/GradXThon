// Writes a number of minutes the way Arabic counts them: دقيقة, دقيقتان, 3 دقائق, 11 دقيقة.
// Used by the gate panel and the exit simulation. Owner: stream 7 (campus, buses and exit).

export function arabicMinutes(count: number): string {
  if (count === 1) return "دقيقة واحدة";
  if (count === 2) return "دقيقتان";
  if (count >= 3 && count <= 10) return `${count} دقائق`;
  return `${count} دقيقة`;
}
