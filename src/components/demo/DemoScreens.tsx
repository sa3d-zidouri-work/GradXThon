// Draws whichever demo-mode screen is up, and opens the team title screen when the page is
// opened with ?demo (organizers' pitch order: team, station 1, key stations, stadium, phone,
// what makes it different). Mounted on the main page. Owner: integration (demo).
"use client";

import { AnimatePresence } from "motion/react";
import { useEffect } from "react";
import { usePageQuery } from "@/components/share/use-page-query";
import { useDemoScreen } from "./demo-screens";
import { PhoneHandoff } from "./PhoneHandoff";
import { TeamTitle } from "./TeamTitle";
import { WhatMakesUsDifferent } from "./WhatMakesUsDifferent";

export function DemoScreens() {
  const screen = useDemoScreen((state) => state.screen);
  const show = useDemoScreen((state) => state.show);
  const query = usePageQuery();

  useEffect(() => {
    if (query !== null && new URLSearchParams(query).has("demo")) show("team");
  }, [query, show]);

  return (
    <AnimatePresence>
      {screen === "team" && <TeamTitle key="team" />}
      {screen === "phone" && <PhoneHandoff key="phone" />}
      {screen === "unique" && <WhatMakesUsDifferent key="unique" />}
    </AnimatePresence>
  );
}
