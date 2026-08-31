export async function POST(req: Request) {
  try {
    const { question, answer } = await req.json();

    if (!question || !answer) {
      return Response.json(
        { error: "Missing question or answer" },
        { status: 400 }
      );
    }

    const prompt = `You are an expert Product Management interview coach.

Evaluate this interview answer.

Question:
${question}

Answer:
${answer}

Return ONLY valid JSON.

Use exactly this format:

{
  "score": 85,
  "communication": 80,
  "product_thinking": 90,
  "prioritization": 85,
  "metrics": 75,
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"]
}

All scores must be numbers between 0 and 100.
Do not use markdown.
Do not use code fences.
Do not add any text outside the JSON.`;

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "OPENROUTER_API_KEY is missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": "https://your-app.vercel.app",
          "X-Title": "AI Interview Coach"
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b:free",
          messages: [
            {
              role: "user",
              content: prompt
            }
          ]
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error("OpenRouter error:", errorText);

      return Response.json(
        {
          error: "OpenRouter request failed",
          details: errorText
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    const rawText = data?.choices?.[0]?.message?.content;

    if (!rawText) {
      console.error("No AI response:", JSON.stringify(data));

      return Response.json(
        { error: "AI returned no content" },
        { status: 502 }
      );
    }

    const cleaned = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    try {
      const parsed = JSON.parse(cleaned);
      return Response.json(parsed);
    } catch (error) {
      console.error("Invalid JSON from AI:", rawText);

      return Response.json(
        {
          error: "AI response was not valid JSON",
          raw: rawText
        },
        { status: 502 }
      );
    }

  } catch (error) {
    console.error("Evaluate route error:", error);

    return Response.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}