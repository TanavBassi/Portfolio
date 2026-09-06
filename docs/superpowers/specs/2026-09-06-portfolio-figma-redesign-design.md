# Portfolio redesign to match Figma reference + CMS coverage

Date: 2026-09-06
Reference: https://payer-split-72607142.figma.site/

## Goal

Reskin the public portfolio to match the visual system and section
structure of the Figma reference site (dark, bold-grotesk type,
particle hero, marquee skills, sticky-stacking project cards,
alternating timeline, new Certificates section), keeping the user's
real content. Every new visual field must remain admin-editable,
following the existing content architecture (`SectionContent` JSON
rows for one-off sections, dedicated tables for repeating
collections, dispatched through `src/lib/content/registry.ts` and
`src/app/api/content/[section]/route.ts`).

## Non-goals

- No redesign of `/admin` chrome itself (sidebar/layout) — only the
  editors for touched sections gain new fields.
- No removal of the existing Resume section (not present in the
  Figma reference, but real functionality) — restyle only.
- No new npm dependencies. GSAP + ScrollTrigger and Lenis are already
  installed and cover every animation need (sticky-stack cards,
  scroll-reveal, smooth scroll). The particle background and marquees
  are plain canvas/CSS.
- Before writing any code, re-read `node_modules/next/dist/docs/` per
  `AGENTS.md` — this Next.js has non-standard conventions.

## Visual system (`src/app/global.css`, `src/app/layout.tsx`)

- Background tokens move from navy-tinted `#05070d` to neutral
  near-black `#0a0a0a` (`--background`), panels/borders stay the same
  white-alpha convention already in use.
- Add `Space_Grotesk` (next/font/google) as `--font-heading`,
  replacing Playfair Display everywhere `font-heading` is used
  (nav logo, all section headings, card titles). Keep Inter/Geist as
  body font and Roboto Mono for tags/code/mono text.
- Add an accent palette as CSS custom properties / Tailwind theme
  entries: `blue`, `purple`, `pink`, `orange`, `teal`, `amber` — used
  by project `accentColor`, journey dot cycling, and gradient text.
- Add shared utilities: `@keyframes marquee` (translateX loop, used
  by Skills slider + hero tech ticker, paused via
  `animation-play-state` on hover), and a small `.reveal` class set
  used by the scroll-reveal helper below.
- All new scroll/canvas animation must no-op under
  `prefers-reduced-motion: reduce`.

## Shared scroll-reveal helper

New `src/lib/scroll-reveal.ts` (or a `useScrollReveal` client hook):
wraps GSAP + ScrollTrigger fade/slide-in registration for a ref,
guarded by `matchMedia("(prefers-reduced-motion: reduce)")`. Used by
About, Skills, Journey, Certificates, Contact section mount.

## Section-by-section

### Hero (`src/app/(site)/HeroSection.tsx`, `src/components/admin/HeroEditor.tsx`)

Content shape (JSON `hero` section) gains:
```
badgeText: string
badgeVisible: boolean
stats: { label: string; value: string }[]   // e.g. 3 entries
codeSnippet: string                          // multi-line textarea
```
- New client component `ParticleField.tsx`: canvas constellation
  background, plain `requestAnimationFrame`, no libs, absolutely
  positioned behind hero content, `pointer-events-none`.
- New `TechTicker.tsx`: infinite marquee strip of skill names, reads
  from the existing `techstack` table (no new CMS field).
- Code snippet renders in a small "window" card (traffic-light dots
  + monospace body) below/beside the stats.
- HeroEditor: add badge text/visibility fields, 3 stat rows (reuse
  `ArrayTableField` pattern), codeSnippet textarea.

### About (`AboutSection.tsx`)

Restyle only — no content-shape change. Photo gets a glow-ring frame
with the first 1–2 `about.stats` entries rendered as floating
badge chips over the image; remaining stats in the grid. Wire the
existing `resumeFile` section into a "Download CV" button next to
"Get In Touch".

### Skills (`TechStackSection.tsx`, techstack admin page)

- `Skill` model: add `proficiency Int @default(80)`.
- Public section becomes a two-row infinite marquee (opposite
  directions), each card: icon/logo, name, category chip,
  proficiency %. List is duplicated in the DOM for seamless looping.
  `animation-play-state: paused` on hover/focus.
- Admin techstack page: add a Proficiency number field (0–100) to the
  existing `FieldDef` list.

### Projects (`ProjectsSection.tsx`, projects admin page)

`Project` model additions:
```
subtitle     String?           // "SENIOR ENGINEER @ SCALEX"
year         String  @default("")
status       String  @default("Production")
category     String  @default("professional") // "professional" | "personal"
keyTakeaways String[] @default([])
icon         String? // emoji
accentColor  String  @default("blue") // blue|purple|pink|orange|teal|amber
```
`tags` continues to serve as the tech-stack pill list — no rename.

- Public section: client component with Professional/Personal tab
  toggle filtering `category`; cards pin/scale/stack on scroll via
  GSAP ScrollTrigger (each card sticks, next card overlaps slightly,
  scale-down + dim on the outgoing card). Card shows icon, title,
  year, status pill, subtitle, description, key-takeaway chips, tech
  tags, themed by `accentColor` (background tint + pill colors).
