"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";
import { LAYOUTS, PLACES, slug, type CustomSection, type SectionItem } from "@/lib/content/types";

export type SectionRow = CustomSection & { id: string; visible: boolean; order: number };
type Draft = Omit<SectionRow, "id"> & { id?: string };

const LAYOUT_INFO: Record<CustomSection["layout"], string> = {
  timeline: "Timeline: dates on a line, for a journey",
  steps: "Steps: a numbered climb, for how you do something",
  cards: "Cards: a grid, with optional pictures",
  list: "List: title on the left, text on the right",
};
const PLACE_INFO: Record<CustomSection["place"], string> = {
  work: "After Projects",
  experience: "After Experience",
  ai: "After AI work",
  skills: "After Skills",
  education: "After Education",
  certificates: "After Certificates",
};
const ITEM_FIELDS: ArrayFieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "label", label: "Date or short label (optional)", type: "text" },
  { name: "text", label: "Text", type: "textarea" },
  { name: "image", label: "Picture (optional)", type: "image" },
  { name: "link", label: "Link (optional)", type: "text" },
];

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";
const labelClass = "flex flex-col gap-1 text-sm text-white/80";
const buttonClass =
  "rounded-md border border-white/10 text-sm text-white/80 px-4 py-2 hover:bg-white/5 transition-colors disabled:opacity-40";
const primaryClass =
  "rounded-md bg-primary text-primary-foreground text-sm font-medium px-5 py-2 hover:bg-primary/80 transition-colors disabled:opacity-50";

async function send(method: "PUT" | "DELETE", body: unknown) {
  const res = await fetch("/api/content/sections", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(data?.error ?? "Not saved. Check your connection and try again.");
  return data;
}

export default function SectionsEditor({ initialRows }: { initialRows: SectionRow[] }) {
  const [rows, setRows] = useState(initialRows);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Shown in the order they appear on the site
  const sorted = [...rows].sort((a, b) => PLACES.indexOf(a.place) - PLACES.indexOf(b.place) || a.order - b.order);
  const neighbour = (i: number, by: number) => (sorted[i + by]?.place === sorted[i].place ? sorted[i + by] : undefined);

  async function run(job: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Not saved. Try again.");
    }
    setBusy(false);
  }

  const save = () =>
    run(async () => {
      const saved: SectionRow = await send("PUT", draft);
      setRows((all) => [...all.filter((r) => r.id !== saved.id), saved]);
      setDraft(null);
    });

  const toggle = (row: SectionRow) =>
    run(async () => {
      const saved: SectionRow = await send("PUT", { ...row, visible: !row.visible });
      setRows((all) => all.map((r) => (r.id === saved.id ? saved : r)));
    });

  const remove = (row: SectionRow) => {
    if (!confirm(`Delete "${row.title}" and everything in it?`)) return;
    return run(async () => {
      await send("DELETE", { id: row.id });
      setRows((all) => all.filter((r) => r.id !== row.id));
    });
  };

  const move = (i: number, by: number) =>
    run(async () => {
      const group = sorted.filter((r) => r.place === sorted[i].place);
      const at = group.indexOf(sorted[i]);
      [group[at], group[at + by]] = [group[at + by], group[at]];
      const changed = group.map((r, order) => ({ ...r, order })).filter((r) => rows.find((o) => o.id === r.id)?.order !== r.order);
      for (const r of changed) await send("PUT", r);
      setRows((all) => all.map((r) => changed.find((c) => c.id === r.id) ?? r));
    });

  if (draft) {
    const set = (part: Partial<Draft>) => setDraft({ ...draft, ...part });
    return (
      <div className="flex flex-col gap-6 max-w-3xl">
        <label className={labelClass}>
          Section title
          <input type="text" value={draft.title} onChange={(e) => set({ title: e.target.value })} className={inputClass} />
          {draft.title && <span className="text-xs text-white/60">To link to it from the menu, use #{slug(draft.title)}</span>}
        </label>
        <label className={labelClass}>
          Introduction (optional)
          <textarea rows={3} value={draft.intro} onChange={(e) => set({ intro: e.target.value })} className={inputClass} />
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className={labelClass}>
            How it looks
            <select value={draft.layout} onChange={(e) => set({ layout: e.target.value as Draft["layout"] })} className={inputClass}>
              {LAYOUTS.map((l) => <option key={l} value={l}>{LAYOUT_INFO[l]}</option>)}
            </select>
          </label>
          <label className={labelClass}>
            Where it goes
            <select value={draft.place} onChange={(e) => set({ place: e.target.value as Draft["place"] })} className={inputClass}>
              {PLACES.map((p) => <option key={p} value={p}>{PLACE_INFO[p]}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-6 text-sm text-white/80">
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.visible} onChange={(e) => set({ visible: e.target.checked })} /> Show on the site</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.band} onChange={(e) => set({ band: e.target.checked })} /> Green background</label>
        </div>
        <ArrayTableField title="Entries" fields={ITEM_FIELDS} columns={["title", "label"]} value={draft.items} onChange={(items) => set({ items: items as SectionItem[] })} />
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <div className="flex gap-3">
          <button type="button" onClick={save} disabled={busy} className={primaryClass}>{busy ? "Saving…" : "Save section"}</button>
          <button type="button" onClick={() => { setDraft(null); setError(""); }} className={buttonClass}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <button
        type="button"
        onClick={() => setDraft({ title: "", intro: "", layout: "cards", place: "work", band: false, visible: true, order: rows.length, items: [] })}
        className={`self-start flex items-center gap-1.5 ${primaryClass}`}
      >
        <Plus size={16} /> Add section
      </button>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {sorted.length === 0 && <p className="text-sm text-white/60">No sections yet.</p>}
      <ul className="rounded-lg border border-white/10 divide-y divide-white/10">
        {sorted.map((row, i) => (
          <li key={row.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="flex-1 min-w-52">
              <p className="font-medium text-white">{row.title}{!row.visible && <span className="text-white/60 font-normal"> (hidden)</span>}</p>
              <p className="text-sm text-white/60">{PLACE_INFO[row.place]}, {row.layout}, {row.items.length} {row.items.length === 1 ? "entry" : "entries"}</p>
            </div>
            <button type="button" aria-label={`Move ${row.title} up`} disabled={busy || !neighbour(i, -1)} onClick={() => move(i, -1)} className={buttonClass}><ArrowUp size={16} /></button>
            <button type="button" aria-label={`Move ${row.title} down`} disabled={busy || !neighbour(i, 1)} onClick={() => move(i, 1)} className={buttonClass}><ArrowDown size={16} /></button>
            <button type="button" disabled={busy} onClick={() => toggle(row)} className={buttonClass}>{row.visible ? "Hide" : "Show"}</button>
            <button type="button" disabled={busy} onClick={() => setDraft(row)} className={buttonClass}>Edit</button>
            <button type="button" disabled={busy} onClick={() => remove(row)} className={`${buttonClass} hover:text-red-400`}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
