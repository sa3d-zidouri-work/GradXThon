// Hands a file to the phone's share sheet (WhatsApp, Snapchat, Instagram...) when the browser
// can, and downloads it otherwise. Feature 26 (story card). Owner: stream 4 (moments, sharing
// and offline).
import { downloadFile } from "./download-file";

export async function shareOrDownload(file: File, title: string): Promise<void> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return; // the person closed the sheet
    }
  }
  downloadFile(file);
}
