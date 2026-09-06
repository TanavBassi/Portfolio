-- AlterTable
ALTER TABLE "experience" ADD COLUMN     "description" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "era" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "accentColor" TEXT NOT NULL DEFAULT 'blue',
ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'professional',
ADD COLUMN     "icon" TEXT,
ADD COLUMN     "keyTakeaways" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'Production',
ADD COLUMN     "subtitle" TEXT,
ADD COLUMN     "year" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "skills" ADD COLUMN     "proficiency" INTEGER NOT NULL DEFAULT 80;

-- CreateTable
CREATE TABLE "certificates" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "issuer" TEXT NOT NULL,
    "issueDate" TEXT NOT NULL,
    "credentialId" TEXT,
    "icon" TEXT,
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "verifyUrl" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);
