/*
  Warnings:

  - You are about to drop the column `phone` on the `personal_information` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "personal_information" DROP COLUMN "phone";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "phone" TEXT;
