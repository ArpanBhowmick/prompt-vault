/*
  Warnings:

  - Made the column `description` on table `Prompt` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Prompt" ALTER COLUMN "description" SET NOT NULL;
