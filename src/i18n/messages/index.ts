// Every area's screen texts in one catalog. Each area keeps its own file, so the streams can
// translate their screens without touching each other's files. A key is "<area>.<key>".
// Requirement: the whole site in Arabic and English. Owner: integration.
import { appMessages } from "./app";
import { blueprintMessages } from "./blueprint";
import { cardsMessages } from "./cards";
import { chaptersMessages } from "./chapters";
import { demoMessages } from "./demo";
import { engineMessages } from "./engine";
import { exitMessages } from "./exit";
import { helperMessages } from "./helper";
import { momentsMessages } from "./moments";
import { photosMessages } from "./photos";
import { processionMessages } from "./procession";
import { pwaMessages } from "./pwa";
import { registryMessages } from "./registry";
import { settingsMessages } from "./settings";
import { shareMessages } from "./share";
import { shellMessages } from "./shell";
import { stadiumMessages } from "./stadium";
import { threeMessages } from "./three";
import { ticketsMessages } from "./tickets";

export const catalog = {
  app: appMessages,
  blueprint: blueprintMessages,
  cards: cardsMessages,
  chapters: chaptersMessages,
  demo: demoMessages,
  engine: engineMessages,
  exit: exitMessages,
  helper: helperMessages,
  moments: momentsMessages,
  photos: photosMessages,
  procession: processionMessages,
  pwa: pwaMessages,
  registry: registryMessages,
  settings: settingsMessages,
  share: shareMessages,
  shell: shellMessages,
  stadium: stadiumMessages,
  three: threeMessages,
  tickets: ticketsMessages,
};

type Catalog = typeof catalog;

/** Every text key, such as "shell.greeting". */
export type MessageKey = {
  [Area in keyof Catalog]: `${Area}.${Extract<keyof Catalog[Area]["ar"], string>}`;
}[keyof Catalog];
