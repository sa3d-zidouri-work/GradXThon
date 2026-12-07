// A tiny script for the page head that runs before the first paint: it reads the saved
// language and sets lang and dir on <html>, so an English page lays out left to right from the
// start. LanguageSync keeps them in step afterwards.
// Requirement: the whole site in Arabic and English. Owner: integration.
import { journeyStorageKey } from "@/lib/theme";

export const languageScript = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(journeyStorageKey)})||"{}");if(s&&s.state&&s.state.language==="en"){var d=document.documentElement;d.lang="en";d.dir="ltr"}}catch(e){}})()`;
