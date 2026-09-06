import { prisma } from "@/lib/prisma";

// The dispatch table for the single content API entrance
// (app/api/content/[section]/route.ts). Adding a tenth section
// later means adding one line here — never a new route file.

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

export type JsonSectionKey = (typeof JSON_SECTIONS)[number];
export type TableSectionKey = (typeof TABLE_SECTIONS)[number];
export type SectionKey = JsonSectionKey | TableSectionKey;

export function isJsonSection(section: string): section is JsonSectionKey {
  return (JSON_SECTIONS as readonly string[]).includes(section);
}

export function isTableSection(section: string): section is TableSectionKey {
  return (TABLE_SECTIONS as readonly string[]).includes(section);
}

type TableHandler = {
  list: () => Promise<unknown[]>;
  upsert: (input: Record<string, unknown>) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
};

// One handler per collection. Kept explicit rather than one generic
// function — each model's fields genuinely differ, and this stays
// readable as more sections are added.
const tableHandlers: Record<TableSectionKey, TableHandler> = {
  projects: {
    list: () => prisma.project.findMany({ orderBy: { order: "asc" } }),
    upsert: ({ id, ...data }) =>
      id
        ? prisma.project.update({ where: { id: id as string }, data: data as never })
        : prisma.project.create({ data: data as never }),
    remove: (id) => prisma.project.delete({ where: { id } }),
  },
  journey: {
    list: () => prisma.experience.findMany({ orderBy: { order: "asc" } }),
    upsert: ({ id, ...data }) =>
      id
        ? prisma.experience.update({ where: { id: id as string }, data: data as never })
        : prisma.experience.create({ data: data as never }),
    remove: (id) => prisma.experience.delete({ where: { id } }),
  },
  techstack: {
    // Deliberately no `include: { category: true }` here — nothing
    // reads the nested relation object (both admin and the public
    // site resolve categoryId -> name themselves), and including it
    // would round-trip back into the save payload as an object,
    // which Prisma's update() rejects since `category` isn't a
    // writable scalar field.
    list: () =>
      prisma.skill.findMany({ orderBy: [{ category: { order: "asc" } }, { order: "asc" }] }),
    upsert: ({ id, ...data }) =>
      id
        ? prisma.skill.update({ where: { id: id as string }, data: data as never })
        : prisma.skill.create({ data: data as never }),
    remove: (id) => prisma.skill.delete({ where: { id } }),
  },
  techstackCategories: {
    list: () => prisma.skillCategory.findMany({ orderBy: { order: "asc" } }),
    upsert: ({ id, ...data }) =>
      id
        ? prisma.skillCategory.update({ where: { id: id as string }, data: data as never })
        : prisma.skillCategory.create({ data: data as never }),
    remove: (id) => prisma.skillCategory.delete({ where: { id } }),
  },
  resume: {
    list: () => prisma.resumeEntry.findMany({ orderBy: { order: "asc" } }),
    upsert: ({ id, ...data }) =>
      id
        ? prisma.resumeEntry.update({ where: { id: id as string }, data: data as never })
        : prisma.resumeEntry.create({ data: data as never }),
    remove: (id) => prisma.resumeEntry.delete({ where: { id } }),
  },
  certificates: {
    list: () => prisma.certificate.findMany({ orderBy: { order: "asc" } }),
    upsert: ({ id, ...data }) =>
      id
        ? prisma.certificate.update({ where: { id: id as string }, data: data as never })
        : prisma.certificate.create({ data: data as never }),
    remove: (id) => prisma.certificate.delete({ where: { id } }),
  },
};

export function getTableHandler(section: TableSectionKey): TableHandler {
  return tableHandlers[section];
}
