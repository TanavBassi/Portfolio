import "dotenv/config";
import { defaults } from "../data/content";
import { prisma } from "../lib/prisma";

// npm run db:redesign   updates the text the 3D redesign changed: buttons, menu, AI section,
// contact heading, the smaller projects and the six technology groups. Anything edited in the dashboard is left alone.

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// What each part said before the redesign
const OLD = {
  buttons: ["See my work", "Download CV"],
  menu: ["Work", "Experience", "Skills", "Contact"],
  ai: ["Development", "Design", "Research and debugging", "Product", "Staying in control"],
  contact: "Have a role or a project in mind? Write to me.",
  groups: ["Frontend and mobile", "State and offline storage", "Backend and real-time", "Databases", "Security and sign-in", "System design and tools"],
};

async function main() {
  const rows = await prisma.sectionContent.findMany();
  const read = <K extends "hero" | "navbar" | "ai" | "contact" | "projectsMeta">(k: K) =>
    ({ ...defaults[k], ...(rows.find((r) => r.section === k)?.data as object | undefined) }) as (typeof defaults)[K];
  const save = (section: string, data: object) =>
    prisma.sectionContent.update({ where: { section }, data: { data: data as never } });
  const report = (what: string, done: boolean) => console.log(`${done ? "Updated" : "Left alone (already changed)"}: ${what}`);

  const hero = read("hero");
  const buttons = same(hero.ctaButtons.map((b) => b.label), OLD.buttons);
  if (buttons) await save("hero", { ...hero, ctaButtons: defaults.hero.ctaButtons });
  report("opening screen buttons", buttons);

  const navbar = read("navbar");
  const menu = same(navbar.items.map((i) => i.label), OLD.menu);
  if (menu) await save("navbar", { ...navbar, items: defaults.navbar.items });
  report("menu", menu);

  const ai = read("ai");
  const points = same(ai.points.map((p) => p.area), OLD.ai);
  if (points) await save("ai", { ...ai, points: defaults.ai.points });
  report("AI section", points);

  const contact = read("contact");
  const heading = contact.heading === OLD.contact;
  if (heading) await save("contact", { ...contact, heading: defaults.contact.heading });
  report("contact heading", heading);

  const meta = read("projectsMeta");
  const title = meta.subtitle === "More you can try live";
  if (title) await save("projectsMeta", { ...meta, subtitle: defaults.projectsMeta.subtitle });
  report("heading of the smaller projects", title);

  // Details are only added to projects that have none yet
  for (const p of defaults.projects.filter((x) => !x.featured)) {
    const { count } = await prisma.project.updateMany({
      where: { title: p.title, featured: false, points: { isEmpty: true } },
      data: { description: p.description, tags: p.tags, points: p.points },
    });
    report(`project ${p.title}`, count > 0);
  }

  const groups = await prisma.skillCategory.findMany({ orderBy: { order: "asc" }, include: { skills: true } });
  const regroup = same(groups.map((g) => g.name), OLD.groups);
  if (regroup) {
    // Skills are moved, not recreated, so logos and anything added by hand survive
    await prisma.$transaction(async (tx) => {
      const skills = groups.flatMap((g) => g.skills);
      for (const g of groups) await tx.skillCategory.update({ where: { id: g.id }, data: { name: `old ${g.id}` } });
      let fallback = "";
      for (const [order, g] of defaults.skillGroups.entries()) {
        const { id } = await tx.skillCategory.create({ data: { name: g.name, order } });
        fallback = id;
        for (const [i, s] of g.skills.entries()) {
          const now = skills.find((x) => x.name === s.name);
          if (now) await tx.skill.update({ where: { id: now.id }, data: { categoryId: id, order: i } });
        }
      }
      // Skills the new groups don't name go in the last one
      const old = groups.map((g) => g.id);
      await tx.skill.updateMany({ where: { categoryId: { in: old } }, data: { categoryId: fallback, order: 99 } });
      await tx.skillCategory.deleteMany({ where: { id: { in: old } } });
    }, { timeout: 60_000 });
  }
  report("technology groups", regroup);

  const java = await prisma.skill.deleteMany({ where: { name: "Java" } });
  for (const s of await prisma.customSection.findMany({ where: { layout: "timeline" } })) {
    const items = s.items as { title: string }[];
    const rest = items.filter((x) => x.title !== "Java training");
    if (rest.length < items.length) await prisma.customSection.update({ where: { id: s.id }, data: { items: rest } });
  }
  report("Java removed", java.count > 0);

  for (const [name, group] of [["Cassandra", "Databases"], ["Memcached", "Databases"], ["Apache Kafka", "Real-time technologies"]]) {
    const category = await prisma.skillCategory.findUnique({ where: { name: group } });
    const missing = !(await prisma.skill.count({ where: { name } }));
    if (category && missing) await prisma.skill.create({ data: { name, categoryId: category.id, order: 3 } });
    report(`${name} added`, !!category && missing);
  }
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
