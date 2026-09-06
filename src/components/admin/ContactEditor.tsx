"use client";

import { useState } from "react";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";

type Social = { platform: string; icon: string; url: string; visible: boolean; description: string };

export type ContactData = {
  heading: string;
  subtitle: string;
  email: string;
  phone: string;
  location: string;
  socials: Social[];
};

const SOCIAL_FIELDS: ArrayFieldDef[] = [
  { name: "platform", label: "Platform", type: "text" },
  { name: "icon", label: "Icon (lucide name)", type: "text" },
  { name: "url", label: "URL", type: "text" },
  { name: "description", label: "One-line description", type: "text" },
  { name: "visible", label: "Visible", type: "boolean" },
];

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";

export default function ContactEditor({ initialData }: { initialData: ContactData }) {
  const [data, setData] = useState<ContactData>(initialData);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/content/contact", {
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
          Heading
          <input
            type="text"
            value={data.heading}
            onChange={(e) => setData({ ...data, heading: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Subtitle
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => setData({ ...data, subtitle: e.target.value })}
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Email
          <input
            type="email"
            value={data.email}
            onChange={(e) => setData({ ...data, email: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Phone
          <input
            type="text"
            value={data.phone}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Location
          <input
            type="text"
            value={data.location}
            onChange={(e) => setData({ ...data, location: e.target.value })}
            className={inputClass}
          />
        </label>
      </div>

      <ArrayTableField
        title="Social / contact links"
        fields={SOCIAL_FIELDS}
        columns={["platform", "url", "visible"]}
        value={data.socials}
        onChange={(socials) => setData({ ...data, socials: socials as Social[] })}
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
