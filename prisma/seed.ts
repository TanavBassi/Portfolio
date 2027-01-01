import "dotenv/config";
import bcrypt from "bcryptjs";
import { defaults } from "../data/content";
import { JSON_SECTIONS } from "../lib/content/registry";
import { prisma } from "../lib/prisma";

// npm run db:seed      creates the admin login and fills in anything that is empty
// npm run db:replace   also overwrites the site content with data/content.ts
const replace = process.argv.includes("--replace");

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.");
  if (password.length < 10) throw new Error("ADMIN_PASSWORD needs at least 10 characters.");

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({ where: { email }, update: { passwordHash }, create: { email, passwordHash } });
  console.log("Admin login ready");

  for (const section of JSON_SECTIONS) {
    const data = defaults[section] as never;
    await prisma.sectionContent.upsert({ where: { section }, update: replace ? { data } : {}, create: { section, data } });
  }

  await prisma.$transaction(async (tx) => {
    if (replace) {
      await tx.skill.deleteMany();
      await tx.skillCategory.deleteMany();
      await tx.project.deleteMany();
      await tx.experience.deleteMany();
      await tx.resumeEntry.deleteMany();
      await tx.certificate.deleteMany();
      await tx.customSection.deleteMany();
    }
    if (!(await tx.project.count())) {
      await tx.project.createMany({ data: defaults.projects.map((p, order) => ({ ...p, order })) });
    }
    if (!(await tx.resumeEntry.count())) {
      await tx.resumeEntry.createMany({ data: defaults.resume.map((r, order) => ({ ...r, order })) });
    }
    if (!(await tx.customSection.count())) {
      await tx.customSection.createMany({ data: defaults.sections.map((s, order) => ({ ...s, order })) });
    }
    if (!(await tx.certificate.count())) {
      await tx.certificate.createMany({ data: defaults.certificates.map((c, order) => ({ ...c, order })) });
    }
    if (!(await tx.experience.count())) {
      await tx.experience.createMany({ data: defaults.journey.map((j, order) => ({ ...j, icon: "", order })) });
    }
    if (!(await tx.skill.count())) {
      // The migrations add a few empty categories; start from our own list instead
      await tx.skillCategory.deleteMany();
      for (const [order, g] of defaults.skillGroups.entries()) {
        await tx.skillCategory.create({
          data: { name: g.name, order, skills: { create: g.skills.map((s, i) => ({ ...s, order: i })) } },
        });
      }
    }
  }, { timeout: 30_000 });
  console.log(replace ? "Site content replaced with data/content.ts" : "Site content ready");
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
