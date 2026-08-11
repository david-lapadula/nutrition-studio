import { NextResponse } from "next/server";
import {
  foodCreateFromImport,
  foodInclude,
  toClientFood,
} from "@/lib/foods-db";
import { prisma } from "@/lib/prisma";
import type { FoodImportInput } from "@/types/food";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { foods?: FoodImportInput[] };
    const inputs = body.foods;

    if (!Array.isArray(inputs) || inputs.length === 0) {
      return NextResponse.json(
        { error: "Expected a non-empty foods array" },
        { status: 400 },
      );
    }

    const created = await prisma.$transaction(
      inputs.map((input) =>
        prisma.food.create({
          data: foodCreateFromImport(input),
          include: foodInclude,
        }),
      ),
    );

    return NextResponse.json(
      {
        imported: created.length,
        items: created.map(toClientFood),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to import foods" },
      { status: 500 },
    );
  }
}
