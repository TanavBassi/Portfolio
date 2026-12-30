import type { Metadata } from "next";
import Link from "next/link";
import { getSiteContent } from "@/lib/content/site";

export const metadata: Metadata = { title: "Privacy, Tanav Bassi" };
export const revalidate = 3600;

export default async function Privacy() {
  const { contact } = await getSiteContent();
  return (
    <main className="wrap prose">
      <h1>Privacy</h1>
      <h2>Visits</h2>
      <p>If you agree, this site records the page you opened, the site you came from, your type of device and your country. A random ID in a cookie tells repeat visits apart. Your name and IP address are not stored.</p>
      <p>If you say no, nothing is recorded. One cookie remembers your answer for a year.</p>
      <h2>Messages</h2>
      <p>When you use the contact form, your name, email address and message are saved so I can reply. To have them deleted, write to <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
      <p><Link href="/">Back to the site</Link></p>
    </main>
  );
}
