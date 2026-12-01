/*
  Warnings:

  - You are about to drop the column `nome` on the `course_tag` table. All the data in the column will be lost.
  - You are about to drop the column `curso_id` on the `course_tag_course` table. All the data in the column will be lost.
  - You are about to drop the column `curso_tag` on the `course_tag_course` table. All the data in the column will be lost.
  - Added the required column `name` to the `course_tag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `course_id` to the `course_tag_course` table without a default value. This is not possible if the table is not empty.
  - Added the required column `course_tag` to the `course_tag_course` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "course_tag_course" DROP CONSTRAINT "course_tag_course_curso_id_fkey";

-- DropForeignKey
ALTER TABLE "course_tag_course" DROP CONSTRAINT "course_tag_course_curso_tag_fkey";

-- AlterTable
ALTER TABLE "course_tag" DROP COLUMN "nome",
ADD COLUMN     "name" VARCHAR(255) NOT NULL;

-- AlterTable
ALTER TABLE "course_tag_course" DROP COLUMN "curso_id",
DROP COLUMN "curso_tag",
ADD COLUMN     "course_id" BIGINT NOT NULL,
ADD COLUMN     "course_tag" BIGINT NOT NULL;

-- AddForeignKey
ALTER TABLE "course_tag_course" ADD CONSTRAINT "course_tag_course_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_tag_course" ADD CONSTRAINT "course_tag_course_course_tag_fkey" FOREIGN KEY ("course_tag") REFERENCES "course_tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
