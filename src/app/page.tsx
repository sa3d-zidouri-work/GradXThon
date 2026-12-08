// The main page: the graduate's journey, plus picking up a shared link, the judge tour and the
// demo-mode screens (?demo).
// Owner: integration.
import { DemoScreens } from "@/components/demo/DemoScreens";
import { JourneyApp } from "@/components/shell/JourneyApp";
import { JudgeTour } from "@/components/moments/JudgeTour";
import { StartFromLink } from "@/components/share/StartFromLink";

export default function HomePage() {
  return (
    <>
      <StartFromLink />
      <JourneyApp />
      <JudgeTour />
      <DemoScreens />
    </>
  );
}
