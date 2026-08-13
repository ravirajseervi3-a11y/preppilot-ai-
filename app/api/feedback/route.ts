import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    return NextResponse.json({
      success: true,
      message: "Feedback API is working.",
      data: body,
    });
  } catch (error) {
    console.error("Feedback API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Invalid request.",
      },
      {
        status: 400,
      }
    );
  }
}