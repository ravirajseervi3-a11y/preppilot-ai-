export async function POST(req: Request) {
  try {
    const { question, answer } = await req.json();

    if (!question || !answer) {
      return Response.json(
        { error: "Missing 'question' or 'answer' in request body" },
        { status: 400 }
      );
    }

    const prompt = `You are an expert Product Management interview coach.

Evaluate the following interview answer.

Question: ${question}

Answer: ${answer}

Respond with ONLY a valid JSON object (no markdown, no code fences, no extra text) in exactly this shape:

{
  "score": <number 0-100>,
  "communication": <number 0-100>,
  "product_thinking": <number 0-100>,
  "prioritization": <number 0-100>,
  "metrics": <number 0-100>,
  "strengths": ["<string>", "<string>"],
  "improvements": ["<string>", "<string>"]
}`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY as string,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini error:", response.status, errorText);
      return Response.json(
        { error: "Gemini request failed", details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      console.error("No content in Gemini response:", JSON.stringify(data));
      return Response.json(
        { error: "AI returned no content" },
        { status: 502 }
      );
    }

    // Strip markdown code fences in case the model adds them anyway
    const cleaned = rawText.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("Failed to parse AI JSON:", rawText);
      return Response.json(
        { error: "AI response was not valid JSON", raw: rawText },
        { status: 502 }
      );
    }

    return Response.json(parsed);
  } catch (err) {
    console.error("evaluate route error:", err);
    return Response.json(
      { error: "Internal server error", details: (err as Error).message },
      { status: 500 }
    );
  }
}