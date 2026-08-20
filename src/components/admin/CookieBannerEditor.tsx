"use client";

import { useState } from "react";

export type CookieBannerData = {
  message: string;
  acceptLabel: string;
  declineLabel: string;
  policyUrl: string;
};

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";

export default function CookieBannerEditor({ initialData }: { initialData: CookieBannerData }) {
  const [data, setData] = useState<CookieBannerData>(initialData);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/content/cookieBanner", {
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
    <div className="flex flex-col gap-6 max-w-xl">
      <label className="flex flex-col gap-1 text-sm text-white/80">
        Message
        <textarea
          value={data.message}
          onChange={(e) => setData({ ...data, message: e.target.value })}
          rows={3}
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Accept button label
          <input
            type="text"
            value={data.acceptLabel}
            onChange={(e) => setData({ ...data, acceptLabel: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Decline button label
          <input
            type="text"
            value={data.declineLabel}
            onChange={(e) => setData({ ...data, declineLabel: e.target.value })}
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Policy link
        <input
          type="text"
          value={data.policyUrl}
          onChange={(e) => setData({ ...data, policyUrl: e.target.value })}
          className={inputClass}
        />
      </label>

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
