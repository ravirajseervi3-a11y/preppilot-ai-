import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "This API route is no longer used. Please use /api/evaluate.",
    },
    { status: 410 }
  );
}