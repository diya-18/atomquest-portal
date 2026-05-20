-- CreateEnum
CREATE TYPE "ProgressStatus" AS ENUM ('NOT_STARTED', 'ON_TRACK', 'COMPLETED');

-- AlterTable
ALTER TABLE "CheckIn" ADD COLUMN     "managerComment" TEXT,
ADD COLUMN     "managerCommentedAt" TIMESTAMP(3),
ADD COLUMN     "status" "ProgressStatus" NOT NULL DEFAULT 'NOT_STARTED';

-- AlterTable
ALTER TABLE "Goal" ADD COLUMN     "progressStatus" "ProgressStatus" NOT NULL DEFAULT 'NOT_STARTED',
ADD COLUMN     "thrustArea" TEXT NOT NULL DEFAULT 'Business Impact';
