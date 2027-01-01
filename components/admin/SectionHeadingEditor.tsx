"use client";

import { useState } from "react";
import type { JsonSectionKey } from "@/lib/content/registry";

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";

export default function SectionHeadingEditor({
  section,
  initialHeading,
  initialSubtitle,
  initialNote,
  subtitleLabel = "Subtitle (optional)",
}: {
  section: JsonSectionKey;
  initialHeading: string;
  initialSubtitle: string;
  /** Only sections with a note pass this */
  initialNote?: string;
  subtitleLabel?: string;
}) {
  const [heading, setHeading] = useState(initialHeading);
  const [subtitle, setSubtitle] = useState(initialSubtitle);
  const [note, setNote] = useState(initialNote);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function handleSave() {
    setStatus("saving");
    const res = await fetch(`/api/content/${section}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ heading, subtitle, note }),
    });
    setStatus(res.ok ? "saved" : "error");
    if (res.ok) setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <div className="flex flex-col gap-3 max-w-xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Heading
          <input
            type="text"
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          {subtitleLabel}
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>
      {note !== undefined && (
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Note on each of the smaller projects (leave empty to hide it)
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
        </label>
      )}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={status === "saving"}
          className="self-start rounded-md bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary/80 transition-colors disabled:opacity-50"
        >
          {status === "saving" ? "Saving…" : "Save"}
        </button>
        {status === "saved" && <span className="text-sm text-teal-400">Saved</span>}
        {status === "error" && <span className="text-sm text-red-400">Failed</span>}
      </div>
    </div>
  );
}
