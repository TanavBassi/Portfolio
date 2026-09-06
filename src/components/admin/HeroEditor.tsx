"use client";

import { useState } from "react";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";
import StringListField from "@/components/admin/StringListField";

type CtaButton = { label: string; href: string; visible: boolean; style: "default" | "outline" };
type Stat = { label: string; value: string };

export type HeroData = {
  greeting: string;
  name: string;
  roles: string[];
  description: string;
  image: string | null;
  ctaButtons: CtaButton[];
  badgeText: string;
  badgeVisible: boolean;
  stats: Stat[];
  codeSnippet: string;
};

const CTA_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "href", label: "Link", type: "text" },
  { name: "style", label: "Style", type: "select", options: ["default", "outline"] },
  { name: "visible", label: "Visible", type: "boolean" },
];

const STAT_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "value", label: "Value", type: "text" },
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
          Greeting
          <input
            type="text"
            value={data.greeting}
            onChange={(e) => setData({ ...data, greeting: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Name
          <input
            type="text"
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Badge text
          <input
            type="text"
            value={data.badgeText}
            onChange={(e) => setData({ ...data, badgeText: e.target.value })}
            placeholder="Open to work — freelance & full-time"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Badge visible
          <select
            value={String(data.badgeVisible)}
            onChange={(e) => setData({ ...data, badgeVisible: e.target.value === "true" })}
            className={inputClass}
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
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
        Photo / animation image URL
        <input
          type="text"
          value={data.image ?? ""}
          onChange={(e) => setData({ ...data, image: e.target.value || null })}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Code snippet (shown in the hero&apos;s code-window panel)
        <textarea
          value={data.codeSnippet}
          onChange={(e) => setData({ ...data, codeSnippet: e.target.value })}
          rows={6}
          spellCheck={false}
          className={`${inputClass} font-mono text-xs`}
        />
      </label>

      <StringListField
        label="Typewriter roles"
        value={data.roles}
        onChange={(roles) => setData({ ...data, roles })}
      />

      <ArrayTableField
        title="Stats row"
        fields={STAT_FIELDS}
        columns={["label", "value"]}
        value={data.stats}
        onChange={(stats) => setData({ ...data, stats: stats as Stat[] })}
      />

      <ArrayTableField
        title="CTA buttons"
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
