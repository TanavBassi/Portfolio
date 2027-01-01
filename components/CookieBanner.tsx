"use client";

import { useEffect, useState } from "react";
import type { JsonContent } from "@/lib/content/types";
import { consent, countVisit, setConsent, startIfAllowed } from "@/lib/track";

export default function CookieBanner({ content }: { content: JsonContent["cookieBanner"] }) {
  const [state, setState] = useState<"closed" | "open" | "leaving">("closed");

  useEffect(() => {
    countVisit();
    startIfAllowed();
    if (consent()) return;
    // Ask once they start scrolling, so the notice never covers the opening screen
    const onScroll = () => {
      if (scrollY < innerHeight * 0.6) return;
      removeEventListener("scroll", onScroll);
      if (!consent()) setState("open");
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  const choose = (granted: boolean, town = false) => {
    setConsent(granted, town);
    setState("leaving");
    setTimeout(() => setState("closed"), 450);
  };

  if (state === "closed") return null;
  return (
    <aside className={`consent ${state}`} aria-label="Visit counting">
      <p>{content.message} {content.policyUrl && <a href={content.policyUrl}>Privacy</a>}</p>
      <div className="actions">
        <button className="btn sun" onClick={() => choose(true)}>{content.acceptLabel}</button>
        <button className="btn line" onClick={() => choose(true, true)}>Yes, and share my town</button>
        <button className="btn line" onClick={() => choose(false)}>{content.declineLabel}</button>
      </div>
    </aside>
  );
}
