# Portfolio Figma Redesign + CMS Coverage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reskin the public portfolio to match the Figma reference (dark/bold-grotesk visual system, particle hero, marquee skills, sticky-stacking project cards, alternating journey timeline, new Certificates section) while keeping every new field admin-editable.

**Architecture:** Extend the existing content architecture (`SectionContent` JSON rows + dedicated Prisma tables, dispatched through `src/lib/content/registry.ts` and the single `src/app/api/content/[section]/route.ts` route) rather than introducing a new pattern. New collections (Certificates) follow the exact CRUD shape already used by Projects/Journey (`SectionTableEditor` + `FieldDef[]`).

**Tech Stack:** Next.js 16 (App Router), React 19, Prisma 7, Tailwind v4, GSAP 3 (+ ScrollTrigger) — already a dependency, Lenis — already a dependency. No new npm packages.

**Spec:** `docs/superpowers/specs/2026-09-06-portfolio-figma-redesign-design.md`

## Global Constraints

- No new npm dependencies — GSAP/ScrollTrigger and plain canvas/CSS cover every animation need.
- All Prisma changes are additive (new nullable/defaulted columns + one new table) — no destructive migration, no backfill script.
- Every new visual field must be admin-editable — no hardcoded content that used to be a CMS field.
- This repo has no automated test framework (no jest/vitest/playwright in `package.json`). Verification per task is `npm run build` (type-check + build) plus the manual/browser check described in the task — not literal `pytest`-style TDD.
- Before writing code in a file whose conventions are unfamiliar, check `node_modules/next/dist/docs/` per `AGENTS.md`. The App Router conventions already used throughout this repo (server components by default, `"use client"` boundaries, `next/font/google`, Route Handlers) were confirmed against the shipped docs during planning — no surprises found.
- Never fabricate professional facts (employers, credentials, credential IDs). Where seed data needs new descriptive fields, either leave them empty for the user to fill in via admin, or derive wording directly from data the user already seeded (no invented claims).
- Match existing code style: Tailwind utility classes inline, `font-heading`/`font-body`/`font-mono` tokens, `white/10` border convention, `readSection`/`writeSection` for all content access, no direct `prisma` calls from components.

---

### Task 1: Visual tokens — fonts, palette, shared CSS

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/global.css`

**Interfaces:**
- Produces: `--font-heading` now resolves to Space Grotesk (bold/black weights) instead of Playfair. New Tailwind color tokens `accent-blue`, `accent-purple`, `accent-pink`, `accent-orange`, `accent-teal`, `accent-amber` (hex values below) usable as `bg-accent-pink/10`, `text-accent-purple`, etc. New CSS classes `.marquee-row`, `.marquee-track`, `.marquee-track-reverse`, `.reveal` available globally.
- Consumes: nothing (foundational task).

- [ ] **Step 1: Swap Playfair for Space Grotesk in the font setup**

In `src/app/layout.tsx`, replace the `Playfair_Display` import/usage with `Space_Grotesk`:

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Space_Grotesk, Roboto_Mono } from "next/font/google";
import "./global.css";
import { cn } from "@/lib/utils";
import { readSection } from "@/lib/content/read-write";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const hero = (await readSection("hero")) as { name?: string; description?: string } | null;
  return {
    title: hero?.name ? `${hero.name} — Portfolio` : "Portfolio",
    description: hero?.description ?? "Full stack developer portfolio.",
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        robotoMono.variable,
        spaceGrotesk.variable,
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body className="min-h-full flex flex-col bg-background">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Update design tokens and add shared animation CSS**

Replace the contents of `src/app/global.css` with:

```css
@import "tailwindcss";
@import "tw-animate-css";

:root {
    /* Neutral near-black "reference site" palette */
    --background: #0a0a0a;
    --foreground: #f5f5f5;

    --primary: #3b82f6; /* blue-500 */
    --primary-foreground: #ffffff;

    --secondary: #131313;
    --secondary-foreground: #f5f5f5;

    --muted: #161616;
    --muted-foreground: #9ca3af;

    --destructive: #ef4444;

    --border: rgba(255, 255, 255, 0.1);
    --input: rgba(255, 255, 255, 0.1);
    --ring: #3b82f6;

    /* Accent palette — used for gradients, per-project theming, and
       the journey timeline's cycling dot colors. */
    --accent-blue: #3b82f6;
    --accent-purple: #a855f7;
    --accent-pink: #ec4899;
    --accent-orange: #f97316;
    --accent-teal: #14b8a6;
    --accent-amber: #f59e0b;
}

/* Tailwind CSS v4 directive */
/* stylelint-disable-next-line at-rule-no-unknown */
@theme inline {
    --font-heading: var(--font-space-grotesk);
    --font-subheading: var(--font-roboto-mono);
    --font-body: var(--font-sans);

    --color-background: var(--background);
    --color-foreground: var(--foreground);

    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);

    --color-secondary: var(--secondary);
    --color-secondary-foreground: var(--secondary-foreground);

    --color-muted: var(--muted);
    --color-muted-foreground: var(--muted-foreground);

    --color-destructive: var(--destructive);

    --color-border: var(--border);
    --color-input: var(--input);
    --color-ring: var(--ring);

    --color-accent-blue: var(--accent-blue);
    --color-accent-purple: var(--accent-purple);
    --color-accent-pink: var(--accent-pink);
    --color-accent-orange: var(--accent-orange);
    --color-accent-teal: var(--accent-teal);
    --color-accent-amber: var(--accent-amber);

    /* bg-taupe-900 is already used in layout.tsx / navbar.tsx */
    --color-taupe-950: #0a0a0a;
    --color-taupe-900: #0d0d0d;
    --color-taupe-800: #131313;
    --color-taupe-700: #1c1c1c;
}

/*
 * Chrome renders its own "suggest a saved credential" key icon inside
 * password fields, competing with our custom PasswordField eye toggle
 * for the same right-hand slot — and pushes its own native reveal icon
 * to the left to avoid overlapping it. Suppressing Chrome's icon here
 * leaves our custom toggle as the only control, at the right end.
 */
input[type="password"]::-webkit-credentials-auto-fill-button,
input[type="password"]::-webkit-strong-password-auto-fill-button {
    visibility: hidden;
    pointer-events: none;
    position: absolute;
    right: 0;
}

/* ── Shared motion: infinite marquee (Skills slider, hero tech ticker) ── */

@keyframes marquee {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
}

.marquee-row {
    overflow: hidden;
    -webkit-mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
    mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
}

.marquee-track {
    display: flex;
    width: max-content;
    animation: marquee 40s linear infinite;
}

.marquee-track-reverse {
    animation-direction: reverse;
}

.marquee-row:hover .marquee-track,
.marquee-row:focus-within .marquee-track {
    animation-play-state: paused;
}

/* ── Shared motion: scroll-reveal (see src/lib/scroll-reveal.ts) ── */

