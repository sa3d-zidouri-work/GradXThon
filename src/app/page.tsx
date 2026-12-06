// The main page: the graduate's journey, plus picking up a shared link and the judge tour.
// Owner: integration.
import { JourneyApp } from "@/components/shell/JourneyApp";
import { JudgeTour } from "@/components/moments/JudgeTour";
import { StartFromLink } from "@/components/share/StartFromLink";

export default function HomePage() {
  return (
    <>
      <StartFromLink />
      <JourneyApp />
      <JudgeTour />
    </>
  );
}
