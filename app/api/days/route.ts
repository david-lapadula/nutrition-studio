import { NextResponse } from "next/server";
import {
  dayCreateData,
  dayInclude,
  toClientDay,
} from "@/lib/days-db";
import { prisma } from "@/lib/prisma";
import type { DayInput } from "@/types/day";

export async function GET() {
  try {
    const rows = await prisma.day.findMany({
      include: dayInclude,
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json(rows.map(toClientDay));
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch days" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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

    const row = await prisma.day.create({
      data: dayCreateData(body),
      include: dayInclude,
    });

    return NextResponse.json(toClientDay(row), { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create day" },
      { status: 500 },
    );
  }
}
