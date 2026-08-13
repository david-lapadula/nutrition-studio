import { NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import {
  dayInclude,
  dayReplaceMealsData,
  toClientDay,
} from "@/lib/days-db";
import { prisma } from "@/lib/prisma";
import type { DayInput } from "@/types/day";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const body = (await request.json()) as DayInput;

    if (!body?.name?.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!Array.isArray(body.mealIds) || body.mealIds.length === 0) {
      return NextResponse.json(
        { error: "Add at least one meal" },
        { status: 400 },
      );
    }

    const existing = await prisma.day.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Day not found" }, { status: 404 });
    }

    const uniqueIds = [...new Set(body.mealIds)];
    const found = await prisma.meal.count({
      where: { id: { in: uniqueIds } },
    });
    if (found !== uniqueIds.length) {
      return NextResponse.json(
        { error: "One or more meals were not found" },
        { status: 400 },
      );
    }

    const row = await prisma.day.update({
      where: { id },
      data: {
        name: body.name.trim(),
        meals: {
          deleteMany: {},
          create: dayReplaceMealsData(body.mealIds),
        },
      },
      include: dayInclude,
    });

    return NextResponse.json(toClientDay(row));
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to update day" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    await prisma.day.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Day not found" }, { status: 404 });
    }

    console.error(error);
    return NextResponse.json(
      { error: "Failed to delete day" },
      { status: 500 },
    );
  }
}
