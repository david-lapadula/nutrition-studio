import { NextResponse } from "next/server";
import {
  mealCreateData,
  mealInclude,
  toClientMeal,
} from "@/lib/meals-db";
import { prisma } from "@/lib/prisma";
import type { MealInput } from "@/types/meal";

export async function GET() {
  try {
    const rows = await prisma.meal.findMany({
      include: mealInclude,
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json(rows.map(toClientMeal));
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch meals" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MealInput;

    if (!body?.name?.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Add at least one food" },
        { status: 400 },
      );
    }

    const foodIds = [...new Set(body.items.map((item) => item.foodId))];
    const found = await prisma.food.count({
      where: { id: { in: foodIds } },
    });
    if (found !== foodIds.length) {
      return NextResponse.json(
        { error: "One or more foods were not found in the library" },
        { status: 400 },
      );
    }

    const row = await prisma.meal.create({
      data: mealCreateData(body),
      include: mealInclude,
    });

    return NextResponse.json(toClientMeal(row), { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create meal" },
      { status: 500 },
    );
  }
}
