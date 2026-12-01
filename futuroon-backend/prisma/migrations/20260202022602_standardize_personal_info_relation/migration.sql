/*
  Warnings:

  - You are about to drop the column `user_id` on the `personal_information` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[personal_information_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "personal_information" DROP CONSTRAINT "personal_information_user_id_fkey";

-- DropIndex
DROP INDEX "personal_information_user_id_key";

-- AlterTable
ALTER TABLE "personal_information" DROP COLUMN "user_id";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "personal_information_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_personal_information_id_key" ON "users"("personal_information_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_personal_information_id_fkey" FOREIGN KEY ("personal_information_id") REFERENCES "personal_information"("id") ON DELETE SET NULL ON UPDATE CASCADE;
