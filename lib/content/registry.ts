import { prisma } from "@/lib/prisma";
import { ARTS, LAYOUTS, PLACES, TONES, type JsonContent } from "./types";

// The list of sections the content API serves. To add one, add it here.

export const JSON_SECTIONS = [
  "navbar", "hero", "about", "contact", "cookieBanner", "resumeFile",
  "journeyMeta", "techstackMeta", "projectsMeta", "certificatesMeta", "ai",
] as const satisfies readonly (keyof JsonContent)[];

export const TABLE_SECTIONS = ["projects", "journey", "techstack", "techstackCategories", "resume", "certificates", "sections"] as const;

export type JsonSectionKey = (typeof JSON_SECTIONS)[number];
export type TableSectionKey = (typeof TABLE_SECTIONS)[number];

export const isJsonSection = (s: string): s is JsonSectionKey => (JSON_SECTIONS as readonly string[]).includes(s);
export const isTableSection = (s: string): s is TableSectionKey => (TABLE_SECTIONS as readonly string[]).includes(s);

/** The person sent something we can't save. The message is shown in the form. */
export class InputError extends Error {}

type Input = Record<string, unknown>;

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const optional = (v: unknown) => text(v) || null;
const list = (v: unknown) => (Array.isArray(v) ? v.map(text).filter(Boolean) : []);
const order = (v: unknown) => (Number.isInteger(v) ? (v as number) : 0);
const required = (v: unknown, label: string) => {
  const t = text(v);
  if (!t) throw new InputError(`${label} is required.`);
  return t;
};
const oneOf = <T extends string>(v: unknown, allowed: readonly T[]) => allowed.find((a) => a === v) ?? null;
const link = (v: unknown, label: string) => {
  const t = text(v);
  if (t && !/^(https?:\/\/|\/)/.test(t)) throw new InputError(`${label} must start with https:// or /`);
  return t;
};
const pageLink = (v: unknown) => (text(v).startsWith("#") ? text(v) : link(v, "Link"));
const date = (v: unknown, label: string) => {
  const t = text(v);
  if (!t) return null;
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) throw new InputError(`${label} is not a valid date.`);
  return d;
};

// Each cleaner keeps only the fields that table has, in the types it expects.
const clean = {
  projects: (i: Input) => ({
    title: required(i.title, "Title"),
    kind: text(i.kind),
    description: text(i.description),
    points: list(i.points),
    imageUrl: link(i.imageUrl, "Image"),
    tags: list(i.tags),
    liveUrl: link(i.liveUrl, "Live URL") || null,
    repoUrl: link(i.repoUrl, "Repo URL") || null,
    featured: i.featured === true,
    tone: oneOf(i.tone, TONES) ?? "pine",
    art: oneOf(i.art, ARTS),
    order: order(i.order),
  }),
  journey: (i: Input) => ({
    title: required(i.title, "Title"),
    place: text(i.place),
    year: text(i.year),
    order: order(i.order),
  }),
  techstack: (i: Input) => ({
    name: required(i.name, "Name"),
    categoryId: required(i.categoryId, "Category"),
    imageUrl: link(i.imageUrl, "Logo") || null,
    order: order(i.order),
  }),
  techstackCategories: (i: Input) => ({ name: required(i.name, "Category name"), order: order(i.order) }),
  sections: (i: Input) => ({
    title: required(i.title, "Section title"),
    intro: text(i.intro),
    layout: oneOf(i.layout, LAYOUTS) ?? "cards",
    place: oneOf(i.place, PLACES) ?? "work",
    band: i.band === true,
    visible: i.visible !== false,
    order: order(i.order),
    items: (Array.isArray(i.items) ? (i.items as Input[]) : []).slice(0, 60).map((x) => ({
      title: text(x?.title),
      label: text(x?.label),
      text: text(x?.text),
      image: link(x?.image, "Picture"),
      link: pageLink(x?.link),
    })),
  }),
  certificates: (i: Input) => ({
    title: required(i.title, "Title"),
    issuer: text(i.issuer),
    issueDate: text(i.issueDate),
    credentialId: optional(i.credentialId),
    skills: list(i.skills),
    verifyUrl: link(i.verifyUrl, "Link to the certificate") || null,
    order: order(i.order),
  }),
  resume: (i: Input) => {
    const startDate = date(i.startDate, "Start date");
    if (!startDate) throw new InputError("Start date is required.");
    const endDate = date(i.endDate, "End date");
    if (endDate && endDate < startDate) throw new InputError("End date is before the start date.");
    return {
      role: required(i.role, "Role"),
      company: required(i.company, "Company"),
      startDate,
      endDate,
      description: optional(i.description),
      order: order(i.order),
    };
  },
};

type TableHandler = {
  list: () => Promise<unknown[]>;
  save: (id: string | undefined, input: Input) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
};

const byOrder = { orderBy: { order: "asc" } } as const;

export const tables: Record<TableSectionKey, TableHandler> = {
  projects: {
    list: () => prisma.project.findMany(byOrder),
    save: (id, i) => {
      const data = clean.projects(i);
      return id ? prisma.project.update({ where: { id }, data }) : prisma.project.create({ data });
    },
    remove: (id) => prisma.project.delete({ where: { id } }),
  },
  journey: {
    list: () => prisma.experience.findMany(byOrder),
    save: (id, i) => {
      const data = clean.journey(i);
      return id
        ? prisma.experience.update({ where: { id }, data })
        : prisma.experience.create({ data: { ...data, icon: "" } });
    },
    remove: (id) => prisma.experience.delete({ where: { id } }),
  },
  techstack: {
    list: () => prisma.skill.findMany({ orderBy: [{ category: { order: "asc" } }, { order: "asc" }] }),
    save: (id, i) => {
      const data = clean.techstack(i);
      return id ? prisma.skill.update({ where: { id }, data }) : prisma.skill.create({ data });
    },
    remove: (id) => prisma.skill.delete({ where: { id } }),
  },
  techstackCategories: {
    list: () => prisma.skillCategory.findMany(byOrder),
    save: (id, i) => {
      const data = clean.techstackCategories(i);
      return id ? prisma.skillCategory.update({ where: { id }, data }) : prisma.skillCategory.create({ data });
    },
    remove: (id) => prisma.skillCategory.delete({ where: { id } }),
  },
  sections: {
    list: () => prisma.customSection.findMany(byOrder),
    save: (id, i) => {
      const data = clean.sections(i);
      return id ? prisma.customSection.update({ where: { id }, data }) : prisma.customSection.create({ data });
    },
    remove: (id) => prisma.customSection.delete({ where: { id } }),
  },
  certificates: {
    list: () => prisma.certificate.findMany(byOrder),
    save: (id, i) => {
      const data = clean.certificates(i);
      return id ? prisma.certificate.update({ where: { id }, data }) : prisma.certificate.create({ data });
    },
    remove: (id) => prisma.certificate.delete({ where: { id } }),
  },
  resume: {
    list: () => prisma.resumeEntry.findMany(byOrder),
    save: (id, i) => {
      const data = clean.resume(i);
      return id ? prisma.resumeEntry.update({ where: { id }, data }) : prisma.resumeEntry.create({ data });
    },
    remove: (id) => prisma.resumeEntry.delete({ where: { id } }),
  },
};
