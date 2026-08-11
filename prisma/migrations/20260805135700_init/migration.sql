-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "MealType" AS ENUM ('Breakfast', 'Lunch', 'Dinner', 'Snack');

-- CreateTable
CREATE TABLE "food" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brand" TEXT NOT NULL DEFAULT '',
    "carbs" DOUBLE PRECISION NOT NULL,
    "fat" DOUBLE PRECISION NOT NULL,
    "fiber" DOUBLE PRECISION NOT NULL,
    "sugar" DOUBLE PRECISION NOT NULL,
    "protein" DOUBLE PRECISION NOT NULL,
    "calories_100g" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "food_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "serving" (
    "id" TEXT NOT NULL,
    "food_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "grams_per_unit" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "serving_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meal" (
    "id" TEXT NOT NULL,
    "meal_type" "MealType" NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "meal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meal_food" (
    "id" TEXT NOT NULL,
    "meal_id" TEXT NOT NULL,
    "food_id" TEXT NOT NULL,
    "serving_id" TEXT,
    "serving_count" DOUBLE PRECISION,
    "grams" DOUBLE PRECISION NOT NULL,
    "calories" DOUBLE PRECISION NOT NULL,
    "protein" DOUBLE PRECISION NOT NULL,
    "carbs" DOUBLE PRECISION NOT NULL,
    "fat" DOUBLE PRECISION NOT NULL,
    "sugar" DOUBLE PRECISION NOT NULL,
    "fiber" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "meal_food_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "serving_food_id_idx" ON "serving"("food_id");

-- CreateIndex
CREATE INDEX "meal_food_meal_id_idx" ON "meal_food"("meal_id");

-- CreateIndex
CREATE INDEX "meal_food_food_id_idx" ON "meal_food"("food_id");

-- CreateIndex
CREATE INDEX "meal_food_serving_id_idx" ON "meal_food"("serving_id");

-- AddForeignKey
ALTER TABLE "serving" ADD CONSTRAINT "serving_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "food"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_food" ADD CONSTRAINT "meal_food_meal_id_fkey" FOREIGN KEY ("meal_id") REFERENCES "meal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_food" ADD CONSTRAINT "meal_food_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "food"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_food" ADD CONSTRAINT "meal_food_serving_id_fkey" FOREIGN KEY ("serving_id") REFERENCES "serving"("id") ON DELETE SET NULL ON UPDATE CASCADE;
