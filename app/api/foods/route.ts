import { NextResponse } from "next/server";
import {
  foodCreateFromInput,
  foodInclude,
  toClientFood,
} from "@/lib/foods-db";
import { prisma } from "@/lib/prisma";
import type { FoodInput } from "@/types/food";

const DEFAULT_PAGE_SIZE = 8;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
    const pageSize = Math.max(
      1,
      Math.min(100, Number(searchParams.get("pageSize") ?? DEFAULT_PAGE_SIZE) || DEFAULT_PAGE_SIZE),
    );
    const query = searchParams.get("query")?.trim() ?? "";

    const where = query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { brand: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [total, rows] = await Promise.all([
      prisma.food.count({ where }),
      prisma.food.findMany({
        where,
        include: foodInclude,
        orderBy: { name: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({
      items: rows.map(toClientFood),
      total,
      page,
      pageSize,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch foods" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as FoodInput;

    if (!body?.name?.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const row = await prisma.food.create({
      data: foodCreateFromInput(body),
      include: foodInclude,
    });

    return NextResponse.json(toClientFood(row), { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create food" },
      { status: 500 },
    );
  }
}
