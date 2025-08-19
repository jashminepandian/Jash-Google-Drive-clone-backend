-- AlterTable
ALTER TABLE "public"."files" ADD COLUMN     "document_with_weights" tsvector;

-- CreateIndex
CREATE INDEX "document_weights_idx" ON "public"."files" USING GIN ("document_with_weights");
