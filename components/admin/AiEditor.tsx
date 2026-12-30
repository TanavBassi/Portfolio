"use client";

import { useState } from "react";
import type { JsonContent } from "@/lib/content/types";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";

type Point = JsonContent["ai"]["points"][number];

const POINT_FIELDS: ArrayFieldDef[] = [
  { name: "area", label: "Title", type: "text" },
  { name: "text", label: "Text", type: "textarea" },
];

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";

export default function AiEditor({ initialData }: { initialData: JsonContent["ai"] }) {
  const [data, setData] = useState<JsonContent["ai"]>(initialData);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/content/ai", {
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
        Heading
        <input type="text" value={data.heading} onChange={(e) => setData({ ...data, heading: e.target.value })} className={inputClass} />
      </label>

      <ArrayTableField
        title="Points"
        fields={POINT_FIELDS}
        columns={["area"]}
        value={data.points}
        onChange={(points) => setData({ ...data, points: points as Point[] })}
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
