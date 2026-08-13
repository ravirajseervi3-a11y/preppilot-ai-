import { NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";
import { resumePrompt } from "@/lib/resumePrompt";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const file = formData.get("resume") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Please upload a resume." },
        { status: 400 }
      );
    }

    // Temporary resume text
    // Later we'll replace this with real PDF parsing.
    const resumeText = `
Product Manager Intern

Skills:
SQL
Figma
Agile
Market Research
Product Strategy

Projects:
Built an AI Interview Coach.
Created Product Requirement Documents.
Worked on Product Roadmaps.
`;

    const prompt = resumePrompt(resumeText);

    const aiResponse = await askGroq(prompt);

    let parsed;

    try {
      parsed = JSON.parse(aiResponse);
    } catch (err) {
      console.error(err);

      return NextResponse.json(
        {
          error: "AI returned invalid JSON.",
          raw: aiResponse,
        },
        {
          status: 500,
        }
      );
    }

    // Save analysis to Supabase
    const { error } = await supabase.from("resume_analysis").insert({
      user_email: "demo@preppilot.ai",
      resume_score: parsed.resumeScore,
      ats_score: parsed.atsScore,
      summary: parsed.summary,
      final_verdict: parsed.finalVerdict,
    });

    if (error) {
      console.error(error);
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
}