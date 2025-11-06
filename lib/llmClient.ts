import llm from "@/config/llm.json";
import prompts from "@/config/prompts.json";

export type LLMResponse = {
  stories: {
    title: string;
    asRole: string;
    iWant: string;
    soThat: string;
    description: string;
  }[];
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model?: string;
  temperature?: number;
  maxTokens?: number;
  inputLength?: number;
  latencyMs?: number;
};

export async function generateStories(
  userMessage: string
): Promise<LLMResponse> {
  const controller = new AbortController();
  const started = Date.now();

  const timeoutId = setTimeout(
    () => controller.abort(),
    llm.requestTimeoutMs || 30000
  );

  const prompt = buildSystemPrompt(userMessage);

  try {
    const res = await fetch(`${llm.baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: llm.model,
        temperature: llm.temperature,
        max_tokens: llm.maxTokens,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "Return only valid JSON matching the requested schema.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`LLM error ${res.status}: ${text}`);
    }

    const json = await res.json();
    const latencyMs = Date.now() - started;
    const usage = json.usage ?? undefined;

    let parsedStories: LLMResponse["stories"] = [];

    try {
      if (
        json.choices &&
        json.choices[0] &&
        json.choices[0].message &&
        json.choices[0].message.content
      ) {
        parsedStories =
          JSON.parse(json.choices[0].message.content).stories ?? [];
      }
    } catch (e) {
      console.error("Failed to parse stories from LLM response", e);
      parsedStories = [];
    }

    return {
      stories: parsedStories.slice(0, 5),
      usage: usage
        ? {
            promptTokens: usage.prompt_tokens ?? 0,
            completionTokens: usage.completion_tokens ?? 0,
            totalTokens: usage.total_tokens ?? 0,
          }
        : undefined,
      model: json.model ?? llm.model,
      temperature: llm.temperature,
      maxTokens: llm.maxTokens,
      inputLength: userMessage.length,
      latencyMs,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`Request timed out after ${llm.requestTimeoutMs}ms`);
    }
    throw error;
  }
}

function buildSystemPrompt(userMessage: string): string {
  const lines: string[] = prompts["backlog.identifyStories"].template;
  return lines.join("\n").replace("{{user_message}}", userMessage);
}
