import type { Metadata } from "next";
import Link from "next/link";
import ConsentChoice from "@/components/ConsentChoice";
import { getSiteContent } from "@/lib/content/site";

export const metadata: Metadata = { title: "Privacy, Tanav Bassi" };
export const revalidate = 3600;

export default async function Privacy() {
  const { contact } = await getSiteContent();
  return (
    <main className="wrap prose">
      <h1>Privacy</h1>
      <h2>Visits</h2>
      <p>I count visits to test this site and learn from it. I don&apos;t sell or share what&apos;s recorded.</p>
      <p><strong>For everyone:</strong> one number goes up by one each day someone opens a page. Nothing about you is stored with it.</p>
      <p><strong>Only if you agree:</strong> the page you opened and when, the site you came from, your device, browser, screen size and language, how long the page was in front of you, and which links and buttons you clicked. Your city and state are guessed from your internet connection, so they&apos;re approximate. If you also choose to share your town, your browser asks you first; your position is rounded to about a kilometre, looked up once with OpenStreetMap, and only the town and state are kept. A random ID in a cookie tells repeat visits apart.</p>
      <p><strong>Never:</strong> your name, email, phone number, exact location or other tabs. Your IP address isn&apos;t stored.</p>
      <p>A cookie remembers your answer for a year. You can change it here whenever you like:</p>
      <ConsentChoice />
      <h2>Messages</h2>
      <p>When you use the contact form, your name, email address and message are saved so I can reply. To have them deleted, write to <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
      <p><Link href="/">Back to the site</Link></p>
    </main>
  );
}
