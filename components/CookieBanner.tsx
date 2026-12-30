"use client";

import { useEffect, useState } from "react";
import type { JsonContent } from "@/lib/content/types";

const YEAR = 365 * 24 * 60 * 60;
const read = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1];
const write = (name: string, value: string) => {
  document.cookie = `${name}=${value}; max-age=${YEAR}; path=/; SameSite=Lax`;
};

/** Counts this visit. Only runs after the visitor has agreed. */
function track() {
  let sessionId = read("sessionId");
  if (!sessionId) write("sessionId", (sessionId = crypto.randomUUID()));
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: location.pathname, referrer: document.referrer || null, sessionId }),
    keepalive: true,
  }).catch(() => {});
}

export default function CookieBanner({ content }: { content: JsonContent["cookieBanner"] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const consent = read("consent");
    if (consent === "granted") track();
    if (consent) return;
    // Ask once they start scrolling, so the notice never covers the opening screen
    const onScroll = () => {
      if (scrollY < innerHeight * 0.6) return;
      removeEventListener("scroll", onScroll);
      setOpen(true);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  const choose = (granted: boolean) => {
    write("consent", granted ? "granted" : "denied");
    if (granted) track();
    setOpen(false);
  };

  if (!open) return null;
  return (
    <aside className="consent" aria-label="Visit counting">
      <p>{content.message} {content.policyUrl && <a href={content.policyUrl}>Privacy</a>}</p>
      <div className="actions">
        <button className="btn sun" onClick={() => choose(true)}>{content.acceptLabel}</button>
        <button className="btn line" onClick={() => choose(false)}>{content.declineLabel}</button>
      </div>
    </aside>
  );
}
