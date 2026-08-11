import { NextResponse } from "next/server";
import { foodInclude, toClientFood } from "@/lib/foods-db";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { ids?: string[] };
    const ids = body.ids;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json([]);
    }

    const rows = await prisma.food.findMany({
      where: { id: { in: ids } },
      include: foodInclude,
      orderBy: { name: "asc" },
    });

    return NextResponse.json(rows.map(toClientFood));
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch foods by id" },
      { status: 500 },
    );
  }
}
