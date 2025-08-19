/*
  Warnings:

  - The primary key for the `shareLinks` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - A unique constraint covering the columns `[token]` on the table `shareLinks` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "public"."shareLinks" DROP CONSTRAINT "shareLinks_fileId_fkey";

-- DropForeignKey
ALTER TABLE "public"."shareLinks" DROP CONSTRAINT "shareLinks_userId_fkey";

-- AlterTable
ALTER TABLE "public"."shareLinks" DROP CONSTRAINT "shareLinks_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ALTER COLUMN "fileId" SET DATA TYPE TEXT,
ALTER COLUMN "userId" SET DATA TYPE TEXT,
ALTER COLUMN "createdBy" SET DATA TYPE TEXT,
ADD CONSTRAINT "shareLinks_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE UNIQUE INDEX "shareLinks_token_key" ON "public"."shareLinks"("token");

-- AddForeignKey
ALTER TABLE "public"."shareLinks" ADD CONSTRAINT "shareLinks_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "public"."files"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."shareLinks" ADD CONSTRAINT "shareLinks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
