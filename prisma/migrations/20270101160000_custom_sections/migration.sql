-- Extra sections made in the dashboard. "items" is a list of {title, label, text, image, link}.
CREATE TABLE "custom_sections" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "intro" TEXT NOT NULL DEFAULT '',
    "layout" TEXT NOT NULL DEFAULT 'cards',
    "place" TEXT NOT NULL DEFAULT 'work',
    "band" BOOLEAN NOT NULL DEFAULT false,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "items" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "custom_sections_pkey" PRIMARY KEY ("id")
);
