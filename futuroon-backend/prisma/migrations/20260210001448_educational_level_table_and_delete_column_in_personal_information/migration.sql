/*
  Warnings:

  - You are about to drop the column `education_level` on the `personal_information` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "personal_information" DROP COLUMN "education_level";

-- AlterTable
ALTER TABLE "students" ADD COLUMN     "educational_level_id" INTEGER;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "educational_level_id" INTEGER;

-- CreateTable
CREATE TABLE "educational_level" (
    "id" SERIAL NOT NULL,
    "level" TEXT NOT NULL,

    CONSTRAINT "educational_level_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "educational_level_level_key" ON "educational_level"("level");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_educational_level_id_fkey" FOREIGN KEY ("educational_level_id") REFERENCES "educational_level"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_educational_level_id_fkey" FOREIGN KEY ("educational_level_id") REFERENCES "educational_level"("id") ON DELETE SET NULL ON UPDATE CASCADE;
