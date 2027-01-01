"use client";

import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Something went wrong. Try again.");
      }

      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-xl border border-teal-400/30 bg-teal-400/10 p-6 text-teal-300 font-body">
        Thanks — your message is in. I&apos;ll get back to you soon.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          name="name"
          type="text"
          placeholder="Your Name"
          required
          className="rounded-[10px] border border-white/10 bg-[#111] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-white/35 font-body placeholder:text-white/25"
        />
        <input
          name="email"
          type="email"
          placeholder="Your Email"
          required
          className="rounded-[10px] border border-white/10 bg-[#111] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-white/35 font-body placeholder:text-white/25"
        />
      </div>
      <textarea
        name="message"
        placeholder="Your Message"
        required
        rows={5}
        className="rounded-[10px] border border-white/10 bg-[#111] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-white/35 font-body placeholder:text-white/25 resize-none"
      />

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={status === "sending"}
        className="self-start rounded-full bg-white text-black text-sm font-semibold px-7 py-3 transition-[transform,box-shadow] hover:scale-[1.03] hover:shadow-[0_8px_32px_rgba(255,255,255,0.18)] disabled:opacity-50 disabled:hover:scale-100"
      >
        {status === "sending" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
