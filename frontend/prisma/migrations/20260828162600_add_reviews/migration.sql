-- CreateTable
CREATE TABLE "GuideReview" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "guideId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GuideReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StayReview" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "stayId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StayReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GuideReview_guideId_idx" ON "GuideReview"("guideId");

-- CreateIndex
CREATE UNIQUE INDEX "GuideReview_userId_guideId_key" ON "GuideReview"("userId", "guideId");

-- CreateIndex
CREATE INDEX "StayReview_stayId_idx" ON "StayReview"("stayId");

-- CreateIndex
CREATE UNIQUE INDEX "StayReview_userId_stayId_key" ON "StayReview"("userId", "stayId");

-- AddForeignKey
ALTER TABLE "GuideReview" ADD CONSTRAINT "GuideReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuideReview" ADD CONSTRAINT "GuideReview_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Guide"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayReview" ADD CONSTRAINT "StayReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayReview" ADD CONSTRAINT "StayReview_stayId_fkey" FOREIGN KEY ("stayId") REFERENCES "Stay"("id") ON DELETE CASCADE ON UPDATE CASCADE;
