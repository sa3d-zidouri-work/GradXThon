// The helper's answer endpoint. Today: scripted answers matched from data/faq.json.
// Later: the same route can call a language model with our data as its only source.
// Feature 31. Owner: stream 9 (helper, live mode and prayer). Stub: always "no answer".
export async function POST() {
  return Response.json({ answer: null, stationId: null });
}
