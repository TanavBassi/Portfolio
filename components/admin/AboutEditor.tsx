"use client";

import { useState } from "react";
import FileField from "@/components/admin/FileField";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";

type Stat = { label: string; value: string };

export type AboutData = {
  statement: string;
  focus: { title: string; text: string }[];
  bio: string;
  image: string | null;
  stats: Stat[];
};

const STAT_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "value", label: "Value", type: "text" },
];

const FOCUS_FIELDS: ArrayFieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "text", label: "Text", type: "textarea" },
];

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";

export default function AboutEditor({ initialData }: { initialData: AboutData }) {
  const [data, setData] = useState<AboutData>(initialData);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/content/about", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setStatus("error");
      setError(body?.error ?? "Save failed.");
      return;
    }

    setStatus("saved");
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <div className="flex flex-col gap-8 max-w-2xl">
      <label className="flex flex-col gap-1 text-sm text-white/80">
        Large sentence that lights up as people scroll
        <textarea value={data.statement} onChange={(e) => setData({ ...data, statement: e.target.value })} rows={3} className={inputClass} />
      </label>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Short introduction, under the large sentence
        <textarea
          value={data.bio}
          onChange={(e) => setData({ ...data, bio: e.target.value })}
          rows={4}
          className={inputClass}
        />
      </label>

      <div className="flex flex-col gap-1 text-sm text-white/80">
        Photo next to Education
        <FileField value={data.image ?? ""} onChange={(url) => setData({ ...data, image: url || null })} folder="about" />
      </div>

      <ArrayTableField
        title="What you focus on"
        fields={FOCUS_FIELDS}
        columns={["title"]}
        value={data.focus}
        onChange={(focus) => setData({ ...data, focus: focus as AboutData["focus"] })}
      />

      <ArrayTableField
        title="Facts"
        fields={STAT_FIELDS}
        columns={["label", "value"]}
        value={data.stats}
        onChange={(stats) => setData({ ...data, stats: stats as Stat[] })}
      />

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={status === "saving"}
          className="self-start rounded-md bg-primary text-primary-foreground text-sm font-medium px-5 py-2 hover:bg-primary/80 transition-colors disabled:opacity-50"
        >
          {status === "saving" ? "Saving…" : "Save"}
        </button>
        {status === "saved" && <span className="text-sm text-teal-400">Saved</span>}
      </div>
    </div>
  );
}
