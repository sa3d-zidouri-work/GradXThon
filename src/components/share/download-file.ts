// Saves a file the app made (a calendar file, a story card) to the device.
// Features 26 and 27. Owner: stream 4 (moments, sharing and offline).

export function downloadFile(file: File): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
