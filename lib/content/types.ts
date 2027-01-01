// The shape of everything the public site shows. data/content.ts holds the
// starting content in this shape; the admin dashboard edits it in the database.

export const TONES = ["pine", "rose", "sky", "marigold"] as const;
export const ARTS = ["guardian", "everbond", "attendance"] as const;
export type Tone = (typeof TONES)[number];
export type Art = (typeof ARTS)[number];

/** How a custom section can look, and which built-in section it can follow. */
export const LAYOUTS = ["timeline", "steps", "cards", "list"] as const;
export const PLACES = ["work", "experience", "ai", "skills", "education", "certificates"] as const;

export type SectionItem = { title: string; label: string; text: string; image: string; link: string };
export type CustomSection = {
  title: string;
  intro: string;
  layout: (typeof LAYOUTS)[number];
  place: (typeof PLACES)[number];
  band: boolean;
  items: SectionItem[];
};

/** "My journey" becomes "my-journey", for links such as #my-journey. */
export const slug = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";

export type Heading = { heading: string; subtitle: string };

export type JsonContent = {
  navbar: {
    logoText: string;
    items: { label: string; href: string; visible: boolean }[];
    hireMeButton: { visible: boolean; label: string; href: string };
  };
  hero: {
    name: string;
    roles: string[];
    description: string;
    /** Flows along a curved line behind the AI section. Empty hides it. */
    pathText: string;
    /** Empty shows the built-in drawing, whose head follows the cursor. */
    image: string | null;
    ctaButtons: { label: string; href: string; visible: boolean; style: "default" | "outline" }[];
  };
  about: {
    /** The large sentence that lights up as you scroll */
    statement: string;
    bio: string;
    focus: { title: string; text: string }[];
    /** The photo beside Education */
    image: string | null;
    stats: { label: string; value: string }[];
  };
  contact: {
    heading: string;
    subtitle: string;
    email: string;
    phone: string;
    location: string;
    socials: { platform: string; url: string; visible: boolean }[];
  };
  cookieBanner: { message: string; acceptLabel: string; declineLabel: string; policyUrl: string };
  resumeFile: { heading: string; url: string | null };
  journeyMeta: Heading;
  techstackMeta: Heading;
  /** note: shown on each of the smaller projects */
  projectsMeta: Heading & { note: string };
  certificatesMeta: Heading;
  ai: { heading: string; points: { area: string; text: string }[] };
};

export type Project = {
  title: string;
  kind: string;
  description: string;
  points: string[];
  imageUrl: string;
  tags: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  /** Featured projects are the big stacked cards; the rest go in the grid below. */
  featured: boolean;
  tone: string;
  art: string | null;
};
export type Job = { role: string; company: string; startDate: Date; endDate: Date | null; description: string | null };
export type Step = { title: string; place: string; year: string };
export type Certificate = {
  title: string;
  issuer: string;
  issueDate: string;
  credentialId: string | null;
  skills: string[];
  verifyUrl: string | null;
};
export type SkillGroup = { name: string; skills: { name: string; imageUrl: string | null }[] };

export type SiteContent = JsonContent & {
  projects: Project[];
  resume: Job[];
  journey: Step[];
  skillGroups: SkillGroup[];
  certificates: Certificate[];
  sections: CustomSection[];
};
