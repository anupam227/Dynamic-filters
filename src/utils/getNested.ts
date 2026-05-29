// Resolve a dot-path on an object: getNested(row, "address.city").
// Returns undefined for any missing segment.
export function getNested<T = unknown>(obj: unknown, path: string): T | undefined {
  if (obj == null) return undefined;
  const parts = path.split(".");
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[p];
  }
  return cur as T | undefined;
}
