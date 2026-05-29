import { useEffect, useMemo, useRef, useState } from "react";
import { applyFilters } from "../utils/filterEngine";
import type { FieldDef, FilterCondition } from "../types/filter";

interface Options {
  /** localStorage key — when set, filters persist across reloads. */
  storageKey?: string;
  /** Debounce ms before recomputing the filtered set. Default 200ms. */
  debounceMs?: number;
}

/**
 * Memoized + debounced filter pipeline.
 * Returns the current conditions and the filtered rows.
 */
export function useFilters<T>(
  rows: T[],
  fields: FieldDef[],
  opts: Options = {}
) {
  const { storageKey, debounceMs = 200 } = opts;

  const [conditions, setConditions] = useState<FilterCondition[]>(() => {
    if (!storageKey) return [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as FilterCondition[]) : [];
    } catch {
      return [];
    }
  });

  // Persist after change.
  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(conditions));
    } catch {
      // Storage full / unavailable — ignore.
    }
  }, [conditions, storageKey]);

  // Debounce the spec used for filtering — keeps the UI responsive while typing.
  const [debouncedConds, setDebouncedConds] = useState(conditions);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDebouncedConds(conditions), debounceMs);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [conditions, debounceMs]);

  const filtered = useMemo(
    () => applyFilters(rows, { conditions: debouncedConds }, fields),
    [rows, debouncedConds, fields]
  );

  return { conditions, setConditions, filtered };
}
