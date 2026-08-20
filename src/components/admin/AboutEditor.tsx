"use client";

import { useState } from "react";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";

type Badge = { label: string; icon: string };
type Stat = { label: string; value: string };

export type AboutData = {
  heading: string;
  bio: string;
  image: string | null;
  signatureImage: string | null;
  badges: Badge[];
  stats: Stat[];
};

const BADGE_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "icon", label: "Icon (lucide name)", type: "text" },
];

const STAT_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "value", label: "Value", type: "text" },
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
        Heading
        <input
          type="text"
          value={data.heading}
          onChange={(e) => setData({ ...data, heading: e.target.value })}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Bio
        <textarea
          value={data.bio}
          onChange={(e) => setData({ ...data, bio: e.target.value })}
          rows={4}
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Photo URL
          <input
            type="text"
            value={data.image ?? ""}
            onChange={(e) => setData({ ...data, image: e.target.value || null })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Signature image URL
          <input
            type="text"
            value={data.signatureImage ?? ""}
            onChange={(e) => setData({ ...data, signatureImage: e.target.value || null })}
            className={inputClass}
          />
        </label>
      </div>

      <ArrayTableField
        title="Badges"
        fields={BADGE_FIELDS}
        columns={["label", "icon"]}
        value={data.badges}
        onChange={(badges) => setData({ ...data, badges: badges as Badge[] })}
      />

      <ArrayTableField
        title="Stats"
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
