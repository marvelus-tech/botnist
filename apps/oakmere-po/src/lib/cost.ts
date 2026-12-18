export function estimateTokenCostUsd(
  input: number,
  output: number,
): number | null {
  const inPerM = Number(process.env.NEXT_PUBLIC_HAIKU_INPUT_COST_PER_M ?? "");
  const outPerM = Number(process.env.NEXT_PUBLIC_HAIKU_OUTPUT_COST_PER_M ?? "");
  const inServer = Number(process.env.HAIKU_INPUT_COST_PER_M ?? "0.25");
  const outServer = Number(process.env.HAIKU_OUTPUT_COST_PER_M ?? "1.25");
  const inRate = Number.isFinite(inPerM) && inPerM > 0 ? inPerM : inServer;
  const outRate = Number.isFinite(outPerM) && outPerM > 0 ? outPerM : outServer;
  return (input / 1_000_000) * inRate + (output / 1_000_000) * outRate;
}