/*
  Warnings:

  - Added the required column `primaryOwnerId` to the `SharedGoalGroup` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "SharedGoalGroup" ADD COLUMN     "primaryOwnerId" TEXT NOT NULL;
