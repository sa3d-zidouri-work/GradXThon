// Shares a framed snapshot through the phone's share sheet (Instagram, Snapchat, WhatsApp, X)
// with its words and hashtags, and saves the picture where the browser cannot share files.
// The words are also copied, since some apps drop text that comes with a picture.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import { downloadFile } from "@/components/share/download-file";

export type ShareOutcome = "shared" | "saved" | "closed";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Returns what happened, and whether the words are on the clipboard. */
export async function shareSnapshot(
  file: File,
  text: string,
): Promise<{ outcome: ShareOutcome; textCopied: boolean }> {
  const textCopied = await copyText(text);
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return { outcome: "shared", textCopied };
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return { outcome: "closed", textCopied };
    }
  }
  downloadFile(file);
  return { outcome: "saved", textCopied };
}
