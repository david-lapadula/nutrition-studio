import { NextResponse } from "next/server";
import { fetchCnfFoodsFromSource } from "@/lib/cnf";

export async function GET() {
  try {
    const foods = await fetchCnfFoodsFromSource();
    return NextResponse.json(foods);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch Canadian Nutrient File foods" },
      { status: 502 },
    );
  }
}
