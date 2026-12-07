// Shows a translated sentence with the words between ** in bold, so each language keeps its
// own word order around the bold parts. Used by the gate and exit panels.
// Requirement: the whole site in Arabic and English. Owner: stream 7 (campus, buses and exit).

export function BoldText({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, index) => (index % 2 === 1 ? <b key={index}>{part}</b> : part))}
    </>
  );
}
