import { NextRequest, NextResponse } from "next/server";

interface EvaluateRequestBody {
  question: string;
  answer: string;
}

interface GroqChoice {
  message: {
    content: string;
  };
}

interface GroqResponse {
  choices: GroqChoice[];
}

export async function POST(req: NextRequest) {
  try {
    const body: EvaluateRequestBody = await req.json();

    const { question, answer } = body;

    if (!question || !answer) {
      return NextResponse.json(
        {
          error: "Question and answer are required.",
        },
        {
          status: 400,
        }
      );
    }

    const prompt = `
You are an experienced Product Management interviewer.

Question:
${question}

Candidate's answer:
${answer}

Evaluate this answer as a real PM interview.

Return ONLY valid JSON.

{
  "score": 0,
  "communication": 0,
  "product_thinking": 0,
  "prioritization": 0,
  "metrics": 0,
  "strengths": [],
  "improvements": []
}

Rules:

- score must be 0-100
- communication must be 0-100
- product_thinking must be 0-100
- prioritization must be 0-100
- metrics must be 0-100
- strengths must contain short useful points
- improvements must contain short useful points
- JSON only
- no markdown
- no explanation
`;

    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },

        body: JSON.stringify({
          model: "llama-3.1-8b-instant",

          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],

          temperature: 0.4,
        }),
      }
    );

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();

      return NextResponse.json(
        {
          error: `Groq API error: ${errorText}`,
        },
        {
          status: 500,
        }
      );
    }

    const data: GroqResponse =
      await groqResponse.json();

    const rawContent =
      data.choices?.[0]?.message?.content || "";

    const cleaned = rawContent
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let feedback;

    try {
      feedback = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        {
          error: "Could not parse AI response.",
          raw: rawContent,
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json(feedback);
  } catch (error) {
    console.error("EVALUATE ERROR:", error);

    return NextResponse.json(
      {
        error: "Something went wrong evaluating the answer.",
      },
      {
        status: 500,
      }
    );
  }
}