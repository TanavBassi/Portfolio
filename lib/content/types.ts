// The shape of everything the public site shows. data/content.ts holds the
// starting content in this shape; the admin dashboard edits it in the database.

export const TONES = ["pine", "rose", "sky", "marigold"] as const;
export const ARTS = ["guardian", "everbond", "attendance"] as const;
export type Tone = (typeof TONES)[number];
export type Art = (typeof ARTS)[number];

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
    ctaButtons: { label: string; href: string; visible: boolean; style: "default" | "outline" }[];
  };
  about: { bio: string; image: string | null; stats: { label: string; value: string }[] };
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
  projectsMeta: Heading;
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
};
