export type Status = "Confirmed" | "Unclear" | "Missing" | "Rejected";
export type Item = { status: Status; text: string; quote: string };
export type Result = { items: Item[]; checklist: string[]; questions: string[]; fallback?: boolean; reason?: string };

const vague = /\b(modern|quickly|quick|soon|asap|simple|nice|good|clean|professional|attractive|user[- ]friendly|some|few|etc|cheap|affordable|urgent|better|cool)\b/gi;

const norm = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const numbers = (s: string): string[] => norm(s).match(/\d+(?:[.,]\d+)*|\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december|tomorrow|today)\b/g) ?? [];

const hedged = /\b(maybe|might|perhaps|possibly|probably|some kind of|sort of|or so|roughly|around|next (?:week|month|season)|soon|asap)\b/i;

export function proofGate(items: Item[], source: string): Item[] {
  const src = norm(source);
  return items.map((item) => {
    if (item.status !== "Confirmed") return item;
    const quote = norm(item.quote);
    const found = quote.length > 2 && src.includes(quote);
    const matches = numbers(item.text).every((n) => numbers(item.quote).includes(n));
    if (!found || !matches) return { ...item, status: "Rejected" };
    return hedged.test(item.quote) ? { ...item, status: "Unclear" } : item;
  });
}

export function addVague(items: Item[], source: string): Item[] {
  const words = [...new Set((source.match(vague) ?? []).map((w) => w.toLowerCase()))];
  const extra = words
    .filter((w) => !items.some((i) => i.status === "Unclear" && norm(i.quote + " " + i.text).includes(w)))
    .map((w): Item => ({ status: "Unclear", text: `"${w}" is not defined`, quote: w }));
  return [...items, ...extra];
}

export function fallback(source: string): Result {
  const needs = ["Pages or deliverables", "Features", "Content owner", "Deadline", "Budget", "Definition of done"];
  return {
    fallback: true,
    items: [...addVague([], source), ...needs.map((n): Item => ({ status: "Missing", text: `${n}: check the request`, quote: "" }))],
    checklist: needs.map((n) => `Agree on: ${n.toLowerCase()}`),
    questions: needs.map((n) => `Can you tell me about the ${n.toLowerCase()}?`),
  };
}
