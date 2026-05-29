// Pure functions that evaluate a FilterSpec against a row.
// No React, no MUI — keeps the engine portable and unit-testable.

import type { FieldDef, FilterCondition, FilterSpec } from "../types/filter";
import { getNested } from "./getNested";

const toStr = (v: unknown): string =>
  v == null ? "" : String(v).toLowerCase();

const toNum = (v: unknown): number | null => {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const toDate = (v: unknown): number | null => {
  if (v == null || v === "") return null;
  const d = new Date(v as string);
  const t = d.getTime();
  return Number.isFinite(t) ? t : null;
};

const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Evaluate one condition against one row. */
function matchOne(
  row: unknown,
  cond: FilterCondition,
  field: FieldDef
): boolean {
  const cell = getNested(row, cond.fieldKey);
  const val = cond.value;

  switch (cond.operator) {
    // ── text ────────────────────────────────────────────────────────────────
    case "equals":
      if (field.type === "number") return toNum(cell) === toNum(val);
      return toStr(cell) === toStr(val);
    case "contains":
      return toStr(cell).includes(toStr(val));
    case "starts_with":
      return toStr(cell).startsWith(toStr(val));
    case "ends_with":
      return toStr(cell).endsWith(toStr(val));
    case "not_contains":
      return !toStr(cell).includes(toStr(val));

    // ── number ──────────────────────────────────────────────────────────────
    case "gt": {
      const a = toNum(cell);
      const b = toNum(val);
      return a != null && b != null && a > b;
    }
    case "lt": {
      const a = toNum(cell);
      const b = toNum(val);
      return a != null && b != null && a < b;
    }
    case "gte": {
      const a = toNum(cell);
      const b = toNum(val);
      return a != null && b != null && a >= b;
    }
    case "lte": {
      const a = toNum(cell);
      const b = toNum(val);
      return a != null && b != null && a <= b;
    }

    // ── range (date / amount) ───────────────────────────────────────────────
    case "between": {
      const [from, to] = asArray(val) as [unknown, unknown];
      if (field.type === "date") {
        const c = toDate(cell);
        const f = toDate(from);
        const t = toDate(to);
        if (c == null) return false;
        if (f != null && c < f) return false;
        if (t != null && c > t) return false;
        return true;
      }
      const c = toNum(cell);
      const f = toNum(from);
      const t = toNum(to);
      if (c == null) return false;
      if (f != null && c < f) return false;
      if (t != null && c > t) return false;
      return true;
    }

    // ── select / boolean ────────────────────────────────────────────────────
    case "is":
      if (field.type === "boolean") return Boolean(cell) === Boolean(val);
      return toStr(cell) === toStr(val);
    case "is_not":
      return toStr(cell) !== toStr(val);

    // ── multiselect ────────────────────────────────────────────────────────
    case "in": {
      const set = new Set(asArray(val).map(toStr));
      return set.has(toStr(cell));
    }
    case "not_in": {
      const set = new Set(asArray(val).map(toStr));
      return !set.has(toStr(cell));
    }

    // ── array fields ────────────────────────────────────────────────────────
    case "contains_any": {
      const cellArr = asArray(cell).map(toStr);
      const wanted = asArray(val).map(toStr);
      return wanted.some((w) => cellArr.includes(w));
    }
    case "contains_all": {
      const cellArr = asArray(cell).map(toStr);
      const wanted = asArray(val).map(toStr);
      return wanted.every((w) => cellArr.includes(w));
    }
    case "not_contains_any": {
      const cellArr = asArray(cell).map(toStr);
      const wanted = asArray(val).map(toStr);
      return !wanted.some((w) => cellArr.includes(w));
    }

    default:
      return true;
  }
}

/**
 * Returns true if the condition is fully filled in and ready to be evaluated.
 * Partial / unfinished rows are skipped during application so the table doesn't
 * collapse to empty while a user is mid-typing.
 */
export function isConditionReady(cond: FilterCondition): boolean {
  const v = cond.value;
  if (cond.operator === "between") {
    const [a, b] = Array.isArray(v) ? v : [undefined, undefined];
    return a !== undefined && a !== "" && b !== undefined && b !== "";
  }
  if (cond.operator === "in" || cond.operator === "not_in" ||
      cond.operator === "contains_any" || cond.operator === "contains_all" ||
      cond.operator === "not_contains_any") {
    return Array.isArray(v) && v.length > 0;
  }
  if (cond.operator === "is" && typeof v === "boolean") return true;
  return v !== undefined && v !== null && v !== "";
}

/**
 * Apply a FilterSpec to rows.
 * Logic: AND across different fields, OR across same field (same fieldKey).
 */
export function applyFilters<T>(
  rows: T[],
  spec: FilterSpec,
  fieldDefs: FieldDef[]
): T[] {
  const ready = spec.conditions.filter(isConditionReady);
  if (ready.length === 0) return rows;

  const defByKey = new Map(fieldDefs.map((f) => [f.key, f]));

  // Group by fieldKey for OR within same field.
  const groups = new Map<string, FilterCondition[]>();
  for (const c of ready) {
    if (!groups.has(c.fieldKey)) groups.set(c.fieldKey, []);
    groups.get(c.fieldKey)!.push(c);
  }

  return rows.filter((row) => {
    // AND across groups.
    for (const [, conds] of groups) {
      // OR within group.
      const groupMatch = conds.some((c) => {
        const def = defByKey.get(c.fieldKey);
        if (!def) return true;
        return matchOne(row, c, def);
      });
      if (!groupMatch) return false;
    }
    return true;
  });
}
