// Tiny CSV exporter — escapes commas, quotes, and newlines per RFC 4180.
import { getNested } from "./getNested";

const escape = (raw: unknown): string => {
  if (raw == null) return "";
  let s: string;
  if (Array.isArray(raw)) s = raw.join("; ");
  else if (typeof raw === "object") s = JSON.stringify(raw);
  else s = String(raw);
  if (/[",\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
};

export function exportToCsv<T>(
  rows: T[],
  columns: Array<{ key: string; label: string }>,
  filename = "export.csv"
) {
  const header = columns.map((c) => escape(c.label)).join(",");
  const body = rows.map((r) =>
    columns.map((c) => escape(getNested(r, c.key))).join(",")
  );
  const csv = [header, ...body].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
