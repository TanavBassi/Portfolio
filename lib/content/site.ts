import { cache } from "react";
import { defaults } from "@/data/content";
import { hasDatabase, prisma } from "@/lib/prisma";
import type { CustomSection, SiteContent } from "./types";

const byOrder = { orderBy: { order: "asc" } } as const;

/**
 * Everything the public pages show: from the database, or data/content.ts without one.
 * cache() lets the layout, the page and its title share one read.
 */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  if (!hasDatabase) return defaults;
  try {
    const [sections, projects, resume, journey, groups, certificates, extra] = await Promise.all([
      prisma.sectionContent.findMany(),
      prisma.project.findMany(byOrder),
      prisma.resumeEntry.findMany(byOrder),
      prisma.experience.findMany(byOrder),
      prisma.skillCategory.findMany({ ...byOrder, include: { skills: byOrder } }),
      prisma.certificate.findMany(byOrder),
      prisma.customSection.findMany({ where: { visible: true }, ...byOrder }),
    ]);
    if (!sections.length) return defaults; // connected, but not seeded yet

    const content = {
      ...defaults, projects, resume, journey, certificates,
      sections: extra as unknown as CustomSection[],
      skillGroups: groups.filter((g) => g.skills.length),
    };
    for (const { section, data } of sections) {
      if (section in defaults) {
        const key = section as "hero";
        content[key] = { ...defaults[key], ...(data as object) };
      }
    }
    return content;
  } catch (err) {
    // On the live site, failing here makes Next.js keep serving the last good page.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.error("Could not read content from the database, showing data/content.ts instead.", err);
    return defaults;
  }
});
