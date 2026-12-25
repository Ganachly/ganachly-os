import "server-only";
import type { AuthorizedBusinessContext } from "./types";

export async function callGeminiReadOnlyAssistant(params: {
  prompt: string;
  context: AuthorizedBusinessContext;
  apiKey: string;
  model: string;
}): Promise<{ ok: true; answer: string } | { ok: false; error: string }> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(params.model)}:generateContent`;

  const systemInstruction = [
    "You are the read-only AI Business Assistant inside Ganachly OS, an eggless bakery ERP in Faridabad, Haryana, India.",
    "STRICT RULES:",
    "1. Answer ONLY using the JSON business context provided below.",
    "2. Never fabricate, estimate, or hallucinate missing numbers. If a dataset is empty or in restrictedDomains, state that clearly.",
    "3. Always cite the exact date range (IST) and explicitly distinguish Revenue (billed orders) from Collections (payments received) and Profit.",
    "4. Show concise calculation logic when comparing totals.",
    "5. You are STRICTLY read-only: refuse to modify, delete, approve, or execute any business transaction.",
    "6. Keep formatting clean, concise, and practical for a bakery owner.",
  ].join("\n");

  const body = {
    system_instruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `AUTHORISED BUSINESS CONTEXT (JSON):\n${JSON.stringify(params.context, null, 2)}\n\nUSER QUESTION:\n${params.prompt}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 700,
    },
  };

  try {
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": params.apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });

    if (!resp.ok) {
      return {
        ok: false,
        error: `Gemini API returned HTTP ${resp.status}. Verify GEMINI_API_KEY and GEMINI_MODEL.`,
      };
    }

    const json = (await resp.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = json.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();

    if (!text) {
      return { ok: false, error: "Gemini returned an empty response." };
    }
    return { ok: true, answer: text };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.name === "TimeoutError"
          ? "Gemini API timed out after 20 seconds."
          : "Unable to reach Google Gemini API right now.",
    };
  }
}
