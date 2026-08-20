"use client";

import { useState } from "react";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";

type NavItem = { href: string; label: string; visible: boolean };
type HireMeButton = { visible: boolean; label: string; href: string };

export type NavbarData = {
  logoText: string;
  items: NavItem[];
  hireMeButton: HireMeButton;
};

const ITEM_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "href", label: "Link (# or /path)", type: "text" },
  { name: "visible", label: "Visible", type: "boolean" },
];

export default function NavbarEditor({ initialData }: { initialData: NavbarData }) {
  const [data, setData] = useState<NavbarData>(initialData);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/content/navbar", {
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
    <div className="flex flex-col gap-10 max-w-3xl">
      <label className="flex flex-col gap-1 text-sm text-white/80 max-w-xs">
        Logo text
        <input
          type="text"
          value={data.logoText}
          onChange={(e) => setData({ ...data, logoText: e.target.value })}
          className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
        />
      </label>

      <ArrayTableField
        title="Nav links"
        fields={ITEM_FIELDS}
        columns={["label", "href", "visible"]}
        value={data.items}
        onChange={(items) => setData({ ...data, items: items as NavItem[] })}
      />

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-medium text-white/70">Hire Me button</h3>
        <div className="rounded-lg border border-white/10 p-4 flex flex-col gap-4 max-w-sm">
          <label className="flex flex-col gap-1 text-sm text-white/80">
            Label
            <input
              type="text"
              value={data.hireMeButton.label}
              onChange={(e) =>
                setData({
                  ...data,
                  hireMeButton: { ...data.hireMeButton, label: e.target.value },
                })
              }
              className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-white/80">
            Link
            <input
              type="text"
              value={data.hireMeButton.href}
              onChange={(e) =>
                setData({
                  ...data,
                  hireMeButton: { ...data.hireMeButton, href: e.target.value },
                })
              }
              className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-white/80">
            Visible
            <select
              value={String(data.hireMeButton.visible)}
              onChange={(e) =>
                setData({
                  ...data,
                  hireMeButton: { ...data.hireMeButton, visible: e.target.value === "true" },
                })
              }
              className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </label>
        </div>
      </div>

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