.reveal {
    opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
    .marquee-track {
        animation: none !important;
    }
    .reveal {
        opacity: 1 !important;
        transform: none !important;
    }
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run build`
Expected: build succeeds with no type errors (the `Space_Grotesk` import replaces `Playfair_Display` everywhere it was referenced — this is the only file that imported it).

- [ ] **Step 4: Commit**

```bash
git add src/app/layout.tsx src/app/global.css
git commit -m "feat(design): switch to neutral-black palette + Space Grotesk heading font

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 2: Scroll-reveal helper

**Files:**
- Create: `src/lib/scroll-reveal.ts`

**Interfaces:**
- Produces: `useScrollReveal<T extends HTMLElement>(options?: { y?: number; delay?: number }): React.RefObject<T | null>` — attach the returned ref to the element that should fade/slide in on scroll. No-ops under `prefers-reduced-motion: reduce`.
- Consumes: `gsap` and `gsap/ScrollTrigger` (already a dependency).

- [ ] **Step 1: Write the hook**

```ts
"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
function ensureScrollTrigger() {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

/**
 * Fades + slides an element in as it scrolls into view via GSAP
 * ScrollTrigger. Entirely inert under prefers-reduced-motion — the
 * element just renders in its final state immediately (global.css also
 * forces `.reveal { opacity: 1 }` under that media query as a belt-and-
 * braces fallback for anyone who mounts this before JS runs).
 */
export function useScrollReveal<T extends HTMLElement>(options?: { y?: number; delay?: number }) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      return;
    }

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: options?.y ?? 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay: options?.delay ?? 0,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        }
      );
    });

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: succeeds (file isn't imported anywhere yet, but must type-check standalone).

- [ ] **Step 3: Commit**

```bash
git add src/lib/scroll-reveal.ts
git commit -m "feat: add useScrollReveal GSAP ScrollTrigger helper

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 3: Prisma schema, migration, and seed data

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/<timestamp>_redesign_fields/migration.sql` (generated by `prisma migrate dev`)
- Modify: `prisma/seed.ts`

**Interfaces:**
- Produces: `Skill.proficiency: number`, `Project.{subtitle, year, status, category, keyTakeaways, icon, accentColor}`, `Experience.{era, description}`, new `Certificate` model — all consumed by later tasks' admin pages and public sections.
- Consumes: nothing new.

- [ ] **Step 1: Edit the schema**

In `prisma/schema.prisma`, update `Project`, `Experience`, `Skill`, and add `Certificate`:

```prisma
model Project {
  id           String   @id @default(uuid())
  title        String
  subtitle     String?
  description  String
  imageUrl     String
  tags         String[]
  liveUrl      String?
  repoUrl      String?
  featured     Boolean  @default(false)
  order        Int      @default(0)
  year         String   @default("")
  status       String   @default("Production")
  category     String   @default("professional") // "professional" | "personal"
  keyTakeaways String[] @default([])
  icon         String?  // emoji
  accentColor  String   @default("blue") // blue|purple|pink|orange|teal|amber
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@map("projects")
}

model Experience {
  id           String   @id @default(uuid())
  title        String
  year         String
  icon         String
  skillsGained String[]
  isLatest     Boolean  @default(false)
  order        Int      @default(0)
  era          String   @default("") // context label, e.g. "PERSONAL PROJECT"
  description  String   @default("")

  @@map("experience")
}

model Skill {
  id          String        @id @default(uuid())
  name        String
  icon        String?
  imageUrl    String?
  categoryId  String
  category    SkillCategory @relation(fields: [categoryId], references: [id])
  order       Int           @default(0)
  proficiency Int           @default(80)

  @@map("skills")
}

model Certificate {
  id           String   @id @default(uuid())
  title        String
  issuer       String
  issueDate    String   // free text, e.g. "Issued 2024"
  credentialId String?
  icon         String?  // emoji
  skills       String[] @default([])
  verifyUrl    String?
  order        Int      @default(0)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@map("certificates")
}
```

- [ ] **Step 2: Generate and apply the migration**

Run: `npm run db:migrate -- --name redesign_fields`
Expected: Prisma detects only additive changes (new columns with defaults + one new table), generates a migration, and applies it with no data-loss prompt. If it prompts about a warning unrelated to data loss, read it before confirming.

- [ ] **Step 3: Update the seed script**

In `prisma/seed.ts`:

1. Add `certificatesMeta` to the `sections` record (after `projectsMeta`):

```ts
    certificatesMeta: {
      heading: "Certificates",
      subtitle: "",
    },
```

2. Add a "Certificates" entry to `navbar.items`, right after the "Projects" entry:

```ts
        { label: "Projects", href: "#projects", visible: true },
        { label: "Certificates", href: "#certificates", visible: true },
```

3. Add per-social `description` to `contact.socials` (empty string is fine — free-text blurb the user fills in):

```ts
      socials: [
        { platform: "LinkedIn", icon: "Linkedin", url: "https://linkedin.com", visible: true, description: "" },
        { platform: "Website", icon: "Globe", url: "https://example.com", visible: true, description: "" },
        { platform: "Indeed", icon: "Briefcase", url: "https://indeed.com", visible: true, description: "" },
      ],
```

4. Add `proficiency` to each seeded skill (`prisma.skill.createMany`) — realistic-looking spread, e.g.:

```ts
        { name: "React", icon: "Atom", categoryId: categoryId("frontend"), order: 0, proficiency: 90 },
        { name: "Next.js", icon: "Code2", categoryId: categoryId("frontend"), order: 1, proficiency: 88 },
        { name: "TypeScript", icon: "FileCode", categoryId: categoryId("frontend"), order: 2, proficiency: 85 },
        { name: "React Native", icon: "Smartphone", categoryId: categoryId("mobile"), order: 0, proficiency: 82 },
        { name: "Node.js", icon: "Server", categoryId: categoryId("backend"), order: 0, proficiency: 85 },
        { name: "PostgreSQL", icon: "Database", categoryId: categoryId("database"), order: 0, proficiency: 78 },
        { name: "Git & GitHub", icon: "GitBranch", categoryId: categoryId("tools"), order: 0, proficiency: 88 },
```

5. Add `era` and `description` to each seeded `Experience` row — worded as a direct elaboration of the existing title/skillsGained, not new claims:

```ts
        {
          title: "Employee Management System",
          year: "2025",
          icon: "Users",
          skillsGained: ["React", "Node.js", "MongoDB", "Express", "JWT", "RBAC"],
          isLatest: false,
          order: 0,
          era: "PERSONAL PROJECT",
          description: "Built an employee management platform with JWT authentication and role-based access control.",
        },
        {
          title: "School Management System",
          year: "2025",
          icon: "GraduationCap",
          skillsGained: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
          isLatest: false,
          order: 1,
          era: "PERSONAL PROJECT",
          description: "Built a full-stack school management system with Next.js, Prisma, and PostgreSQL.",
        },
        {
          title: "Mini Netflix",
          year: "2025",
          icon: "Play",
          skillsGained: ["Next.js", "Tailwind CSS", "PostgreSQL", "Prisma", "Stripe"],
          isLatest: false,
          order: 2,
          era: "PERSONAL PROJECT",
          description: "Built a movie streaming platform admin panel with Stripe billing and secure auth.",
        },
        {
          title: "Guardian Flow",
          year: "2025",
          icon: "Shield",
          skillsGained: ["React Native", "Expo", "NestJS", "Socket.IO", "Push Notifications"],
          isLatest: true,
          order: 3,
          era: "PERSONAL PROJECT",
          description: "Built a real-time school pickup management app for teachers and parents.",
        },
```

6. Add the new `Project` fields to each seeded row — `keyTakeaways` left empty for the user to fill in (don't invent claims), `accentColor` cycled for visual variety:

```ts
        {
          title: "Guardian Flow",
          subtitle: "",
          description: "Real-time school pickup management app for teachers and parents.",
          imageUrl: "",
          tags: ["React Native", "NestJS", "Socket.IO"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 0,
          year: "2025",
          status: "Completed",
          category: "personal",
          keyTakeaways: [],
          icon: "🛡️",
          accentColor: "blue",
        },
        {
          title: "Mini Netflix",
          subtitle: "",
          description: "Admin panel for a movie streaming platform with secure authentication.",
          imageUrl: "",
          tags: ["Next.js", "TypeScript", "PostgreSQL"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 1,
          year: "2025",
          status: "Completed",
          category: "personal",
          keyTakeaways: [],
          icon: "🎬",
          accentColor: "purple",
        },
        {
          title: "TaskFlow",
          subtitle: "",
          description: "Productivity app for teams to manage tasks and projects.",
          imageUrl: "",
          tags: ["Next.js", "Tailwind CSS", "Node.js"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 2,
          year: "2025",
          status: "Completed",
          category: "personal",
          keyTakeaways: [],
          icon: "✅",
          accentColor: "teal",
        },
        {
          title: "ChatSphere",
          subtitle: "",
          description: "Real-time chat application with rooms and private messaging.",
          imageUrl: "",
          tags: ["React", "Socket.IO", "MongoDB"],
          liveUrl: null,
          repoUrl: null,
          featured: true,
          order: 3,
          year: "2025",
          status: "Completed",
          category: "personal",
          keyTakeaways: [],
          icon: "💬",
          accentColor: "orange",
        },
```

(No certificates are seeded — that section starts empty; the user adds real credentials via `/admin/certificates`.)

- [ ] **Step 4: Re-run the seed and verify**

Run: `npm run db:seed`
Expected: completes with no errors; existing rows are `createMany`-guarded by count checks so this only affects a fresh database. On a database that already has rows, manually confirm via `npm run db:studio` that the new columns exist with the stated defaults on existing rows.

- [ ] **Step 5: Verify the build**

Run: `npm run build`
Expected: succeeds (Prisma client was regenerated by the `postinstall`/migrate step; if types look stale run `npx prisma generate`).

- [ ] **Step 6: Commit**

```bash
git add prisma/schema.prisma prisma/migrations prisma/seed.ts
git commit -m "feat(db): add certificates model + redesign fields on project/experience/skill

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 4: Certificates registry wiring + admin page + nav link

**Files:**
- Modify: `src/lib/content/registry.ts`
- Create: `src/app/admin/(dashboard)/certificates/page.tsx`
- Modify: `src/app/admin/(dashboard)/layout.tsx`

**Interfaces:**
- Consumes: `Certificate` model (Task 3), `SectionTableEditor`/`SectionHeadingEditor` (existing).
- Produces: `"certificates"` is now a valid `TableSectionKey`, `"certificatesMeta"` a valid `JsonSectionKey` — later tasks read/write them through `readSection`/`writeSection` exactly like any other section.

- [ ] **Step 1: Register the section**

In `src/lib/content/registry.ts`:

```ts
export const JSON_SECTIONS = [
  "navbar",
  "hero",
  "about",
  "contact",
  "cookieBanner",
  "resumeFile",
  "journeyMeta",
  "techstackMeta",
  "projectsMeta",
  "certificatesMeta",
] as const;

export const TABLE_SECTIONS = [
  "projects",
  "journey",
  "techstack",
  "techstackCategories",
  "resume",
  "certificates",
] as const;
```

Add the handler (alongside the others in `tableHandlers`):

```ts
  certificates: {
    list: () => prisma.certificate.findMany({ orderBy: { order: "asc" } }),
    upsert: ({ id, ...data }) =>
      id
        ? prisma.certificate.update({ where: { id: id as string }, data: data as never })
        : prisma.certificate.create({ data: data as never }),
    remove: (id) => prisma.certificate.delete({ where: { id } }),
  },
```

- [ ] **Step 2: Add the admin page**

Create `src/app/admin/(dashboard)/certificates/page.tsx`:

```tsx
import { readSection } from "@/lib/content/read-write";
import SectionTableEditor, { type FieldDef } from "@/components/admin/SectionTableEditor";
import SectionHeadingEditor from "@/components/admin/SectionHeadingEditor";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "issuer", label: "Issuer", type: "text" },
  { name: "issueDate", label: "Issue date (free text)", type: "text" },
  { name: "credentialId", label: "Credential ID", type: "text" },
  { name: "icon", label: "Icon (emoji)", type: "text" },
  { name: "skills", label: "Skills / topics covered", type: "tags" },
  { name: "verifyUrl", label: "Verify URL", type: "text" },
  { name: "order", label: "Order", type: "number" },
];

export default async function AdminCertificatesPage() {
  const [rows, meta] = await Promise.all([
    readSection("certificates"),
    readSection("certificatesMeta"),
  ]);
  const { heading, subtitle } = (meta as { heading: string; subtitle: string } | null) ?? {
    heading: "",
    subtitle: "",
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-2xl font-bold text-white">Certificates</h1>
        <SectionHeadingEditor
          section="certificatesMeta"
          initialHeading={heading}
          initialSubtitle={subtitle}
        />
      </div>

      <SectionTableEditor
        section="certificates"
        fields={FIELDS}
        columns={["title", "issuer"]}
        initialRows={rows as { id: string }[]}
      />
    </div>
  );
}
```

- [ ] **Step 3: Add the sidebar nav link**

In `src/app/admin/(dashboard)/layout.tsx`, insert into the `"Page content"` group's `items`, right after Projects:

```ts
      { href: "/admin/projects", label: "Projects" },
      { href: "/admin/certificates", label: "Certificates" },
```

- [ ] **Step 4: Verify the build**

Run: `npm run build`
Expected: succeeds; `/admin/certificates` compiles as a route.

- [ ] **Step 5: Manual check**

Start the dev server, sign in to `/admin`, open `/admin/certificates`, add one certificate (all fields), edit it, delete it — confirms the full CRUD round-trip through `/api/content/certificates`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/content/registry.ts "src/app/admin/(dashboard)/certificates/page.tsx" "src/app/admin/(dashboard)/layout.tsx"
git commit -m "feat(admin): add Certificates CRUD page

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 5: Certificates public section + section reorder

**Files:**
- Create: `src/components/site/CertificatesSection.tsx`
- Modify: `src/app/(site)/page.tsx`

**Interfaces:**
- Consumes: `readSection("certificates")`, `readSection("certificatesMeta")` (Task 4); `useScrollReveal` (Task 2).
- Produces: `<CertificatesSection />` mounted with `id="certificates"`.

- [ ] **Step 1: Write the section**

```tsx
"use client";

import { useScrollReveal } from "@/lib/scroll-reveal";

type Certificate = {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId: string | null;
  icon: string | null;
  skills: string[];
  verifyUrl: string | null;
};

function CertificateCard({ cert }: { cert: Certificate }) {
  const ref = useScrollReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className="reveal rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3"
    >
      <span className="text-2xl">{cert.icon || "🎓"}</span>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-white/40 font-mono">
          {cert.issuer}
        </p>
        <p className="text-[11px] text-white/30 font-mono">
          {cert.issueDate}
          {cert.credentialId ? ` • ID: ${cert.credentialId}` : ""}
        </p>
      </div>
      <h3 className="font-heading font-bold text-white leading-snug">{cert.title}</h3>
      {cert.skills.length > 0 && (
        <ul className="flex flex-col gap-1 mt-1">
          {cert.skills.map((skill) => (
            <li key={skill} className="text-xs text-white/60 font-body flex items-center gap-1.5">
              <span className="text-accent-teal">✓</span> {skill}
            </li>
          ))}
        </ul>
      )}
      {cert.verifyUrl && (
        <a
          href={cert.verifyUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-accent-teal hover:underline mt-auto pt-2"
        >
          Verify Credential ↗
        </a>
      )}
    </div>
  );
}

export default function CertificatesSection({
  certificates,
  meta,
}: {
  certificates: Certificate[];
  meta: { heading: string; subtitle: string } | null;
}) {
  if (!certificates?.length || !meta) return null;

  return (
    <section id="certificates" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {certificates.map((cert) => (
          <CertificateCard key={cert.id} cert={cert} />
        ))}
      </div>
    </section>
  );
}
```

`useScrollReveal` needs `"use client"` at the module boundary, and this component reads no server data itself — it takes `certificates`/`meta` as props so the data fetch stays in the server-rendered page, matching how `ProjectsList` (Task 7) will also receive server-fetched data as props.

- [ ] **Step 2: Fetch and mount it, reordering sections to match the reference site**

Replace `src/app/(site)/page.tsx`:

```tsx
import HeroSection from "./HeroSection";
import AboutSection from "@/components/site/AboutSection";
import TechStackSection from "@/components/site/TechStackSection";
import ProjectsSection from "@/components/site/ProjectsSection";
import JourneySection from "@/components/site/JourneySection";
import CertificatesSection from "@/components/site/CertificatesSection";
import ResumeSection from "@/components/site/ResumeSection";
import ContactSection from "@/components/site/ContactSection";
import { readSection } from "@/lib/content/read-write";

export default async function Page() {
  const [certificates, certificatesMeta] = await Promise.all([
    readSection("certificates") as Promise<
      { id: string; title: string; issuer: string; issueDate: string; credentialId: string | null; icon: string | null; skills: string[]; verifyUrl: string | null }[]
    >,
    readSection("certificatesMeta") as Promise<{ heading: string; subtitle: string } | null>,
  ]);

  return (
    <>
      <HeroSection />
      <AboutSection />
      <TechStackSection />
      <ProjectsSection />
      <JourneySection />
      <CertificatesSection certificates={certificates} meta={certificatesMeta} />
      <ResumeSection />
      <ContactSection />
    </>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 4: Manual check**

With at least one certificate added via `/admin/certificates` (Task 4's manual check), load `/` and confirm the Certificates section renders between Journey and Resume, cards fade in on scroll, and the section is entirely absent (no empty gap) when there are zero certificates.

- [ ] **Step 5: Commit**

```bash
git add src/components/site/CertificatesSection.tsx "src/app/(site)/page.tsx"
git commit -m "feat(site): add public Certificates section, reorder sections to match reference

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 6: Skills — proficiency field + marquee redesign

**Files:**
- Modify: `src/app/admin/(dashboard)/techstack/page.tsx`
- Modify: `src/components/site/TechStackSection.tsx`

**Interfaces:**
- Consumes: `Skill.proficiency` (Task 3), `.marquee-row`/`.marquee-track`/`.marquee-track-reverse` CSS (Task 1).
- Produces: no new exports consumed elsewhere.

- [ ] **Step 1: Add the admin field**

In `src/app/admin/(dashboard)/techstack/page.tsx`, add to `SKILL_FIELDS` (after `imageUrl`) and to `columns`:

```ts
  const SKILL_FIELDS: FieldDef[] = [
    { name: "name", label: "Name", type: "text" },
    { name: "categoryId", label: "Category", type: "select", options: categoryOptions },
    { name: "icon", label: "Icon (lucide name, fallback)", type: "text" },
    { name: "imageUrl", label: "Logo image (overrides icon)", type: "image" },
    { name: "proficiency", label: "Proficiency % (0-100)", type: "number" },
    { name: "order", label: "Order", type: "number" },
  ];
```

```ts
          <SectionTableEditor
            section="techstack"
            fields={SKILL_FIELDS}
            columns={["name", "categoryId", "proficiency"]}
            initialRows={skills as { id: string }[]}
          />
```

- [ ] **Step 2: Rewrite the public section as a two-row marquee**

Replace `src/components/site/TechStackSection.tsx`:

```tsx
import { readSection } from "@/lib/content/read-write";
import { resolveIcon } from "@/lib/icons";

type Skill = {
  id: string;
  name: string;
  icon: string | null;
  imageUrl: string | null;
  categoryId: string;
  proficiency: number;
};

type Category = { id: string; name: string; order: number };

type TechStackMeta = { heading: string; subtitle: string };

function SkillCard({ skill, categoryName }: { skill: Skill; categoryName: string }) {
  const Icon = resolveIcon(skill.icon);
  return (
    <div className="shrink-0 w-56 rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 overflow-hidden">
          {skill.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={skill.imageUrl} alt={skill.name} className="w-full h-full object-contain p-1.5" />
          ) : (
            <Icon size={18} className="text-accent-teal" />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-white truncate">{skill.name}</p>
          <p className="text-[10px] uppercase tracking-wide text-white/40 font-mono truncate">
            {categoryName}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-accent-teal"
            style={{ width: `${Math.min(100, Math.max(0, skill.proficiency))}%` }}
          />
        </div>
        <span className="text-[11px] text-white/50 font-mono w-8 text-right">
          {skill.proficiency}%
        </span>
      </div>
    </div>
  );
}

function MarqueeRow({ skills, categories, reverse }: { skills: Skill[]; categories: Category[]; reverse?: boolean }) {
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  // Rendered twice back-to-back so the 0%->-50% keyframe loops seamlessly.
  return (
    <div className="marquee-row">
      <div className={`marquee-track gap-4 py-1 ${reverse ? "marquee-track-reverse" : ""}`}>
        {[...skills, ...skills].map((skill, i) => (
          <SkillCard key={`${skill.id}-${i}`} skill={skill} categoryName={categoryName(skill.categoryId)} />
        ))}
      </div>
    </div>
  );
}

export default async function TechStackSection() {
  const [skills, categories, meta] = await Promise.all([
    readSection("techstack") as Promise<Skill[]>,
    readSection("techstackCategories") as Promise<Category[]>,
    readSection("techstackMeta") as Promise<TechStackMeta | null>,
  ]);
  if (!skills?.length || !categories?.length || !meta) return null;

  const ordered = [...categories]
    .sort((a, b) => a.order - b.order)
    .flatMap((category) => skills.filter((s) => s.categoryId === category.id));
  const mid = Math.ceil(ordered.length / 2);
  const rowA = ordered.slice(0, mid);
  const rowB = ordered.slice(mid);

  return (
    <section id="skills" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <div className="flex flex-col gap-4">
        <MarqueeRow skills={rowA} categories={categories} />
        {rowB.length > 0 && <MarqueeRow skills={rowB} categories={categories} reverse />}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 4: Manual check**

Load `/`, confirm both marquee rows scroll continuously in opposite directions, pause on hover, and each card shows the correct proficiency bar/percentage set in `/admin/techstack`.

- [ ] **Step 5: Commit**

```bash
git add "src/app/admin/(dashboard)/techstack/page.tsx" src/components/site/TechStackSection.tsx
git commit -m "feat(site): convert Skills section to two-row infinite marquee with proficiency

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 7: Projects — admin fields + tabs/sticky-stack redesign

**Files:**
- Modify: `src/app/admin/(dashboard)/projects/page.tsx`
- Create: `src/components/site/ProjectsList.tsx` (client)
- Modify: `src/components/site/ProjectsSection.tsx`

**Interfaces:**
- Consumes: `Project.{subtitle,year,status,category,keyTakeaways,icon,accentColor}` (Task 3).
- Produces: `ProjectsSection` (server) now delegates rendering to `ProjectsList` (client), which owns the professional/personal tab state.

- [ ] **Step 1: Add the admin fields**

Replace `FIELDS` in `src/app/admin/(dashboard)/projects/page.tsx`:

```ts
const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "subtitle", label: "Subtitle (e.g. role @ company)", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "imageUrl", label: "Image URL", type: "text" },
  { name: "tags", label: "Tech stack tags", type: "tags" },
  { name: "keyTakeaways", label: "Key takeaways / skills mastered", type: "tags" },
  { name: "liveUrl", label: "Live URL", type: "text" },
  { name: "repoUrl", label: "Repo URL", type: "text" },
  { name: "year", label: "Year", type: "text" },
  { name: "status", label: "Status (e.g. Production, Completed)", type: "text" },
  {
    name: "category",
    label: "Category",
    type: "select",
    options: [
      { label: "Professional", value: "professional" },
      { label: "Personal", value: "personal" },
    ],
  },
  { name: "icon", label: "Icon (emoji)", type: "text" },
  {
    name: "accentColor",
    label: "Accent color",
    type: "select",
    options: ["blue", "purple", "pink", "orange", "teal", "amber"],
  },
  { name: "featured", label: "Featured", type: "boolean" },
  { name: "order", label: "Order", type: "number" },
];
```

And update the table's visible columns:

```tsx
      <SectionTableEditor
        section="projects"
        fields={FIELDS}
        columns={["title", "category", "featured"]}
        initialRows={rows as { id: string }[]}
      />
```

- [ ] **Step 2: Write the client tabs + sticky-stack list**

Create `src/components/site/ProjectsList.tsx`:

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";

type Project = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  tags: string[];
  keyTakeaways: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  year: string;
  status: string;
  category: string;
  icon: string | null;
  accentColor: string;
};

const ACCENT_CLASSES: Record<string, { border: string; text: string; bg: string }> = {
  blue: { border: "border-accent-blue/30", text: "text-accent-blue", bg: "bg-accent-blue/10" },
  purple: { border: "border-accent-purple/30", text: "text-accent-purple", bg: "bg-accent-purple/10" },
  pink: { border: "border-accent-pink/30", text: "text-accent-pink", bg: "bg-accent-pink/10" },
  orange: { border: "border-accent-orange/30", text: "text-accent-orange", bg: "bg-accent-orange/10" },
  teal: { border: "border-accent-teal/30", text: "text-accent-teal", bg: "bg-accent-teal/10" },
  amber: { border: "border-accent-amber/30", text: "text-accent-amber", bg: "bg-accent-amber/10" },
};

function ProjectCard({ project, stackIndex }: { project: Project; stackIndex: number }) {
  const accent = ACCENT_CLASSES[project.accentColor] ?? ACCENT_CLASSES.blue;
  return (
    <div
      className="sticky mb-6"
      style={{ top: `${96 + stackIndex * 16}px`, zIndex: stackIndex + 1 }}
    >
      <div className={`rounded-2xl border ${accent.border} bg-secondary shadow-2xl shadow-black/40 overflow-hidden`}>
        <div className={`flex items-center justify-between px-6 py-4 border-b ${accent.border} ${accent.bg}`}>
          <div className="flex items-center gap-3">
            <span className="text-xl">{project.icon || "💼"}</span>
            <h3 className="font-heading text-xl font-bold text-white">{project.title}</h3>
            <span className="text-xs text-white/40 font-mono">{project.year}</span>
            <span className={`text-[10px] uppercase tracking-wide rounded-full border ${accent.border} ${accent.text} px-2 py-0.5`}>
              {project.status}
            </span>
          </div>
          {(project.liveUrl || project.repoUrl) && (
            <Link
              href={project.liveUrl ?? project.repoUrl ?? "#"}
              target="_blank"
              className={`text-xs font-medium rounded-full px-3 py-1.5 ${accent.bg} ${accent.text}`}
            >
              View Project ↗
            </Link>
          )}
        </div>

        <div className="p-6 flex flex-col gap-4">
          {project.subtitle && (
            <p className={`text-xs font-mono uppercase tracking-wide ${accent.text}`}>{project.subtitle}</p>
          )}
          <p className="text-sm text-white/70 font-body leading-relaxed">{project.description}</p>

          {project.keyTakeaways.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[10px] uppercase tracking-wide text-white/40 font-mono">
                Key takeaways & skills mastered
              </span>
              <div className="flex flex-wrap gap-2">
                {project.keyTakeaways.map((item) => (
                  <span key={item} className="text-xs text-white/70 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1">
                    💡 {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
            {project.tags.map((tag) => (
              <span key={tag} className={`text-[10px] font-mono ${accent.text} ${accent.bg} border ${accent.border} rounded px-1.5 py-0.5`}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsList({ projects }: { projects: Project[] }) {
  const [tab, setTab] = useState<"professional" | "personal">("professional");
  const professional = projects.filter((p) => p.category === "professional");
  const personal = projects.filter((p) => p.category === "personal");
  const shown = tab === "professional" ? professional : personal;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setTab("professional")}
          className={`text-sm font-medium rounded-full px-4 py-2 transition-colors ${
            tab === "professional" ? "bg-white text-black" : "bg-white/5 text-white/60 hover:text-white"
          }`}
        >
          💼 Professional Projects ({professional.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("personal")}
          className={`text-sm font-medium rounded-full px-4 py-2 transition-colors ${
            tab === "personal" ? "bg-white text-black" : "bg-white/5 text-white/60 hover:text-white"
          }`}
        >
          🚀 Personal Projects ({personal.length})
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-white/40">Nothing in this category yet.</p>
      ) : (
        <div className="relative">
          {shown.map((project, i) => (
            <ProjectCard key={project.id} project={project} stackIndex={i} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Update the server section to pass data through**

Replace `src/components/site/ProjectsSection.tsx`:

```tsx
import { readSection } from "@/lib/content/read-write";
import ProjectsList from "./ProjectsList";

type Project = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  tags: string[];
  keyTakeaways: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  year: string;
  status: string;
  category: string;
  icon: string | null;
  accentColor: string;
};

type ProjectsMeta = { heading: string; subtitle: string };

export default async function ProjectsSection() {
  const [projects, meta] = await Promise.all([
    readSection("projects") as Promise<Project[]>,
    readSection("projectsMeta") as Promise<ProjectsMeta | null>,
  ]);
  if (!projects?.length || !meta) return null;

  return (
    <section id="projects" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <ProjectsList projects={projects} />
    </section>
  );
}
```

- [ ] **Step 4: Verify the build**

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 5: Manual check**

Load `/`, switch between Professional/Personal tabs, scroll through the stacked cards and confirm each one sticks near the top and the next card slides up to cover it (no layout jump). In `/admin/projects`, edit a project's category/accentColor/keyTakeaways and confirm the public page reflects it.

- [ ] **Step 6: Commit**

```bash
git add "src/app/admin/(dashboard)/projects/page.tsx" src/components/site/ProjectsList.tsx src/components/site/ProjectsSection.tsx
git commit -m "feat(site): projects tabs + sticky-stacking cards, admin fields for new schema

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 8: Journey — admin fields + alternating timeline redesign

**Files:**
- Modify: `src/app/admin/(dashboard)/journey/page.tsx`
- Modify: `src/components/site/JourneySection.tsx`

**Interfaces:**
- Consumes: `Experience.{era,description}` (Task 3), `useScrollReveal` (Task 2).

- [ ] **Step 1: Add the admin fields**

In `src/app/admin/(dashboard)/journey/page.tsx`, update `FIELDS`:

```ts
const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text" },
  { name: "era", label: "Era / context label", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "year", label: "Year", type: "text" },
  { name: "icon", label: "Icon (lucide name)", type: "text" },
  { name: "skillsGained", label: "Skills Gained", type: "tags" },
  { name: "isLatest", label: "Latest", type: "boolean" },
  { name: "order", label: "Order", type: "number" },
];
```

- [ ] **Step 2: Rewrite the public section as a vertical timeline**

Replace `src/components/site/JourneySection.tsx` — the card needs `useScrollReveal`, so it must be a client sub-component:

```tsx
import { readSection } from "@/lib/content/read-write";
import JourneyTimeline from "./JourneyTimeline";

type Experience = {
  id: string;
  title: string;
  era: string;
  description: string;
  year: string;
  icon: string;
  skillsGained: string[];
};

type JourneyMeta = { heading: string; subtitle: string };

export default async function JourneySection() {
  const [entries, meta] = await Promise.all([
    readSection("journey") as Promise<Experience[]>,
    readSection("journeyMeta") as Promise<JourneyMeta | null>,
  ]);
  if (!entries?.length || !meta) return null;

  return (
    <section id="experience" className="px-4 md:px-12 py-14 md:py-20">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{meta.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {meta.subtitle && <p className="text-sm text-white/50 font-body">{meta.subtitle}</p>}
      </div>

      <JourneyTimeline entries={entries} />
    </section>
  );
}
```

Create `src/components/site/JourneyTimeline.tsx`:

```tsx
"use client";

import { resolveIcon } from "@/lib/icons";
import { useScrollReveal } from "@/lib/scroll-reveal";

type Experience = {
  id: string;
  title: string;
  era: string;
  description: string;
  year: string;
  icon: string;
  skillsGained: string[];
};

// Tailwind v4 can't generate `bg-${dot}` from a runtime string via JIT,
// so each cycling color is spelled out as a full literal class name here
// rather than built with string interpolation.
const DOT_CLASSES = [
  "bg-accent-blue shadow-accent-blue/60",
  "bg-accent-purple shadow-accent-purple/60",
  "bg-accent-pink shadow-accent-pink/60",
  "bg-accent-orange shadow-accent-orange/60",
  "bg-accent-teal shadow-accent-teal/60",
  "bg-accent-amber shadow-accent-amber/60",
];

function TimelineEntry({ entry, index }: { entry: Experience; index: number }) {
  const ref = useScrollReveal<HTMLDivElement>({ y: 32 });
  const Icon = resolveIcon(entry.icon);
  const dotClass = DOT_CLASSES[index % DOT_CLASSES.length];
  const dotBgOnly = dotClass.split(" ")[0];
  const alignRight = index % 2 === 1;

  return (
    <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 pb-12 last:pb-0">
      {/* connecting line + dot, centered on desktop */}
      <div className="hidden md:block absolute left-1/2 top-2 -translate-x-1/2 z-10">
        <span className={`block size-3 rounded-full shadow-[0_0_12px] ${dotClass}`} />
      </div>
      <span className={`md:hidden absolute left-4 top-2 size-3 rounded-full ${dotBgOnly}`} />

      <div className={alignRight ? "md:order-2" : "md:order-1 md:text-right"}>
        {!alignRight && (
          <div ref={ref} className="reveal pl-10 md:pl-0 rounded-xl border border-white/10 bg-white/5 p-5 inline-block w-full md:w-auto md:max-w-md">
            <p className="text-[10px] uppercase tracking-wider text-white/40 font-mono mb-1">{entry.era}</p>
            <div className="flex items-center gap-2 mb-2 md:justify-end">
              <Icon size={16} className="text-white/60" />
              <h3 className="font-heading font-bold text-white">{entry.title}</h3>
            </div>
            <p className="text-sm text-white/60 font-body leading-relaxed">{entry.description}</p>
          </div>
        )}
      </div>

      <div className={alignRight ? "md:order-1" : "md:order-2"}>
        {alignRight && (
          <div ref={ref} className="reveal pl-10 md:pl-0 rounded-xl border border-white/10 bg-white/5 p-5 inline-block w-full md:w-auto md:max-w-md">
            <p className="text-[10px] uppercase tracking-wider text-white/40 font-mono mb-1">{entry.era}</p>
            <div className="flex items-center gap-2 mb-2">
              <Icon size={16} className="text-white/60" />
              <h3 className="font-heading font-bold text-white">{entry.title}</h3>
            </div>
            <p className="text-sm text-white/60 font-body leading-relaxed">{entry.description}</p>
          </div>
        )}
        <span className={`block text-xs font-mono text-white/40 pl-10 md:pl-0 mt-2 ${alignRight ? "" : "md:text-right"}`}>
          {entry.year}
        </span>
      </div>
    </div>
  );
}

export default function JourneyTimeline({ entries }: { entries: Experience[] }) {
  return (
    <div className="relative">
      <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-white/10 -translate-x-1/2" />
      <div className="md:hidden absolute left-[22px] top-0 bottom-0 w-px bg-white/10" />
      {entries.map((entry, i) => (
        <TimelineEntry key={entry.id} entry={entry} index={i} />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 4: Manual check**

Load `/`, confirm entries alternate left/right on desktop, stack in one column on mobile, dots cycle through the accent palette, and cards fade/slide in on scroll.

- [ ] **Step 5: Commit**

```bash
git add "src/app/admin/(dashboard)/journey/page.tsx" src/components/site/JourneySection.tsx src/components/site/JourneyTimeline.tsx
git commit -m "feat(site): journey section becomes an alternating scroll-reveal timeline

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 9: Contact — social description field + card-grid redesign

**Files:**
- Modify: `src/components/admin/ContactEditor.tsx`
- Modify: `src/components/site/ContactSection.tsx`

**Interfaces:**
- Consumes: `resolveIcon` (existing), no schema change (JSON section).

- [ ] **Step 1: Add the field to the admin editor**

In `src/components/admin/ContactEditor.tsx`:

```ts
type Social = { platform: string; icon: string; url: string; visible: boolean; description: string };
```

```ts
const SOCIAL_FIELDS: ArrayFieldDef[] = [
  { name: "platform", label: "Platform", type: "text" },
  { name: "icon", label: "Icon (lucide name)", type: "text" },
  { name: "url", label: "URL", type: "text" },
  { name: "description", label: "One-line description", type: "text" },
  { name: "visible", label: "Visible", type: "boolean" },
];
```

(`columns` stays `["platform", "url", "visible"]` — no change needed there.)

- [ ] **Step 2: Restyle the public section as a card grid above the form**

Replace `src/components/site/ContactSection.tsx`:

```tsx
import { readSection } from "@/lib/content/read-write";
import { resolveIcon } from "@/lib/icons";
import ContactForm from "./ContactForm";

type Social = { platform: string; icon: string; url: string; visible: boolean; description: string };

type ContactContent = {
  heading: string;
  subtitle: string;
  email: string;
  phone: string;
  location: string;
  socials: Social[];
};

export default async function ContactSection() {
  const contact = (await readSection("contact")) as ContactContent | null;
  if (!contact) return null;

  const visibleSocials = contact.socials?.filter((s) => s.visible) ?? [];

  return (
    <section id="contact" className="px-4 md:px-12 py-14 md:py-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="flex items-center justify-center gap-2 mb-2">
          <h2 className="font-heading text-3xl font-bold text-white">{contact.heading}</h2>
          <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
        </div>
        {contact.subtitle && <p className="text-white/60 font-body text-sm">{contact.subtitle}</p>}
        <div className="flex flex-wrap justify-center gap-4 mt-4 text-sm font-body text-white/70">
          {contact.email && <span>{contact.email}</span>}
          {contact.phone && <span>{contact.phone}</span>}
          {contact.location && <span>{contact.location}</span>}
        </div>
      </div>

      {visibleSocials.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {visibleSocials.map((social) => {
            const Icon = resolveIcon(social.icon);
            return (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3 hover:border-accent-teal/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-white">{social.platform}</h3>
                  <Icon size={18} className="text-white/50 group-hover:text-accent-teal transition-colors" />
                </div>
                {social.description && (
                  <p className="text-xs text-white/50 font-body">{social.description}</p>
                )}
                <span className="text-xs text-accent-teal mt-auto pt-1">
                  Connect on {social.platform} ↗
                </span>
              </a>
            );
          })}
        </div>
      )}

      <div className="max-w-xl mx-auto">
        <ContactForm />
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 4: Manual check**

In `/admin/contact`, add a description to a social row, save, reload `/`, confirm the card grid shows platform/description/link and the message form still submits successfully.

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/ContactEditor.tsx src/components/site/ContactSection.tsx
git commit -m "feat(site): contact section becomes a card grid with per-social descriptions

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 10: Hero — badge/stats/code-snippet fields, particle background, tech ticker

**Files:**
- Modify: `src/components/admin/HeroEditor.tsx`
- Modify: `src/app/(site)/HeroSection.tsx`
- Create: `src/app/(site)/ParticleField.tsx` (client)
- Create: `src/app/(site)/TechTicker.tsx`

**Interfaces:**
- Produces: new `hero` JSON shape — `badgeText: string`, `badgeVisible: boolean`, `stats: {label,value}[]` (replaces the unused `stats: {yearsExperience}` shape — confirmed nothing else in the codebase reads `hero.stats`), `codeSnippet: string`.
- Consumes: `.marquee-row`/`.marquee-track` CSS (Task 1), `techstack` table (existing) for the ticker.

- [ ] **Step 1: Update the hero admin editor**

Replace `src/components/admin/HeroEditor.tsx`:

```tsx
"use client";

import { useState } from "react";
import ArrayTableField, { type ArrayFieldDef } from "@/components/admin/ArrayTableField";
import StringListField from "@/components/admin/StringListField";

type CtaButton = { label: string; href: string; visible: boolean; style: "default" | "outline" };
type Stat = { label: string; value: string };

export type HeroData = {
  greeting: string;
  name: string;
  roles: string[];
  description: string;
  image: string | null;
  ctaButtons: CtaButton[];
  badgeText: string;
  badgeVisible: boolean;
  stats: Stat[];
  codeSnippet: string;
};

const CTA_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "href", label: "Link", type: "text" },
  { name: "style", label: "Style", type: "select", options: ["default", "outline"] },
  { name: "visible", label: "Visible", type: "boolean" },
];

const STAT_FIELDS: ArrayFieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "value", label: "Value", type: "text" },
];

const inputClass =
  "rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500";

export default function HeroEditor({ initialData }: { initialData: HeroData }) {
  const [data, setData] = useState<HeroData>(initialData);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setStatus("saving");
    setError(null);

    const res = await fetch("/api/content/hero", {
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
    <div className="flex flex-col gap-8 max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Greeting
          <input
            type="text"
            value={data.greeting}
            onChange={(e) => setData({ ...data, greeting: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Name
          <input
            type="text"
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Badge text
          <input
            type="text"
            value={data.badgeText}
            onChange={(e) => setData({ ...data, badgeText: e.target.value })}
            placeholder="Open to work — freelance & full-time"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Badge visible
          <select
            value={String(data.badgeVisible)}
            onChange={(e) => setData({ ...data, badgeVisible: e.target.value === "true" })}
            className={inputClass}
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Description
        <textarea
          value={data.description}
          onChange={(e) => setData({ ...data, description: e.target.value })}
          rows={3}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Photo / animation image URL
        <input
          type="text"
          value={data.image ?? ""}
          onChange={(e) => setData({ ...data, image: e.target.value || null })}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-white/80">
        Code snippet (shown in the hero's code-window panel)
        <textarea
          value={data.codeSnippet}
          onChange={(e) => setData({ ...data, codeSnippet: e.target.value })}
          rows={6}
          spellCheck={false}
          className={`${inputClass} font-mono text-xs`}
        />
      </label>

      <StringListField
        label="Typewriter roles"
        value={data.roles}
        onChange={(roles) => setData({ ...data, roles })}
      />

      <ArrayTableField
        title="Stats row"
        fields={STAT_FIELDS}
        columns={["label", "value"]}
        value={data.stats}
        onChange={(stats) => setData({ ...data, stats: stats as Stat[] })}
      />

      <ArrayTableField
        title="CTA buttons"
        fields={CTA_FIELDS}
        columns={["label", "href", "style", "visible"]}
        value={data.ctaButtons}
        onChange={(ctaButtons) => setData({ ...data, ctaButtons: ctaButtons as CtaButton[] })}
      />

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
```

- [ ] **Step 2: Check `src/app/admin/(dashboard)/hero/page.tsx` seeds a valid default**

Read that file; if it spreads `initialData` straight from `readSection("hero")` without defaults, add a fallback so old data (pre-migration) doesn't crash the new editor, e.g.:

```ts
const hero = (await readSection("hero")) as Partial<HeroData> | null;
const initialData: HeroData = {
  greeting: hero?.greeting ?? "",
  name: hero?.name ?? "",
  roles: hero?.roles ?? [],
  description: hero?.description ?? "",
  image: hero?.image ?? null,
  ctaButtons: hero?.ctaButtons ?? [],
  badgeText: hero?.badgeText ?? "",
  badgeVisible: hero?.badgeVisible ?? false,
  stats: hero?.stats ?? [],
  codeSnippet: hero?.codeSnippet ?? "",
};
```

Adjust the import of `HeroData` and the prop passed to `<HeroEditor initialData={initialData} />` accordingly — match whatever the existing file's structure is (read it first; don't guess field names beyond what's shown above).

- [ ] **Step 3: Write the particle background**

Create `src/app/(site)/ParticleField.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; vx: number; vy: number };

/**
 * Decorative constellation background for the hero. Plain canvas +
 * requestAnimationFrame — no dependency. Fully inert (renders nothing,
 * no rAF loop started) under prefers-reduced-motion.
 */
export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let frameId = 0;

    function resize() {
      const parent = canvas!.parentElement;
      width = parent?.clientWidth ?? window.innerWidth;
      height = parent?.clientHeight ?? window.innerHeight;
      canvas!.width = width;
      canvas!.height = height;
      const count = Math.min(80, Math.floor((width * height) / 14000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
      }));
    }

    function tick() {
      ctx!.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx!.strokeStyle = `rgba(148, 163, 184, ${0.15 * (1 - dist / 120)})`;
            ctx!.lineWidth = 1;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
          }
        }
        ctx!.fillStyle = "rgba(203, 213, 225, 0.6)";
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx!.fill();
      }
      frameId = requestAnimationFrame(tick);
    }

    resize();
    tick();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
```

- [ ] **Step 4: Write the tech ticker**

Create `src/app/(site)/TechTicker.tsx`:

```tsx
import { readSection } from "@/lib/content/read-write";

type Skill = { id: string; name: string };

export default async function TechTicker() {
  const skills = (await readSection("techstack")) as Skill[];
  if (!skills?.length) return null;

  const names = skills.map((s) => s.name);

  return (
    <div className="marquee-row border-y border-white/10 py-3">
      <div className="marquee-track gap-8">
        {[...names, ...names].map((name, i) => (
          <span key={`${name}-${i}`} className="flex items-center gap-8 text-sm text-white/40 font-mono shrink-0">
            {name}
            <span className="text-accent-teal">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Rebuild the hero section**

Replace `src/app/(site)/HeroSection.tsx`:

```tsx
import Link from "next/link";
import Typewriter from "@/components/ui/Typewriter";
import { Button } from "@/components/ui/button";
import { readSection } from "@/lib/content/read-write";
import ParticleField from "./ParticleField";
import TechTicker from "./TechTicker";

type HeroContent = {
  greeting: string;
  name: string;
  roles: string[];
  description: string;
  ctaButtons: { label: string; href: string; visible: boolean; style: "default" | "outline" }[];
  badgeText: string;
  badgeVisible: boolean;
  stats: { label: string; value: string }[];
  codeSnippet: string;
};

export default async function HeroSection() {
  const hero = (await readSection("hero")) as HeroContent | null;
  if (!hero) return null;

  return (
    <>
      <section id="hero" className="relative overflow-hidden min-h-dvh flex flex-col justify-center px-4 md:px-12 py-12">
        <ParticleField />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <header className="flex flex-col gap-4 max-w-xl">
            {hero.badgeVisible && hero.badgeText && (
              <span className="w-fit text-xs text-white/60 border border-white/10 rounded-full px-3 py-1 font-mono">
                {hero.badgeText}
              </span>
            )}

            <h1 className="text-lg font-heading tracking-4 bg-linear-to-l from-accent-blue to-accent-teal bg-clip-text text-transparent">
              {hero.greeting}
            </h1>
            <h2 className="w-fit text-4xl sm:text-5xl md:text-6xl font-bold font-heading bg-linear-to-r from-accent-blue to-accent-teal bg-clip-text text-transparent py-1.5">
              {hero.name}
            </h2>
            <Typewriter roles={hero.roles} />

            {hero.description && (
              <p className="max-w-md text-sm text-white/60 font-body">{hero.description}</p>
            )}

            {hero.stats?.length > 0 && (
              <div className="flex gap-6 mt-2">
                {hero.stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col">
                    <span className="font-heading text-2xl font-bold text-white">{stat.value}</span>
                    <span className="text-[10px] uppercase tracking-wide text-white/40 font-mono">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-4 mt-4">
              {hero.ctaButtons
                ?.filter((btn) => btn.visible)
                .map((btn) => (
                  <Button
                    key={btn.label}
                    size="lg"
                    variant={btn.style === "outline" ? "outline" : "default"}
                    className={
                      btn.style === "outline"
                        ? "bg-transparent border border-white/10 hover:bg-white/10"
                        : undefined
                    }
                    nativeButton={false}
                    render={<Link href={btn.href}>{btn.label}</Link>}
                  />
                ))}
            </div>
          </header>

          {hero.codeSnippet && (
            <div className="hidden md:block w-full max-w-md shrink-0 rounded-2xl border border-white/10 bg-black/40 overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/10 bg-white/5">
                <span className="size-2.5 rounded-full bg-red-500/70" />
                <span className="size-2.5 rounded-full bg-yellow-500/70" />
                <span className="size-2.5 rounded-full bg-green-500/70" />
              </div>
              <pre className="p-4 text-xs font-mono text-white/70 whitespace-pre-wrap leading-relaxed">
                {hero.codeSnippet}
              </pre>
            </div>
          )}
        </div>

        <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] tracking-widest text-white/30 font-mono">
          SCROLL
        </span>
      </section>

      <TechTicker />
    </>
  );
}
```

- [ ] **Step 6: Verify the build**

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 7: Manual check**

In `/admin/hero`, set a badge, 3 stats, and a multi-line code snippet, save, reload `/` and confirm: the particle canvas animates behind the hero (and is static/absent with reduced motion forced on via devtools), the badge/stats/code panel render, and the tech ticker scrolls below the hero using the real skill list.

- [ ] **Step 8: Commit**

```bash
git add src/components/admin/HeroEditor.tsx "src/app/admin/(dashboard)/hero/page.tsx" "src/app/(site)/HeroSection.tsx" "src/app/(site)/ParticleField.tsx" "src/app/(site)/TechTicker.tsx"
git commit -m "feat(site): hero gets particle background, tech ticker, badge/stats/code panel

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 11: About — restyle (glow frame, floating stats, Download CV)

**Files:**
- Modify: `src/components/site/AboutSection.tsx`

**Interfaces:**
- Consumes: existing `about` JSON shape (no change), `resumeFile` JSON section (existing), `useScrollReveal` (Task 2).

- [ ] **Step 1: Rewrite the section**

Replace `src/components/site/AboutSection.tsx`:

```tsx
import Link from "next/link";
import { readSection } from "@/lib/content/read-write";

type AboutContent = {
  heading: string;
  bio: string;
  image: string | null;
  badges: { label: string; icon?: string }[];
  stats: { label: string; value: string }[];
};

type ResumeFile = { heading: string; url: string | null };

export default async function AboutSection() {
  const [about, resumeFile] = await Promise.all([
    readSection("about") as Promise<AboutContent | null>,
    readSection("resumeFile") as Promise<ResumeFile | null>,
  ]);
  if (!about) return null;

  const floating = about.stats?.slice(0, 2) ?? [];
  const rest = about.stats?.slice(2) ?? [];

  return (
    <section id="about" className="px-4 md:px-12 py-14 md:py-20">
      <div className="flex items-center gap-2 mb-10">
        <h2 className="font-heading text-3xl font-bold text-white">{about.heading}</h2>
        <span className="w-1.5 h-1.5 rounded-full bg-accent-teal" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 relative flex items-center justify-center">
          <div className="relative aspect-square w-full max-w-sm rounded-full border border-white/10 bg-linear-to-br from-accent-blue/10 via-transparent to-accent-purple/10 overflow-hidden">
            {about.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={about.image} alt={about.heading} className="w-full h-full object-cover" />
            )}
          </div>
          {floating.map((stat, i) => (
            <span
              key={stat.label}
              className={`absolute rounded-full bg-white text-black text-xs font-medium px-3 py-1.5 shadow-lg ${
                i === 0 ? "top-4 right-4" : "bottom-4 left-4"
              }`}
            >
              {stat.value} {stat.label}
            </span>
          ))}
        </div>

        <div className="lg:col-span-1 flex flex-col gap-4 justify-center">
          <p className="font-body text-white/70 leading-relaxed">{about.bio}</p>
          <div className="flex flex-col gap-2">
            {about.badges?.map((badge) => (
              <span key={badge.label} className="text-sm text-white/60 font-body">
                {badge.label}
              </span>
            ))}
          </div>
          {resumeFile?.url && (
            <Link
              href={resumeFile.url}
              target="_blank"
              className="w-fit mt-2 text-sm font-medium rounded-md border border-white/10 px-4 py-2 text-white/80 hover:border-accent-teal/40 hover:text-accent-teal transition-colors"
            >
              Download CV
            </Link>
          )}
        </div>

        <div className="lg:col-span-1 grid grid-cols-2 gap-4">
          {rest.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col gap-1"
            >
              <span className="font-heading text-2xl font-bold text-accent-teal">{stat.value}</span>
              <span className="text-xs text-white/60 font-body">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 3: Manual check**

Load `/`, confirm the photo has a glow ring, the first two stats float over it, remaining stats sit in the grid, and "Download CV" appears only when a resume file URL is set in `/admin/resume`.

- [ ] **Step 4: Commit**

```bash
git add src/components/site/AboutSection.tsx
git commit -m "feat(site): restyle About section — glow frame, floating stats, Download CV

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 12: Navbar / Footer restyle

**Files:**
- Modify: `src/components/ui/navbar.tsx`
- Modify: `src/components/site/Footer.tsx`
- Possibly modify: `src/components/site/CookieConsentBanner.tsx`, `src/components/ui/MobileNav.tsx`, `src/components/site/ResumeSection.tsx` (only if Step 3 finds a hardcoded color/font that doesn't already flow through a token)

**Interfaces:**
- No data-shape changes — visual only.

- [ ] **Step 1: Restyle the navbar**

Replace `src/components/ui/navbar.tsx`:

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { readSection } from "@/lib/content/read-write";
import MobileNav from "@/components/ui/MobileNav";

type NavbarContent = {
  logoText: string;
  items: { label: string; href: string; visible: boolean }[];
  hireMeButton: { visible: boolean; label: string; href: string };
};

export default async function Navbar() {
  const navbar = (await readSection("navbar")) as NavbarContent | null;
  if (!navbar) return null;

  return (
    <nav className="relative bg-background/80 backdrop-blur-sm border-b border-white/10 w-full h-16 flex items-center justify-between px-4 md:px-8 sticky top-0 z-50">
      <Link href="/" className="text-xl font-heading font-bold text-white">
        {navbar.logoText}
        <span className="text-accent-teal">.</span>
      </Link>

      <ul className="hidden md:flex items-center gap-8 text-white/70 font-body text-sm">
        {navbar.items
          ?.filter((item) => item.visible)
          .map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="hover:text-white transition-colors">
                {item.label}
              </Link>
            </li>
          ))}
        {navbar.hireMeButton?.visible && (
          <li>
            <Button
              size="sm"
              className="rounded-full"
              nativeButton={false}
              render={<Link href={navbar.hireMeButton.href}>{navbar.hireMeButton.label}</Link>}
            />
          </li>
        )}
      </ul>

      <MobileNav items={navbar.items ?? []} hireMeButton={navbar.hireMeButton} />
    </nav>
  );
}
```

- [ ] **Step 2: Restyle the footer**

Replace `src/components/site/Footer.tsx`:

```tsx
import Link from "next/link";
import { readSection } from "@/lib/content/read-write";

type NavbarContent = { logoText: string };

export default async function Footer() {
  const navbar = (await readSection("navbar")) as NavbarContent | null;
  const year = new Date().getFullYear();

  return (
    <footer className="px-4 md:px-12 py-10 border-t border-white/10 flex flex-col items-center gap-3 text-xs text-white/40 font-body">
      <span className="text-lg font-heading font-bold text-white">
        {navbar?.logoText ?? "Portfolio"}
        <span className="text-accent-teal">.</span>
      </span>
      <span>
        © {year} {navbar?.logoText ?? "Portfolio"} — all rights reserved.
      </span>
      <Link href="#hero" className="hover:text-white transition-colors">
        Back to top ↑
      </Link>
    </footer>
  );
}
```

- [ ] **Step 3: Verify existing token-driven components need no changes**

Open `src/components/site/CookieConsentBanner.tsx`, `src/components/ui/MobileNav.tsx`, and `src/components/site/ResumeSection.tsx` — confirm each uses `font-heading`/`bg-taupe-*`/`border-white/10`/`teal-*` tokens rather than hardcoded hex colors or `Playfair`-specific classes. Per the spec, Resume keeps its structure entirely (it's not part of the Figma reference) and gets a restyle-only pass here: if it hardcodes `teal-400`/`teal-300` accent classes, leave them — they still resolve to real Tailwind colors and match the accent palette's teal — but if it hardcodes a light-navy hex literal (a leftover from the old `#05070d` palette) or a `font-heading` override that isn't going through the token, swap it for the corresponding `--color-taupe-*`/`--color-accent-*` token. If all three already read from tokens, no edit is needed — say so explicitly rather than editing speculatively.

- [ ] **Step 4: Verify the build**

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 5: Manual check**

Load `/`, confirm the navbar is sticky with a blurred background, "Back to top" scrolls to the hero, and the mobile nav drawer still opens/closes correctly on a narrow viewport.

- [ ] **Step 6: Commit**

```bash
git add src/components/ui/navbar.tsx src/components/site/Footer.tsx
# Also `git add` CookieConsentBanner.tsx / MobileNav.tsx / ResumeSection.tsx
# here if Step 3 changed any of them.
git commit -m "feat(site): restyle navbar + footer to match new visual system

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 13: Final verification pass

**Files:** none (verification only).

- [ ] **Step 1: Full build**

Run: `npm run build`
Expected: succeeds with zero type errors across every touched file.

- [ ] **Step 2: Fresh-database smoke test**

Run: `npm run db:migrate` then `npm run db:seed` against a scratch database (or confirm the dev database already has all migrations applied). Expected: both complete cleanly.

- [ ] **Step 3: Full manual walkthrough**

Start the dev server (`npm run dev` or via the `run` skill) and, in the browser:
- Load `/` top to bottom: Hero (particle bg, badge, stats, code panel, tech ticker) → About (glow frame, floating stats, Download CV) → Skills (two-row marquee, pause-on-hover) → Projects (tabs, sticky-stacking cards) → Journey (alternating timeline) → Certificates (grid, hidden if empty) → Resume → Contact (card grid + form).
- Toggle OS/browser "reduce motion" and reload: confirm the particle canvas doesn't animate, marquees don't scroll, and reveal-hidden elements are still visible (not stuck at `opacity: 0`).
- In `/admin`, open every touched editor (Hero, About read-only fields, Tech Stack, Projects, Journey, Certificates, Contact) and do one add/edit/delete round-trip per collection section (Tech Stack skills, Projects, Journey, Certificates) to confirm `/api/content/[section]` still saves and the public page picks up the change on reload.

- [ ] **Step 4: Fix anything broken, then final commit**

If the walkthrough surfaces an issue, fix it in the relevant file (not a new task) and commit with a `fix:` message referencing what broke. Once clean:

```bash
git log --oneline -15
```

Confirm the full sequence of feature commits from Tasks 1–13 is present, then report completion to the user.
