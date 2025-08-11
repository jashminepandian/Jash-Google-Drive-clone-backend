/*
  Warnings:

  - You are about to drop the column `created_at` on the `shareLinks` table. All the data in the column will be lost.
  - You are about to drop the column `created_by` on the `shareLinks` table. All the data in the column will be lost.
  - You are about to drop the column `expires_at` on the `shareLinks` table. All the data in the column will be lost.
  - You are about to drop the column `file_id` on the `shareLinks` table. All the data in the column will be lost.
  - You are about to drop the column `token` on the `shareLinks` table. All the data in the column will be lost.
  - Added the required column `fileId` to the `shareLinks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role` to the `shareLinks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `shareLinks` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."shareLinks" DROP CONSTRAINT "shareLinks_file_id_fkey";

-- DropIndex
DROP INDEX "public"."shareLinks_token_key";

-- AlterTable
ALTER TABLE "public"."shareLinks" DROP COLUMN "created_at",
DROP COLUMN "created_by",
DROP COLUMN "expires_at",
DROP COLUMN "file_id",
DROP COLUMN "token",
ADD COLUMN     "fileId" UUID NOT NULL,
ADD COLUMN     "role" TEXT NOT NULL,
ADD COLUMN     "userId" UUID NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."shareLinks" ADD CONSTRAINT "shareLinks_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "public"."files"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."shareLinks" ADD CONSTRAINT "shareLinks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
