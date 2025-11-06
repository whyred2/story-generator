"use client";

import { useState } from "react";
import { estimateCostUSD } from "@/lib/cost";

type Story = {
  title: string;
  asRole: string;
  iWant: string;
  soThat: string;
  description: string;
};

type GenData = {
  stories: Story[];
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

export default function Home() {
  const [input, setInput] = useState("");
  const [stories, setStories] = useState<Story[]>([]);
  const [overview, setOverview] = useState<GenData | undefined>();
  const [loading, setLoading] = useState(false);

  const disabled = loading || input.trim().length === 0;

  async function onGenerate() {
    setLoading(true);
    setStories([]);
    setOverview(undefined);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userMessage: input }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Request failed");

      const data: GenData = json.data;
      setStories(data.stories ?? []);
      setOverview(data);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "An error occurred";
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  // Function for updating fields on the fly
  function updateField(i: number, key: keyof Story, value: string) {
    const next = [...stories];
    next[i] = { ...next[i], [key]: value };
    setStories(next);
  }

  // Cost calculation
  const tokenInfo = overview?.usage;
  const est = tokenInfo
    ? estimateCostUSD(tokenInfo.promptTokens, tokenInfo.completionTokens)
    : 0;

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      {/* Prompt input section */}
      <section className="space-y-2">
        <label htmlFor="prompt" className="block font-medium">
          What User Stories would you like suggestions for?
        </label>
        <textarea
          id="prompt"
          className="w-full border rounded p-3"
          placeholder="Suggest the user stories for the 'Platform Admin' role of an online shopping website."
          maxLength={250}
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="flex justify-between items-center">
          <div className="text-sm opacity-70">{input.length}/250</div>
          <button
            onClick={onGenerate}
            disabled={disabled}
            className="border rounded px-4 py-2 bg-blue-600 text-white disabled:bg-gray-300"
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
      </section>

      {overview && (
        <section className="border rounded p-4 bg-gray-50 dark:bg-neutral-900">
          <h2 className="font-semibold mb-2">Prompt Overview</h2>
          <div className="text-sm space-y-1">
            <div>Provider: OpenAI-compatible</div>
            <div>Model: {overview.model ?? "unknown"}</div>
            <div>Temperature: {overview.temperature ?? 0.2}</div>
            <div>Input length: {overview.inputLength ?? 0} chars</div>
            <div>Requested max_tokens: {overview.maxTokens ?? 900}</div>
            <div>Latency: {overview.latencyMs ?? 0} ms</div>
            <div>
              Tokens — prompt: {tokenInfo?.promptTokens ?? 0}, completion:{" "}
              {tokenInfo?.completionTokens ?? 0}, total:{" "}
              {tokenInfo?.totalTokens ?? 0}
            </div>
            <div>Estimated cost (USD): ${est.toFixed(6)}</div>
          </div>
        </section>
      )}

      {stories.length > 0 && (
        <section className="space-y-6">
          {stories.map((s, i) => (
            <fieldset key={i} className="border rounded p-4 space-y-3">
              <legend className="font-semibold px-2">Story {i + 1}</legend>

              <div className="space-y-1">
                <label className="block text-sm font-medium">Title</label>
                <input
                  className="w-full border rounded p-2"
                  value={s.title ?? ""}
                  onChange={(e) => updateField(i, "title", e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium">As a (role)</label>
                <input
                  className="w-full border rounded p-2"
                  value={s.asRole ?? ""}
                  onChange={(e) => updateField(i, "asRole", e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium">
                  I want (action)
                </label>
                <input
                  className="w-full border rounded p-2"
                  value={s.iWant ?? ""}
                  onChange={(e) => updateField(i, "iWant", e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium">
                  So that (outcome)
                </label>
                <input
                  className="w-full border rounded p-2"
                  value={s.soThat ?? ""}
                  onChange={(e) => updateField(i, "soThat", e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium">Description</label>
                <textarea
                  className="w-full border rounded p-2"
                  rows={4}
                  value={s.description ?? ""}
                  onChange={(e) =>
                    updateField(i, "description", e.target.value)
                  }
                />
              </div>
            </fieldset>
          ))}
        </section>
      )}
    </main>
  );
}
