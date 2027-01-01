-- IF NOT EXISTS: a database used with the closed Figma redesign branch already has this table
CREATE TABLE IF NOT EXISTS "certificates" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "issuer" TEXT NOT NULL,
    "issueDate" TEXT NOT NULL,
    "credentialId" TEXT,
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "verifyUrl" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);
