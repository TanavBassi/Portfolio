-- More detail about visits, only ever filled in after the visitor agrees
ALTER TABLE "page_views" ADD COLUMN "city" TEXT,
ADD COLUMN "region" TEXT,
ADD COLUMN "browser" TEXT,
ADD COLUMN "os" TEXT,
ADD COLUMN "screen" TEXT,
ADD COLUMN "language" TEXT,
ADD COLUMN "seconds" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "clicks" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "pageViewId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clicks_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "clicks_pageViewId_idx" ON "clicks"("pageViewId");
CREATE INDEX "clicks_createdAt_idx" ON "clicks"("createdAt");
ALTER TABLE "clicks" ADD CONSTRAINT "clicks_pageViewId_fkey" FOREIGN KEY ("pageViewId") REFERENCES "page_views"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- A plain number per day for everyone, with nothing about who they are
CREATE TABLE "daily_visits" (
    "day" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "daily_visits_pkey" PRIMARY KEY ("day")
);

-- The notice has to say what is now recorded. A notice edited in the dashboard is left alone.
UPDATE "section_content"
SET "data" = jsonb_set("data", '{message}', to_jsonb('Can I count your visit? It''s only for testing and learning. It records the page, your device and browser, your approximate city, how long you stay and what you click. Never your name, email, number or IP address.'::text))
WHERE "section" = 'cookieBanner'
  AND "data"->>'message' = 'Can I count your visit? It records the page, your type of device and your country, never your name or IP address.';
