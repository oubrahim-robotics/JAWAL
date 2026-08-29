-- AlterTable
ALTER TABLE "Guide" ADD COLUMN     "quizAnswers" INTEGER[] DEFAULT ARRAY[]::INTEGER[];
