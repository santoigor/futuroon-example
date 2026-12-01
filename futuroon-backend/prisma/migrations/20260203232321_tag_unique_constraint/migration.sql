/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `course_tag` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "course_tag_name_key" ON "course_tag"("name");
