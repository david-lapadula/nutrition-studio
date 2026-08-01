import { NextResponse } from "next/server";
import { fetchCnfNutrientsFromSource } from "@/lib/cnf";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!id || Number.isNaN(Number(id))) {
    return NextResponse.json({ error: "Invalid food code" }, { status: 400 });
  }

  try {
    const nutrients = await fetchCnfNutrientsFromSource(id);
    return NextResponse.json(nutrients);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch nutrient amounts" },
      { status: 502 },
    );
  }
}
