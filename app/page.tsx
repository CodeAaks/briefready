"use client";

import { useEffect, useState } from "react";
import type { Item, Result, Status } from "@/lib/analyze";

const sample = "Hi! We need a modern website for our bakery quickly. It should have a menu page and a contact form. Budget is around 20000 rupees. Make it look nice.";
const KEY = "briefready";
const icons: Record<Status, string> = { Confirmed: "✓", Unclear: "?", Missing: "○", Rejected: "✕" };

function highlight(source: string, items: Item[]) {
  const quotes = items
    .filter((i) => i.status === "Confirmed" && i.quote)
    .map((i) => i.quote.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length);
  if (!quotes.length) return source;
  return source.split(new RegExp(`(${quotes.join("|")})`, "gi")).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function Home() {
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [checklist, setChecklist] = useState("");
  const [questions, setQuestions] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (s) {
        setText(s.text);
        setSource(s.source);
        setResult(s.result);
        setChecklist(s.checklist);
        setQuestions(s.questions);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ text, source, result, checklist, questions }));
    } catch {}
  }, [ready, text, source, result, checklist, questions]);

  async function analyze() {
    setBusy(true);
    setNote("");
    try {
      const res = await fetch("/api/analyze", { method: "POST", body: JSON.stringify({ text }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSource(text.trim());
      setResult(data);
      setChecklist(data.checklist.join("\n"));
      setQuestions(data.questions.join("\n"));
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Could not analyse. Try again.");
    }
    setBusy(false);
  }

  const update = (index: number, patch: Partial<Item>) =>
    setResult((r) => r && { ...r, items: r.items.map((item, i) => (i === index ? { ...item, ...patch } : item)) });

  const remove = (index: number) => setResult((r) => r && { ...r, items: r.items.filter((_, i) => i !== index) });

  const add = (status: Status) => setResult((r) => r && { ...r, items: [...r.items, { status, text: "", quote: "" }] });

  const list = (value: string, prefix: string) => value.split("\n").filter(Boolean).map((l) => prefix + l).join("\n");

  function brief() {
    const section = (status: Status) =>
      `${status}\n` + (result!.items.filter((i) => i.status === status).map((i) => `- ${i.text}${i.quote ? ` (client: "${i.quote}")` : ""}`).join("\n") || "- None");
    return [
      "PROJECT BRIEF",
      `Original request\n"${source}"`,
      section("Confirmed"),
      section("Unclear"),
      section("Missing"),
      `Deliverables checklist\n${list(checklist, "[ ] ")}`,
      `Questions for the client\n${list(questions, "- ")}`,
    ].join("\n\n");
  }

  const blockers = result ? ["budget", "deadline", "done"].filter((k) => result.items.some((i) => (i.status === "Missing" || i.status === "Unclear") && i.text.toLowerCase().includes(k))) : [];

  const message = () => `Hi, thanks for the details. Before I send a quote, could you help me with these?\n\n${questions.split("\n").filter(Boolean).map((q, i) => `${i + 1}. ${q.replace(/ \(needed to decide[^)]*\)/i, "")}`).join("\n")}\n\nThank you!`;

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNote(`${label} copied`);
    } catch {
      setNote("Copy failed. Select the text and copy it by hand.");
    }
  }

  function clear() {
    setText("");
    setSource("");
    setResult(null);
    setChecklist("");
    setQuestions("");
    setNote("");
  }

  return (
    <main className="mx-auto max-w-6xl p-5">
      <h1 className="text-4xl font-black">BriefReady</h1>
      <p className="mb-5">From a vague client request to a brief you can prove.</p>
      <label htmlFor="request" className="font-semibold">Client request</label>
      <textarea id="request" className="mt-1 h-36 w-full" maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the message your client sent" />
      <p className="text-sm text-slate-600">Text is sent to Google Gemini, which may use it to improve its products. Do not paste confidential or personal data.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="bg-[#14213d] text-white" onClick={analyze} disabled={busy || !text.trim()}>{busy ? "Creating brief…" : "Create brief"}</button>
        <button onClick={() => setText(sample)}>Use sample request</button>
        <button onClick={clear}>Clear saved data</button>
      </div>
      <p role="status" className="my-2 font-semibold">{note}</p>

      {result && (
        <div className="mt-4 grid gap-6 md:grid-cols-[1fr_2fr]">
          <section>
            <h2>Original request</h2>
            <p className="whitespace-pre-wrap break-words rounded bg-white p-4 leading-8">{highlight(source, result.items)}</p>
          </section>
          <section className="space-y-6">
            {result.fallback && <p className="rounded border border-amber-500 p-3">The AI model did not respond, so only basic rules were applied. Try again for a full brief. {result.reason}</p>}
            <p className="rounded border-2 border-[#14213d] bg-white p-3 font-bold">
              Ready to quote? {blockers.length === 0 ? "Yes, after you review the items" : blockers.length === 1 ? "Conditional" : "No, ask first"}
              {blockers.length > 0 && <span className="block font-normal">Still open: {blockers.map((b) => (b === "done" ? "definition of done" : b)).join(", ")}</span>}
            </p>
            {(["Confirmed", "Unclear", "Missing", "Rejected"] as Status[]).filter((s) => s !== "Rejected" || result.items.some((i) => i.status === s)).map((status) => (
              <div key={status}>
                <h2>{icons[status]} {status}</h2>
                {status === "Rejected" && <p className="mb-2 text-sm">No matching proof in the request. These are left out of the copied brief.</p>}
                {result.items.map((item, i) => item.status === status && (
                  <div key={i} className="mb-2 flex flex-wrap gap-2">
                    <input aria-label={`${status} item`} className="min-w-0 flex-1 basis-60" value={item.text} onChange={(e) => update(i, { text: e.target.value })} />
                    <select aria-label="Status" value={item.status} onChange={(e) => update(i, { status: e.target.value as Status })}>
                      {Object.keys(icons).map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <button aria-label="Delete item" onClick={() => remove(i)}>Delete</button>
                    {item.quote && <p className="w-full text-sm text-slate-600">Quote: “{item.quote}”</p>}
                  </div>
                ))}
                {status !== "Rejected" && <button onClick={() => add(status)}>Add item</button>}
              </div>
            ))}
            <div>
              <h2>Deliverables checklist</h2>
              <textarea aria-label="Deliverables checklist" className="h-40 w-full" value={checklist} onChange={(e) => setChecklist(e.target.value)} />
            </div>
            <div>
              <h2>Questions for the client</h2>
              <textarea aria-label="Questions for the client" className="h-48 w-full" value={questions} onChange={(e) => setQuestions(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="bg-[#14213d] text-white" onClick={() => copy(brief(), "Brief")}>Copy brief</button>
              <button onClick={() => copy(message(), "Message")}>Copy client message</button>
            </div>
            <p role="status" className="font-semibold">{note}</p>
          </section>
        </div>
      )}
    </main>
  );
}
