import { defaults } from "@/data/content";
import { prisma } from "@/lib/prisma";
import { InputError, isJsonSection, isTableSection, tables } from "./registry";

export class UnknownSectionError extends Error {
  constructor(section: string) {
    super(`Unknown content section "${section}"`);
  }
}

/** One section, for the admin forms and the content API. */
export async function readSection(section: string): Promise<unknown> {
  if (isJsonSection(section)) {
    const row = await prisma.sectionContent.findUnique({ where: { section } });
    return { ...defaults[section], ...(row?.data as object | undefined) };
  }
  if (isTableSection(section)) return tables[section].list();
  throw new UnknownSectionError(section);
}

/** JSON sections are replaced whole; table sections add or update one row. */
export async function writeSection(section: string, body: unknown): Promise<unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw new InputError("Nothing to save.");
  if (isJsonSection(section)) {
    const data = body as never;
    return prisma.sectionContent.upsert({ where: { section }, update: { data }, create: { section, data } });
  }
  if (isTableSection(section)) {
    const { id, ...input } = body as Record<string, unknown>;
    return tables[section].save(typeof id === "string" && id ? id : undefined, input);
  }
  throw new UnknownSectionError(section);
}

export async function deleteFromSection(section: string, id: string): Promise<void> {
  if (!isTableSection(section)) throw new UnknownSectionError(section);
  await tables[section].remove(id);
}
