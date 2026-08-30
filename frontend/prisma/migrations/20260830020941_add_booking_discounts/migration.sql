-- AlterTable
ALTER TABLE "GuideBooking" ADD COLUMN     "discountPercent" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "originalPrice" INTEGER;

-- AlterTable
ALTER TABLE "ServiceBooking" ADD COLUMN     "discountPercent" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "originalPrice" INTEGER;

-- AlterTable
ALTER TABLE "StayBooking" ADD COLUMN     "discountPercent" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "originalPrice" INTEGER;
