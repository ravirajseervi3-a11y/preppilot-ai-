export async function POST(req: Request) {
  try {
    const { question, answer } = await req.json();

    if (!question || !answer) {
      return Response.json(
        {
          error: "Missing question or answer"
        },
        {
          status: 400
        }
      );
    }

    const prompt = `
You are an expert Product Management interview coach.

Evaluate this interview answer.

Question:
${question}

Answer:
${answer}

Return ONLY a valid JSON object.

Use exactly this format:

{
  "score": 85,
  "communication": 80,
  "product_thinking": 90,
  "prioritization": 85,
  "metrics": 75,
  "strengths": [
    "strength 1",
    "strength 2"
  ],
  "improvements": [
    "improvement 1",
    "improvement 2"
  ]
}

Rules:
- All scores must be numbers between 0 and 100.
- strengths must contain exactly 2 strings.
- improvements must contain exactly 2 strings.
- Do not use markdown.
- Do not use code fences.
- Do not add any text outside the JSON.
`;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error("GEMINI_API_KEY is missing");

      return Response.json(
        {
          error: "GEMINI_API_KEY is not configured"
        },
        {
          status: 500
        }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json"
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error(
        "Gemini API error:",
        response.status,
        errorText
      );

      return Response.json(
        {
          error: "Gemini request failed",
          details: errorText
        },
        {
          status: response.status
        }
      );
    }

    const data = await response.json();

    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      console.error(
        "Gemini returned no content:",
        JSON.stringify(data)
      );

      return Response.json(
        {
          error: "AI returned no content"
        },
        {
          status: 502
        }
      );
    }

    const cleaned = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    try {
      const parsed = JSON.parse(cleaned);

      return Response.json(parsed);
    } catch (parseError) {
      console.error(
        "Failed to parse Gemini JSON:",
        rawText
      );

      return Response.json(
        {
          error: "AI response was not valid JSON",
          raw: rawText
        },
        {
          status: 502
        }
      );
    }
  } catch (error) {
    console.error(
      "Evaluate route error:",
      error
    );

    return Response.json(
      {
        error: "Internal server error",
        details:
          error instanceof Error
            ? error.message
            : "Unknown error"
      },
      {
        status: 500
      }
    );
  }
}