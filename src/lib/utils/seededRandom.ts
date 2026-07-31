// Deterministic pseudo-random number generator to prevent React SSR hydration mismatch errors
export function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9999.857 + 1.618) * 10000;
  return x - Math.floor(x);
}
