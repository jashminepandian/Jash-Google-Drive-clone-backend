/*
  Warnings:

  - Added the required column `token` to the `shareLinks` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."shareLinks" ADD COLUMN     "token" TEXT NOT NULL;
