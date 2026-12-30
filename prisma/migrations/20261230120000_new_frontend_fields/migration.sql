-- Fields the new frontend shows. All have defaults, so existing rows keep working.
ALTER TABLE "projects" ADD COLUMN "kind" TEXT NOT NULL DEFAULT '',
ADD COLUMN "points" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "tone" TEXT NOT NULL DEFAULT 'pine',
ADD COLUMN "art" TEXT;

ALTER TABLE "experience" ADD COLUMN "place" TEXT NOT NULL DEFAULT '';
