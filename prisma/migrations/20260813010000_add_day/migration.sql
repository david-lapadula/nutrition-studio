-- CreateTable
CREATE TABLE "day" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "day_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "day_meal" (
    "id" TEXT NOT NULL,
    "day_id" TEXT NOT NULL,
    "meal_id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "day_meal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "day_meal_day_id_idx" ON "day_meal"("day_id");

-- CreateIndex
CREATE INDEX "day_meal_meal_id_idx" ON "day_meal"("meal_id");

-- AddForeignKey
ALTER TABLE "day_meal" ADD CONSTRAINT "day_meal_day_id_fkey" FOREIGN KEY ("day_id") REFERENCES "day"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_meal" ADD CONSTRAINT "day_meal_meal_id_fkey" FOREIGN KEY ("meal_id") REFERENCES "meal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
