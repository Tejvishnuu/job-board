-- CreateTable
CREATE TABLE "Job" (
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "Job_jobIdNumber_key" ON "Job"("jobIdNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");
