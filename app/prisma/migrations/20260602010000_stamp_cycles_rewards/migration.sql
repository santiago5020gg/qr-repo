-- CreateEnum
CREATE TYPE "StampEventType" AS ENUM ('ADD', 'REMOVE');

-- CreateTable
CREATE TABLE "StampCycle" (
    "id" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "StampCycle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StampEvent" (
    "id" TEXT NOT NULL,
    "cycleId" TEXT NOT NULL,
    "type" "StampEventType" NOT NULL,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StampEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardEvent" (
    "id" TEXT NOT NULL,
    "cycleId" TEXT NOT NULL,
    "rewardText" TEXT NOT NULL,
    "deliveredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RewardEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StampCycle_membershipId_sequence_key" ON "StampCycle"("membershipId", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "RewardEvent_cycleId_key" ON "RewardEvent"("cycleId");

-- AddForeignKey
ALTER TABLE "StampCycle" ADD CONSTRAINT "StampCycle_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "Membership"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StampEvent" ADD CONSTRAINT "StampEvent_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "StampCycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StampEvent" ADD CONSTRAINT "StampEvent_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "Owner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardEvent" ADD CONSTRAINT "RewardEvent_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "StampCycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
