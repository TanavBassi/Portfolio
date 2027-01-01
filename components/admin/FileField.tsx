"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";

/** A file address, with a button that uploads a new file and fills the address in. */
export default function FileField({
  value,
  onChange,
  folder,
  kind = "image",
}: {
  value: string;
  onChange: (url: string) => void;
  folder: string;
  kind?: "image" | "pdf";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File) {
    setUploading(true);
    setError("");
    const body = new FormData();
    body.append("file", file);
    body.append("folder", folder);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "The upload failed. Files must be under 4 MB.");
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The upload failed.");
    }
    setUploading(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="File address"
          placeholder="Upload a file, or paste a link"
          className="flex-1 min-w-0 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
        />
        {value && kind === "image" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="size-10 shrink-0 rounded-md border border-white/10 object-cover" />
        )}
        {value && kind === "pdf" && (
          <a href={value} target="_blank" rel="noreferrer" className="text-sm text-teal-400 hover:underline">Open</a>
        )}
      </div>
      <input
        ref={input}
        type="file"
        aria-label="Choose a file"
        accept={kind === "pdf" ? "application/pdf" : "image/png,image/jpeg,image/webp"}
        className="hidden"
        onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={uploading}
        className="self-start flex items-center gap-1.5 text-sm text-white/80 hover:text-white border border-white/10 rounded-md px-3 py-1.5 transition-colors disabled:opacity-50"
      >
        <Upload size={14} />
        {uploading ? "Uploading…" : kind === "pdf" ? "Upload PDF" : "Upload image"}
      </button>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
