import llm from "@/config/llm.json";

export function estimateCostUSD(promptT: number, completionT: number) {
  const $p = (promptT / 1000) * llm.pricePer1kPromptTokensUSD;
  const $c = (completionT / 1000) * llm.pricePer1kCompletionTokensUSD;
  return $p + $c;
}
