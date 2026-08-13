import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { askGroq } from "@/lib/groq";

interface FeedbackRequest {
  question: string;
  answer: string;
}

interface Feedback {
  score: number;
  skills: {
    communication: number;
    productThinking: number;
    prioritization: number;
    metrics: number;
  };
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  idealAnswer: string;
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  try {
    const body: FeedbackRequest = await request.json();

    if (!body.question || !body.answer) {
      return NextResponse.json(
        {
          error: "Question and answer are required.",
        },
        { status: 400 }
      );
    }

    const prompt = `
You are a Senior Product Manager conducting a real Product Management interview.

Evaluate the candidate's answer.

Interview Question:
${body.question}

Candidate Answer:
${body.answer}

Return ONLY valid JSON.

Use this exact structure:

{
  "score": 8,
  "skills": {
    "communication": 8,
    "productThinking": 9,
    "prioritization": 7,
    "metrics": 6
  },
  "strengths": [
    "Short strength"
  ],
  "weaknesses": [
    "Short weakness"
  ],
  "improvements": [
    "Short improvement"
  ],
  "idealAnswer": "A strong example answer"
}

Rules:
- score must be between 0 and 100
- communication must be between 0 and 100
- productThinking must be between 0 and 100
- prioritization must be between 0 and 100
- metrics must be between 0 and 100
- Return JSON only.
- No markdown.
- No explanation outside JSON.
`;

    const groqResponse = await askGroq(prompt);

    let feedback: Feedback;

    try {
      const cleaned = groqResponse
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      feedback = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("Groq JSON Parse Error:", parseError);

      return NextResponse.json(
        {
          error: "AI returned invalid JSON.",
        },
        { status: 500 }
      );
    }

    // Save interview to Supabase
    const { error: supabaseError } = await supabase
      .from("interviews")
      .insert({
        question: body.question,
        answer: body.answer,
        score: feedback.score,
        communication: feedback.skills.communication,
        product_thinking: feedback.skills.productThinking,
        prioritization: feedback.skills.prioritization,
        metrics: feedback.skills.metrics,
      });

    if (supabaseError) {
      console.error("Supabase insert error:", supabaseError);

      return NextResponse.json(
        {
          error: "Failed to save interview.",
          details: supabaseError.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      feedback,
    });
  } catch (error) {
    console.error("Feedback API Error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong.",
      },
      { status: 500 }
    );
  }
}