/*
  Warnings:

  - Added the required column `applySlug` to the `Job` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "JobApplication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jobId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "portfolioUrl" TEXT,
    "coverLetter" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "JobApplication_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Job" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jobRole" TEXT NOT NULL,
    "jobDescription" TEXT NOT NULL,
    "jobIdNumber" TEXT NOT NULL,
    "jobDatePost" DATETIME NOT NULL,
    "registrationDeadline" DATETIME NOT NULL,
    "jobLocation" TEXT NOT NULL,
    "qualification" TEXT NOT NULL,
    "preferredQualification" TEXT,
    "applyLink" TEXT NOT NULL,
    "applySlug" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Job" ("applyLink", "createdAt", "id", "jobDatePost", "jobDescription", "jobIdNumber", "jobLocation", "jobRole", "preferredQualification", "qualification", "registrationDeadline", "updatedAt") SELECT "applyLink", "createdAt", "id", "jobDatePost", "jobDescription", "jobIdNumber", "jobLocation", "jobRole", "preferredQualification", "qualification", "registrationDeadline", "updatedAt" FROM "Job";
DROP TABLE "Job";
ALTER TABLE "new_Job" RENAME TO "Job";
CREATE UNIQUE INDEX "Job_jobIdNumber_key" ON "Job"("jobIdNumber");
CREATE UNIQUE INDEX "Job_applySlug_key" ON "Job"("applySlug");
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
