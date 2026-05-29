import { Button, Paper, Stack, Typography } from "@mui/material";
import { Plus, X } from "lucide-react";
import { OPERATORS_BY_TYPE, type FieldDef, type FilterCondition } from "../../types/filter";
import FilterRow from "./FilterRow";

interface Props {
  fields: FieldDef[];
  conditions: FilterCondition[];
  onChange: (next: FilterCondition[]) => void;
}

let idCounter = 0;
const nextId = () => `c_${Date.now()}_${++idCounter}`;

export default function FilterBuilder({ fields, conditions, onChange }: Props) {
  const addRow = () => {
    const f = fields[0];
    if (!f) return;
    const op = OPERATORS_BY_TYPE[f.type][0];
    const newCond: FilterCondition = {
      id: nextId(),
      fieldKey: f.key,
      operator: op,
      value: f.type === "boolean" ? false : op === "between" ? ["", ""] : "",
    };
    onChange([...conditions, newCond]);
  };

  const updateRow = (idx: number, next: FilterCondition) => {
    const copy = conditions.slice();
    copy[idx] = next;
    onChange(copy);
  };

  const removeRow = (idx: number) => {
    const copy = conditions.slice();
    copy.splice(idx, 1);
    onChange(copy);
  };

  const clearAll = () => onChange([]);

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
        <Typography variant="subtitle1" fontWeight={600}>Filters</Typography>
        <Stack direction="row" spacing={1}>
          <Button
            size="small" startIcon={<Plus size={16} />}
            variant="outlined" onClick={addRow}
          >
            Add Filter
          </Button>
          <Button
            size="small" startIcon={<X size={16} />}
            color="inherit" onClick={clearAll}
            disabled={conditions.length === 0}
          >
            Clear All
          </Button>
        </Stack>
      </Stack>

      {conditions.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No filters. Click "Add Filter" to start narrowing the table.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {conditions.map((c, i) => (
            <FilterRow
              key={c.id}
              condition={c}
              fields={fields}
              onChange={(next) => updateRow(i, next)}
              onRemove={() => removeRow(i)}
            />
          ))}
        </Stack>
      )}
    </Paper>
  );
}
