// Core type definitions for the dynamic filter system.
// The whole filter engine is driven by these — adding a new field type means
// extending FieldType + adding an Operator entry + writing one input component
// and one evaluator branch in filterEngine.ts.

export type FieldType =
  | "text"
  | "number"
  | "date"
  | "amount"
  | "select"
  | "multiselect"
  | "boolean"
  | "array";

export type Operator =
  // text
  | "equals"
  | "contains"
  | "starts_with"
  | "ends_with"
  | "not_contains"
  // number
  | "gt"
  | "lt"
  | "gte"
  | "lte"
  // ranges
  | "between"
  // select
  | "is"
  | "is_not"
  // multi-select / array
  | "in"
  | "not_in"
  | "contains_any"
  | "contains_all"
  | "not_contains_any";

export interface SelectOption {
  label: string;
  value: string | number | boolean;
}

/**
 * A single field definition. The `key` may use dot-notation to point at a
 * nested property, e.g. "address.city".
 */
export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  /** For select / multiselect — the available choices. */
  options?: SelectOption[];
  /** Optional currency hint shown in amount inputs. */
  currency?: string;
}

/** A single filter row chosen by the user. */
export interface FilterCondition {
  /** Stable client-side id for keys & removal. */
  id: string;
  fieldKey: string;
  operator: Operator;
  /**
   * Value shape varies by operator:
   *  - text / number / select / boolean: scalar
   *  - between (date or amount): [from, to]
   *  - in / not_in / contains_any / contains_all: array of scalars
   */
  value: unknown;
}

/** The full filter spec passed into the engine. */
export interface FilterSpec {
  conditions: FilterCondition[];
}

/** Maps each FieldType to the operators that apply to it. */
export const OPERATORS_BY_TYPE: Record<FieldType, Operator[]> = {
  text: ["equals", "contains", "starts_with", "ends_with", "not_contains"],
  number: ["equals", "gt", "lt", "gte", "lte"],
  date: ["between"],
  amount: ["between"],
  select: ["is", "is_not"],
  multiselect: ["in", "not_in"],
  boolean: ["is"],
  array: ["contains_any", "contains_all", "not_contains_any"],
};

export const OPERATOR_LABELS: Record<Operator, string> = {
  equals: "Equals",
  contains: "Contains",
  starts_with: "Starts With",
  ends_with: "Ends With",
  not_contains: "Does Not Contain",
  gt: "Greater Than",
  lt: "Less Than",
  gte: "Greater Than or Equal",
  lte: "Less Than or Equal",
  between: "Between",
  is: "Is",
  is_not: "Is Not",
  in: "In",
  not_in: "Not In",
  contains_any: "Contains Any",
  contains_all: "Contains All",
  not_contains_any: "Does Not Contain",
};
