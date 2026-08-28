-- CreateEnum
CREATE TYPE "StayStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "Host" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "bio" TEXT NOT NULL,
    "photoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Host_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Stay" (
    "id" TEXT NOT NULL,
    "hostId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "address" TEXT,
    "pricePerNight" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "amenities" TEXT[],
    "photoUrl" TEXT,
    "status" "StayStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Stay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StayConversation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "hostId" TEXT NOT NULL,
    "stayId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StayConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StayMessage" (
    "id" TEXT NOT NULL,
    "stayConversationId" TEXT NOT NULL,
    "senderType" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StayMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Host_email_key" ON "Host"("email");

-- CreateIndex
CREATE INDEX "Stay_status_idx" ON "Stay"("status");

-- CreateIndex
CREATE INDEX "Stay_hostId_idx" ON "Stay"("hostId");

-- CreateIndex
CREATE INDEX "StayConversation_userId_idx" ON "StayConversation"("userId");

-- CreateIndex
CREATE INDEX "StayConversation_hostId_idx" ON "StayConversation"("hostId");

-- CreateIndex
CREATE INDEX "StayConversation_stayId_idx" ON "StayConversation"("stayId");

-- CreateIndex
CREATE UNIQUE INDEX "StayConversation_userId_stayId_key" ON "StayConversation"("userId", "stayId");

-- CreateIndex
CREATE INDEX "StayMessage_stayConversationId_idx" ON "StayMessage"("stayConversationId");

-- AddForeignKey
ALTER TABLE "Stay" ADD CONSTRAINT "Stay_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "Host"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayConversation" ADD CONSTRAINT "StayConversation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayConversation" ADD CONSTRAINT "StayConversation_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "Host"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayConversation" ADD CONSTRAINT "StayConversation_stayId_fkey" FOREIGN KEY ("stayId") REFERENCES "Stay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayMessage" ADD CONSTRAINT "StayMessage_stayConversationId_fkey" FOREIGN KEY ("stayConversationId") REFERENCES "StayConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
