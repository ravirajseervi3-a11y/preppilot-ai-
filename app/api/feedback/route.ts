import { NextResponse } from "next/server";
import { askGroq } from "@/lib/groq";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const prompt = `
You are a Senior Product Manager at Google.

Evaluate the candidate's interview answer.

Interview Question:
${body.question}

Candidate Answer:
${body.answer}

Return ONLY valid JSON.

{
  "score": 8,
  "skills": {
    "communication": 8,
    "productThinking": 9,
    "prioritization": 7,
    "metrics": 6
  },
  "strengths": [
    "..."
  ],
  "weaknesses": [
    "..."
  ],
  "improvements": [
    "..."
  ],
  "idealAnswer": "..."
}

Rules:
- Return JSON only.
- No markdown.
- No explanation.
`;

    const response = await askGroq(prompt);

    let feedback;

    try {
      feedback = JSON.parse(response);
    } catch {
      feedback = {
        score: 0,
        skills: {
          communication: 0,
          productThinking: 0,
          prioritization: 0,
          metrics: 0,
        },
        strengths: [],
        weaknesses: [],
        improvements: [],
        idealAnswer: "AI returned an invalid response.",
      };
    }

    return NextResponse.json({
      feedback,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json({
      feedback: {
        score: 0,
        skills: {
          communication: 0,
          productThinking: 0,
          prioritization: 0,
          metrics: 0,
        },
        strengths: [],
        weaknesses: [],
        improvements: [],
        idealAnswer: "Something went wrong.",
      },
    });
  }
}