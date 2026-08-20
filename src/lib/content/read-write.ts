import { prisma } from "@/lib/prisma";
import { getTableHandler, isJsonSection, isTableSection } from "./registry";

export class UnknownSectionError extends Error {
  constructor(section: string) {
    super(`Unknown content section "${section}"`);
    this.name = "UnknownSectionError";
  }
}

/** GET — used by both the public page render and the admin form pre-fill. */
export async function readSection(section: string): Promise<unknown> {
  if (isJsonSection(section)) {
    const row = await prisma.sectionContent.findUnique({ where: { section } });
    return row?.data ?? null;
  }
  if (isTableSection(section)) {
    return getTableHandler(section).list();
  }
  throw new UnknownSectionError(section);
}

/** PUT — jsonb sections replace `data` wholesale; table sections upsert one row. */
export async function writeSection(section: string, body: unknown): Promise<unknown> {
  if (isJsonSection(section)) {
    return prisma.sectionContent.upsert({
      where: { section },
      update: { data: body as never },
      create: { section, data: body as never },
    });
  }
  if (isTableSection(section)) {
    return getTableHandler(section).upsert(body as Record<string, unknown>);
  }
  throw new UnknownSectionError(section);
}

/** DELETE — table sections only; a jsonb section has nothing to "delete", only replace. */
export async function deleteFromSection(section: string, id: string): Promise<void> {
  if (isTableSection(section)) {
    await getTableHandler(section).remove(id);
    return;
  }
  throw new UnknownSectionError(section);
}
