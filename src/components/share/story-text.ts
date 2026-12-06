// The words on the story card: how long until the ceremony, in correct Arabic counting.
// Plain TypeScript, tested. Feature 26 (story card). Owner: stream 4 (moments, sharing and
// offline).

/** Arabic counts days differently for 1, 2, 3 to 10 and 11 and more. */
export function daysLeftPhrase(days: number): string {
  if (days === 0) return "حفل تخرجي الليلة";
  if (days === 1) return "باقي يوم واحد على حفل تخرجي";
  if (days === 2) return "باقي يومان على حفل تخرجي";
  if (days <= 10) return `باقي ${days} أيام على حفل تخرجي`;
  return `باقي ${days} يومًا على حفل تخرجي`;
}

export function storyHeadline(daysLeft: number, isOver: boolean): string {
  return isOver ? "تخرّجت!" : daysLeftPhrase(daysLeft);
}
