# Dynamic Filter Component System

A reusable, type-safe filter UI for tables with arbitrary schemas. The whole
filter pipeline is driven by an external `FieldDef[]` config — no internal
component changes are needed to point it at a different dataset.

---

## Table of contents

- [Demo / How it looks](#demo--how-it-looks)
- [Why this exists](#why-this-exists)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Project structure](#project-structure)
- [Architecture](#architecture)
  - [Data flow](#data-flow)
  - [Configuration-driven design](#configuration-driven-design)
  - [Filter combination logic](#filter-combination-logic)
- [Supported types & operators](#supported-types--operators)
- [Component & API reference](#component--api-reference)
  - [`useFilters`](#usefilters-hook)
  - [`FilterBuilder`](#filterbuilder)
  - [`DataTable`](#datatable)
  - [`applyFilters`](#applyfilters-engine)
- [Adding a new field type](#adding-a-new-field-type)
- [Using the system on a different table](#using-the-system-on-a-different-table)
- [Performance notes](#performance-notes)
- [Edge cases handled](#edge-cases-handled)
- [Bonus features](#bonus-features)
- [Deployment](#deployment)
- [Known trade-offs](#known-trade-offs)
- [Scripts](#scripts)
- [Folder-by-folder index](#folder-by-folder-index)

---

## Demo / How it looks

The default demo binds the system to a 50-row Employees dataset. Each filter
row picks a **field**, an **operator** (auto-narrowed by field type), and the
**value input** (auto-rendered per type — text / number / dual-date /
dual-amount / select / multi-select / boolean toggle).

Top-right shows record counts ("Showing 12 of 50 records"). Empty filter
results render a friendly "No results" state. Columns are sortable. The
filtered subset can be exported to CSV in one click.

> Add screenshots / gifs here after first manual pass.

---

## Why this exists

Most filter UIs are hard-wired to a single data shape — the "Status"
dropdown only knows about user statuses, the "Amount" range only knows about
prices, and so on. This means a new table = a new bespoke filter UI.

The goal here is the opposite: **one** filter system that takes a config and
renders the right inputs / picks the right operators / evaluates the right
predicates without modification. Two tables with completely different
schemas (Users vs. Transactions) share the exact same component, differing
only in the config they pass in.

---

## Tech stack

| | |
|---|---|
| **UI framework** | React 18 + TypeScript 5 |
| **Bundler** | Vite 8 |
| **Component library** | Material UI 6 (`@mui/material`, `@mui/icons-material`) |
| **Date picker** | `@mui/x-date-pickers` v7 with `dayjs` |
| **Icons** | `lucide-react` |
| **Optional REST mock** | `mock-json-api` (installed; not wired by default) |

> The assessment spec allows other CSS solutions but recommends MUI. I went
> with MUI for the form controls (Select, DatePicker, etc.) — getting these
> right by hand isn't a use of time.

---

## Quick start

```bash
# install
npm install

# run dev server (http://localhost:5173)
npm run dev

# production build + preview
npm run build
npm run preview
```

Requires Node 18+.

---

## Project structure

```
src/
├── types/
│   └── filter.ts                — core types, operator maps, label maps
├── data/
│   └── employees.ts             — 50-record sample dataset (typed)
├── config/
│   └── employeeFilterConfig.ts  — field definitions for the employees table
├── utils/
│   ├── filterEngine.ts          — pure evaluator (no React, no MUI)
│   ├── getNested.ts             — dot-path resolver for nested keys
│   └── exportCsv.ts             — CSV writer
├── hooks/
│   └── useFilters.ts            — debounced state + localStorage persistence
├── components/
│   ├── FilterBuilder/
│   │   ├── FilterBuilder.tsx    — add / clear / list of rows
│   │   ├── FilterRow.tsx        — picks field, operator, value input
│   │   └── inputs/
│   │       ├── TextInput.tsx
│   │       ├── NumberInput.tsx
│   │       ├── DateRangeInput.tsx
│   │       ├── AmountRangeInput.tsx
│   │       ├── SingleSelectInput.tsx
│   │       ├── MultiSelectInput.tsx
│   │       └── BooleanInput.tsx
│   └── DataTable/
│       └── DataTable.tsx        — sortable table with empty state + counts
└── App.tsx                      — wires everything together
```

---

## Architecture

### Data flow

```
┌───────────────────────┐    config (FieldDef[])
│ employeeFilterConfig  │─────────────────────────┐
└───────────────────────┘                         │
                                                  ▼
┌──────────────┐  rows   ┌──────────────┐   conditions   ┌──────────────┐
│ EMPLOYEES[]  │────────▶│ useFilters   │───────────────▶│ FilterBuilder│
└──────────────┘         │ (debounced)  │◀───────────────│ (UI)         │
                         └──────┬───────┘   onChange     └──────────────┘
                                │
                                │ filtered rows
                                ▼
                         ┌──────────────┐
                         │ DataTable    │
                         └──────────────┘
```

- **`useFilters`** owns filter state. It applies the engine to the input rows
  whenever conditions change (debounced).
- **`FilterBuilder`** is dumb — it receives conditions + fields and emits
  `onChange`. No knowledge of the underlying data.
- **`DataTable`** is dumb — receives rows + columns and renders.

### Configuration-driven design

The entire filter system is driven by `FieldDef[]`:

```ts
// src/types/filter.ts
interface FieldDef {
  key: string;                  // path on the row, e.g. "address.city"
  label: string;                // human label in dropdowns
  type: FieldType;              // text | number | date | amount |
                                // select | multiselect | boolean | array
  options?: SelectOption[];     // for select / multiselect / array
  currency?: string;            // for amount inputs
}
```

The components walk this config:

- `FilterRow` reads `OPERATORS_BY_TYPE[field.type]` to populate the operator
  dropdown.
- `FilterRow.renderInput()` chooses an input component based on
  `(operator, type)`.
- `filterEngine.matchOne()` dispatches on `operator` to evaluate the cell.

**No code in `FilterBuilder` / `FilterRow` / inputs / engine references the
keyword "employee", "status", "salary" or any other domain-specific term.**
Swap the config — swap the table.

### Filter combination logic

- **AND** across different fields:
  `salary > 50000` **AND** `department is Engineering`
- **OR** within the same field:
  `department is Engineering` **OR** `department is Design`

This matches how most "build-a-query" UIs work without forcing the user to
think in boolean groups. Both relationships are computed in
[`applyFilters`](src/utils/filterEngine.ts) by grouping conditions by
`fieldKey`.

---

## Supported types & operators

| Type | Operators | Input rendered |
|---|---|---|
| `text` | `equals`, `contains`, `starts_with`, `ends_with`, `not_contains` | text field |
| `number` | `equals`, `gt`, `lt`, `gte`, `lte` | number field |
| `date` | `between` | dual date picker (MUI X) |
| `amount` | `between` | dual number field with currency adornment |
| `select` | `is`, `is_not` | dropdown |
| `multiselect` | `in`, `not_in` | checkbox dropdown |
| `boolean` | `is` | toggle switch |
| `array` | `contains_any`, `contains_all`, `not_contains_any` | checkbox dropdown |

Text matching is **case-insensitive** across the board. Number / amount
inputs validate non-numeric input and ignore it. Dates use `dayjs` for
parsing and comparison (millisecond-precision via `getTime()`).

---

## Component & API reference

### `useFilters` (hook)

```ts
const { conditions, setConditions, filtered } = useFilters(rows, fields, opts);
```

| Arg | Type | Notes |
|---|---|---|
| `rows` | `T[]` | the raw dataset |
| `fields` | `FieldDef[]` | filter field config |
| `opts.storageKey` | `string?` | when set, persists conditions to `localStorage` |
| `opts.debounceMs` | `number?` | default `200` |

Returns:

- `conditions` — current `FilterCondition[]`
- `setConditions` — replace conditions wholesale
- `filtered` — `T[]` after applying the (debounced) conditions

### `FilterBuilder`

```ts
<FilterBuilder
  fields={fields}
  conditions={conditions}
  onChange={setConditions}
/>
```

Renders the "+ Add Filter" / "Clear All" header and a stack of `FilterRow`s.
Has no knowledge of the underlying data.

### `DataTable`

```ts
<DataTable
  rows={filtered}
  totalCount={rows.length}
  columns={columns}
/>

interface ColumnDef<T> {
  key: string;                       // dot-path supported
  label: string;
  render?: (row: T) => ReactNode;    // custom cell renderer
  sortable?: boolean;                // default true
}
```

- Sticky header, scrollable body (`maxHeight: 65vh`).
- Sort indicator click toggles asc → desc; sorts handle null + mixed types.
- Empty state shown in-table.
- Cell renderer defaults: arrays → MUI `Chip` row, booleans → "Yes/No",
  nested objects → JSON string. Override via `render`.

### `applyFilters` (engine)

```ts
function applyFilters<T>(
  rows: T[],
  spec: FilterSpec,
  fieldDefs: FieldDef[]
): T[];
```

Pure function — no React, no DOM. Useful if you want to run filters in a
web worker, on the server, or in tests.

`isConditionReady(cond)` exposes the predicate used to skip half-filled rows
(stops the table from blanking while the user is typing a date).

---

## Adding a new field type

Say you want a `geo` type with a "within radius" operator:

1. **Extend the union** in `src/types/filter.ts`:
   ```ts
   export type FieldType = ... | "geo";
   export type Operator  = ... | "within_radius";
   ```
2. **Add to the maps**:
   ```ts
   OPERATORS_BY_TYPE.geo  = ["within_radius"];
   OPERATOR_LABELS.within_radius = "Within Radius";
   ```
3. **Write the input** under `src/components/FilterBuilder/inputs/GeoInput.tsx`.
4. **Wire it** in `FilterRow.renderInput()`.
5. **Add an evaluator branch** in `filterEngine.ts > matchOne()`.

No other files should need touching.

---

## Using the system on a different table

The README's `Transactions` example, fully wired:

```ts
// 1. Define your fields.
import type { FieldDef } from "./types/filter";

const txnFields: FieldDef[] = [
  { key: "amount", label: "Amount", type: "amount", currency: "INR" },
  {
    key: "paymentMethod", label: "Method", type: "select",
    options: [
      { label: "Card", value: "card" },
      { label: "Bank", value: "bank" },
      { label: "UPI",  value: "upi"  },
    ],
  },
  { key: "isRefunded", label: "Refunded", type: "boolean" },
];

// 2. Use the hook.
const { conditions, setConditions, filtered } = useFilters(txns, txnFields, {
  storageKey: "txn-filters",
});

// 3. Render.
<FilterBuilder fields={txnFields} conditions={conditions} onChange={setConditions} />
<DataTable rows={filtered} totalCount={txns.length} columns={txnColumns} />
```

That's everything. The `FilterBuilder` and the engine itself don't know
anything new.

---

## Performance notes

- **Debouncing**: `useFilters` debounces by 200ms — typing into a text filter
  doesn't recompute on every keystroke.
- **Early exit**: `applyFilters` skips any condition that isn't fully filled
  in (via `isConditionReady`), so the table doesn't collapse mid-typing.
- **Memoization**: filter pipeline and sort pipeline both wrapped in
  `useMemo` keyed on inputs.
- **Index-by-fieldKey**: in the engine, conditions are bucketed by
  `fieldKey` so we don't reshape data on every row evaluation.
- **Scaling**: for 50 records the runtime is trivially small. The same
  engine handles a few thousand rows without changes. Past ~2k, the table
  itself would need virtualization (see "trade-offs").

---

## Edge cases handled

- **Null / undefined cells**: `getNested` returns `undefined` for any missing
  segment; the engine treats null as "no match" without throwing.
- **Empty arrays**: `contains_any` / `contains_all` on an empty cell array
  returns `false` (no overlap) — except `contains_all` of an empty `wanted`
  is vacuously true.
- **Invalid dates**: parsing rejects them via `Number.isFinite(t)`. Cells
  with junk dates simply don't match.
- **Mid-typing partial ranges**: a `between` row with only "From" filled is
  skipped until both sides have values.
- **Mixed types in sort**: `DataTable` falls back to string compare when the
  two cells aren't both numbers.
- **localStorage failure**: `useFilters` swallows quota / privacy-mode errors
  silently rather than crashing the app.
- **Removed field after persistence**: if a persisted condition references a
  field that no longer exists, the engine just skips it (condition has no
  effect, rather than blowing up).

---

## Bonus features

- ✅ **Filter persistence** — pass `storageKey` to `useFilters`.
- ✅ **CSV export** — toolbar button; exports the *filtered* subset, not the
  full dataset.
- ✅ **Debounced filtering** — 200ms, tunable per hook call.
- ✅ **Sortable columns** with null-safe ordering.
- ✅ **Sticky table header** + scrollable body.

---

## Deployment

This is a static Vite app, so any static host works.

**Vercel:**
```bash
npm run build           # produces dist/
# Push to GitHub → import on Vercel → defaults work.
# Framework preset: "Vite", output dir: dist.
```

**Netlify:**
```
Build command: npm run build
Publish directory: dist
```

**GitHub Pages:** `npm run build` then push `dist/` to `gh-pages` branch.

---

## Known trade-offs

- **No relative-date operators** (e.g., "last 30 days") — only `between`.
  Easy to add as a separate operator that resolves to a range at evaluation
  time.
- **No virtualization** in the table — fine for 50 records, would need
  `@mui/x-data-grid` or `react-window` past ~2k rows.
- **No URL sync** for filter state — only `localStorage`. Trivial to add a
  second persistence backend behind the same hook signature.
- **Single floor of OR/AND** — no nested boolean groups like
  `(A OR B) AND (C OR D)`. Matches typical filter-builder UX; if you need
  deeper trees, the `FilterSpec` shape can be evolved without breaking the
  engine's contract.
- **No server-side filtering** — the engine is purely client-side. The
  engine is, however, a pure function, so the same `applyFilters` can be
  imported into a Node server when you outgrow client-side.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with HMR at `http://localhost:5173` |
| `npm run build` | Type-check (`tsc -b`) then bundle to `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run lint` | ESLint over the source tree |

---

## Folder-by-folder index

| Path | Purpose | Reusable across tables? |
|---|---|---|
| `src/types/filter.ts` | Core types (`FieldDef`, `FilterCondition`, operator maps) | ✅ yes |
| `src/utils/filterEngine.ts` | Pure evaluator | ✅ yes |
| `src/utils/getNested.ts` | Dot-path resolver | ✅ yes |
| `src/utils/exportCsv.ts` | CSV writer | ✅ yes |
| `src/hooks/useFilters.ts` | State + debouncing + persistence | ✅ yes |
| `src/components/FilterBuilder/**` | Filter UI (rows, inputs) | ✅ yes |
| `src/components/DataTable/**` | Generic table | ✅ yes |
| `src/data/employees.ts` | Sample dataset | ❌ table-specific |
| `src/config/employeeFilterConfig.ts` | Field definitions for the demo | ❌ table-specific |
| `src/App.tsx` | Wires the demo | ❌ table-specific |

Anything in the ✅ rows can be lifted into a shared package; anything in
the ❌ rows is what you'd write per consumer.