- Admin projects page: add `subtitle` (text), `year` (text), `status`
  (text), `category` (select: professional/personal), `keyTakeaways`
  (tags type), `icon` (text), `accentColor` (select) to `FIELDS`.

### Journey (`JourneySection.tsx`, journey admin page)

`Experience` model additions:
```
era         String  @default("") // "INDEPENDENT DEVELOPER"
description String  @default("")
```
`isLatest` stays in the schema (unused in the new visual, kept to
avoid data loss) — its checkbox can stay in the admin form.

- Public section becomes a vertical timeline: a center connecting
  line (single column on mobile, alternating left/right on desktop),
  a colored dot per entry (`accentPalette[order % palette.length]`,
  no schema field), each card shows icon, era, title, description,
  year label near the dot. Cards fade/slide in via scroll-reveal.
- Admin journey page: add `era` (text) and `description` (textarea)
  fields.

### Certificates — new section

New model:
```prisma
model Certificate {
  id           String   @id @default(uuid())
  title        String
  issuer       String
  issueDate    String            // free text, e.g. "Issued 2024"
  credentialId String?
  icon         String?           // emoji
  skills       String[]          @default([])
  verifyUrl    String?
  order        Int      @default(0)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@map("certificates")
}
```
- Registry: add `"certificates"` to `TABLE_SECTIONS`, add a
  `tableHandlers.certificates` entry (list orderBy order asc,
  upsert/remove — same shape as `journey`/`projects`), add
  `"certificatesMeta"` to `JSON_SECTIONS` for heading/subtitle.
- New public `src/components/site/CertificatesSection.tsx`: grid of
  cards (icon, issuer small-caps, `issueDate` + `credentialId`,
  bold title, checkmark list of `skills`, "Verify Credential ↗"
  link when `verifyUrl` set). Mounted in `(site)/page.tsx` between
  Journey and Contact (matching reference order: Journey → Certificates
  → Contact).
- New `src/app/admin/(dashboard)/certificates/page.tsx`, mirroring
  the Projects/Journey admin page pattern (`SectionHeadingEditor` +
  `SectionTableEditor`).
- Add a "Certificates" link to the admin dashboard nav/sidebar
  (wherever the other section links are registered) and to the
  seeded `navbar.items` default data (still editable as normal
  afterward).

### Contact (`ContactSection.tsx`, `ContactEditor.tsx`)

No migration — `contact.socials` is JSON. Add a `description` field
per social entry (one-line blurb) to the `ArrayTableField` fields in
`ContactEditor`, and restyle the public section to a card grid
(icon, platform, handle, description, external link) instead of the
current inline pill row. Message form stays as-is functionally, just
restyled.

### Navbar / Footer / Cookie banner

Restyle only (typography/color/spacing) to match the new system.
Navbar gains the "Certificates" entry in seed data. Footer simplifies
to logo mark + copyright + "Back to top" link, matching the
reference's minimal footer.

### Resume section

Kept as existing functionality (not part of the reference site);
restyled only to match new tokens (fonts/colors), no structural or
schema change.

## Migration plan

Two additive migrations (or one combined):
1. Alter `skills`: add `proficiency`.
2. Alter `projects`: add `subtitle`, `year`, `status`, `category`,
   `keyTakeaways`, `icon`, `accentColor`.
3. Alter `experience`: add `era`, `description`.
4. Create `certificates` table.

All new columns are nullable or carry defaults, so existing rows
stay valid with no backfill script required. `prisma/seed.ts` gets
updated to seed sensible values for these new fields on fresh
databases, plus the new `certificatesMeta`/`certificates` and the
navbar's new item.

## File touch list (implementation reference)

- `prisma/schema.prisma`, new migration(s), `prisma/seed.ts`
- `src/lib/content/registry.ts` (certificates table handler + JSON keys)
- `src/app/global.css`, `src/app/layout.tsx` (fonts/tokens)
- `src/app/(site)/HeroSection.tsx` + new `ParticleField.tsx`, `TechTicker.tsx`
- `src/components/site/AboutSection.tsx`
- `src/components/site/TechStackSection.tsx`
- `src/components/site/ProjectsSection.tsx` (+ new client sub-component for tabs/stacking)
- `src/components/site/JourneySection.tsx`
- new `src/components/site/CertificatesSection.tsx`
- `src/components/site/ContactSection.tsx`
- `src/components/site/Footer.tsx`, `src/components/ui/navbar.tsx`
- `src/app/(site)/page.tsx` (mount CertificatesSection)
- `src/components/admin/HeroEditor.tsx`, `AboutEditor.tsx` (if touched), `ContactEditor.tsx`
- `src/app/admin/(dashboard)/projects/page.tsx`, `journey/page.tsx`, `techstack/page.tsx`
- new `src/app/admin/(dashboard)/certificates/page.tsx`
- admin dashboard nav/sidebar registration file (wherever section links live)
- new `src/lib/scroll-reveal.ts`

## Testing / verification

- `npm run build` must pass (type-check + Next build).
- `prisma migrate dev` runs clean against the dev database; `db:seed`
  repopulates without error.
- Manual pass in the running app: every section renders with real
  content, admin CRUD works for Projects/Journey/Skills/Certificates/
  Contact (add/edit/delete round-trips through `/api/content/[section]`),
  reduced-motion setting disables particle/marquee/scroll animations.
