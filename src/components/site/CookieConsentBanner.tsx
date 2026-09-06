"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type CookieBannerContent = {
  message: string;
  acceptLabel: string;
  declineLabel: string;
  policyUrl: string;
};

const CONSENT_COOKIE = "consent";
const SESSION_COOKIE = "sessionId";

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

export default function CookieConsentBanner({ content }: { content: CookieBannerContent | null }) {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  // Show the banner once, on first mount, if no decision has been made yet.
  // document.cookie doesn't exist during SSR, so this can only be read
  // client-side after mount — there's no subscription API for cookies to
  // synchronize against instead, so a one-time setState here is correct.
  useEffect(() => {
    if (!content) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!getCookie(CONSENT_COOKIE)) setVisible(true);
  }, [content]);

  // Fire a pageview on every route change, but only once consent is granted.
  useEffect(() => {
    if (getCookie(CONSENT_COOKIE) !== "granted") return;

    let sessionId = getCookie(SESSION_COOKIE);
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      setCookie(SESSION_COOKIE, sessionId, 365);
    }

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || null,
        sessionId,
      }),
      keepalive: true,
    }).catch(() => {
      // Tracking is best-effort — a failed beacon should never affect the visitor.
    });
  }, [pathname]);

  function accept() {
    setCookie(CONSENT_COOKIE, "granted", 365);
    if (!getCookie(SESSION_COOKIE)) setCookie(SESSION_COOKIE, crypto.randomUUID(), 365);
    setVisible(false);
    // Trigger the tracking effect immediately for the current page.
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || null,
        sessionId: getCookie(SESSION_COOKIE),
      }),
      keepalive: true,
    }).catch(() => {});
  }

  function decline() {
    setCookie(CONSENT_COOKIE, "denied", 365);
    setVisible(false);
  }

  if (!visible || !content) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4">
      <div className="mx-auto max-w-3xl rounded-xl border border-white/10 bg-taupe-800/95 backdrop-blur px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-xl">
        <p className="text-xs text-white/70 font-body flex-1">
          {content.message}{" "}
          <a href={content.policyUrl} className="underline text-teal-400 hover:text-teal-300">
            Learn more
          </a>
        </p>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={decline}
            className="text-xs font-body text-white/60 border border-white/10 rounded-md px-4 py-2 hover:bg-white/5 transition-colors"
          >
            {content.declineLabel}
          </button>
          <button
            onClick={accept}
            className="text-xs font-body text-primary-foreground bg-primary rounded-md px-4 py-2 hover:bg-primary/80 transition-colors"
          >
            {content.acceptLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
