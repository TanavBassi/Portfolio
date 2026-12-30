"use client";

import { useState } from "react";

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";

export default function ResumeFileEditor({
  initialHeading,
  initialUrl,
}: {
  initialHeading: string;
  initialUrl: string | null;
}) {
  const [heading, setHeading] = useState(initialHeading);
  const [url, setUrl] = useState(initialUrl ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function handleSave() {
    setStatus("saving");
    const res = await fetch("/api/content/resumeFile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ heading, url: url || null }),
    });
    setStatus(res.ok ? "saved" : "error");
    if (res.ok) setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <div className="flex flex-col gap-3 max-w-xl">
      <label className="flex flex-col gap-1 text-sm text-white/80">
        Section heading
        <input
          type="text"
          value={heading}
          onChange={(e) => setHeading(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-white/80">
        CV file URL
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…/resume.pdf"
            className={`flex-1 ${inputClass}`}
          />
          <button
            onClick={handleSave}
            disabled={status === "saving"}
            className="rounded-md bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary/80 transition-colors disabled:opacity-50"
          >
            {status === "saving" ? "Saving…" : "Save"}
          </button>
          {status === "saved" && <span className="text-sm text-teal-400 shrink-0">Saved</span>}
        </div>
      </label>
    </div>
  );
}
