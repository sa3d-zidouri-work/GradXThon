// A slim row with the language and light/dark switches at the top of the pages that have no
// app header of their own: the family guide and the guest ticket.
// Requirement: Arabic and English, light and dark mode on every page. Owner: integration.
import { SettingsToggles } from "./SettingsToggles";

export function SettingsBar() {
  return (
    <div className="mx-auto flex max-w-3xl justify-end px-5 pt-4">
      <SettingsToggles />
    </div>
  );
}
