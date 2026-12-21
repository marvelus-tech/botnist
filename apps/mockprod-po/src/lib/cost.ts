export function estimateTokenCostUsd(
  input: number,
  output: number,
): number | null {
  const inPerM = Number(process.env.NEXT_PUBLIC_GROK_INPUT_COST_PER_M ?? "");
  const outPerM = Number(process.env.NEXT_PUBLIC_GROK_OUTPUT_COST_PER_M ?? "");
  const inServer = Number(process.env.GROK_INPUT_COST_PER_M ?? "0.20");
  const outServer = Number(process.env.GROK_OUTPUT_COST_PER_M ?? "0.50");
  const inRate = Number.isFinite(inPerM) && inPerM > 0 ? inPerM : inServer;
  const outRate = Number.isFinite(outPerM) && outPerM > 0 ? outPerM : outServer;
  return (input / 1_000_000) * inRate + (output / 1_000_000) * outRate;
}