/*
  Warnings:

  - Added the required column `createdBy` to the `shareLinks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `expiresAt` to the `shareLinks` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."shareLinks" ADD COLUMN     "createdBy" UUID NOT NULL,
ADD COLUMN     "expiresAt" TIMESTAMP(3) NOT NULL;
