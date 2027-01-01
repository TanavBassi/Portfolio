"use client";

import { useState } from "react";
import FileField from "@/components/admin/FileField";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";

type CtaButton = { label: string; href: string; visible: boolean; style: "default" | "outline" };

export type HeroData = {
  name: string;
  roles: string[];
  description: string;
  pathText: string;
  image: string | null;
  ctaButtons: CtaButton[];
};

const CTA_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "href", label: "Link", type: "text" },
  { name: "style", label: "Style", type: "select", options: ["default", "outline"] },
  { name: "visible", label: "Visible", type: "boolean" },
];

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";

export default function HeroEditor({ initialData }: { initialData: HeroData }) {
  const [data, setData] = useState<HeroData>(initialData);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/content/hero", {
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Name (the first word is the giant title)
          <input
            type="text"
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Role
          <input
            type="text"
            value={data.roles[0] ?? ""}
            onChange={(e) => setData({ ...data, roles: [e.target.value] })}
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Description
        <textarea
          value={data.description}
          onChange={(e) => setData({ ...data, description: e.target.value })}
          rows={3}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Moving words behind the AI section (leave empty to hide them)
        <input
          type="text"
          value={data.pathText}
          onChange={(e) => setData({ ...data, pathText: e.target.value })}
          className={inputClass}
        />
      </label>

      <div className="flex flex-col gap-1 text-sm text-white/80">
        Portrait in the About section (leave empty for your drawing, whose head follows the cursor)
        <FileField value={data.image ?? ""} onChange={(url) => setData({ ...data, image: url || null })} folder="hero" />
        <span className="text-xs text-white/60">A PNG or WebP with a transparent background looks best.</span>
      </div>

      <ArrayTableField
        title="Buttons"
        fields={CTA_FIELDS}
        columns={["label", "href", "style", "visible"]}
        value={data.ctaButtons}
        onChange={(ctaButtons) => setData({ ...data, ctaButtons: ctaButtons as CtaButton[] })}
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
