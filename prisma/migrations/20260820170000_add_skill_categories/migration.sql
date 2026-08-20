-- Convert Skill.category from a fixed enum to a real, admin-manageable
-- table, and add an optional imageUrl for real (Cloudinary) logos
-- alongside the existing lucide icon name. Existing skill rows are
-- preserved and repointed at the matching new category row.

-- CreateTable
CREATE TABLE "skill_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "skill_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "skill_categories_name_key" ON "skill_categories"("name");

-- Seed one category row per existing enum value, preserving the
-- previous display order (frontend, mobile, backend, database, tools).
INSERT INTO "skill_categories" ("id", "name", "order") VALUES
  ('4d0410b9-d4ae-4cf6-9ea4-d0c6d7af090e', 'frontend', 0),
  ('c2cc4f06-ca75-4fa1-8ec5-40a16d9adebf', 'mobile', 1),
  ('d3ab613d-ecf0-4834-9ab2-fcde8a6291c9', 'backend', 2),
  ('37aa2fea-2f6b-4651-a9bb-8908830a8950', 'database', 3),
  ('dfb3ed4e-d835-4145-9480-d2794a086880', 'tools', 4);

-- Add the new columns on skills, nullable for now so we can backfill.
ALTER TABLE "skills" ADD COLUMN "categoryId" TEXT;
ALTER TABLE "skills" ADD COLUMN "imageUrl" TEXT;

-- Point every existing skill at the category row matching its old
-- enum value.
UPDATE "skills" s
SET "categoryId" = c."id"
FROM "skill_categories" c
WHERE c."name" = s."category"::TEXT;

-- Now that every row has a categoryId, enforce it and drop the old column/enum.
ALTER TABLE "skills" ALTER COLUMN "categoryId" SET NOT NULL;
ALTER TABLE "skills" ALTER COLUMN "icon" DROP NOT NULL;
ALTER TABLE "skills" DROP COLUMN "category";
DROP TYPE "SkillCategory";

-- AddForeignKey
ALTER TABLE "skills" ADD CONSTRAINT "skills_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "skill_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
