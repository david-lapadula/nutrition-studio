import { NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import {
  mealFoodCreateFromItem,
  mealInclude,
  toClientMeal,
} from "@/lib/meals-db";
import { prisma } from "@/lib/prisma";
import type { MealInput } from "@/types/meal";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;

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

    const existing = await prisma.meal.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Meal not found" }, { status: 404 });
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

    const row = await prisma.meal.update({
      where: { id },
      data: {
        name: body.name.trim(),
        foods: {
          deleteMany: {},
          create: body.items.map(mealFoodCreateFromItem),
        },
      },
      include: mealInclude,
    });

    return NextResponse.json(toClientMeal(row));
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to update meal" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    await prisma.meal.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Meal not found" }, { status: 404 });
    }

    console.error(error);
    return NextResponse.json(
      { error: "Failed to delete meal" },
      { status: 500 },
    );
  }
}
