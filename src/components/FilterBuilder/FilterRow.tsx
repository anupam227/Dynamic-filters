import { FormControl, IconButton, MenuItem, Select, Stack } from "@mui/material";
import { Trash2 } from "lucide-react";
import {
  OPERATORS_BY_TYPE, OPERATOR_LABELS,
  type FieldDef, type FilterCondition, type Operator,
} from "../../types/filter";
import TextInput from "./inputs/TextInput";
import NumberInput from "./inputs/NumberInput";
import DateRangeInput from "./inputs/DateRangeInput";
import AmountRangeInput from "./inputs/AmountRangeInput";
import SingleSelectInput from "./inputs/SingleSelectInput";
import MultiSelectInput from "./inputs/MultiSelectInput";
import BooleanInput from "./inputs/BooleanInput";

interface Props {
  condition: FilterCondition;
  fields: FieldDef[];
  onChange: (next: FilterCondition) => void;
  onRemove: () => void;
}

function defaultValueFor(op: Operator, field: FieldDef): unknown {
  if (op === "between") return ["", ""];
  if (["in", "not_in", "contains_any", "contains_all", "not_contains_any"].includes(op)) return [];
  if (field.type === "boolean") return false;
  return "";
}

export default function FilterRow({ condition, fields, onChange, onRemove }: Props) {
  const field = fields.find((f) => f.key === condition.fieldKey);
  const operators = field ? OPERATORS_BY_TYPE[field.type] : [];

  const setField = (key: string) => {
    const f = fields.find((x) => x.key === key)!;
    const firstOp = OPERATORS_BY_TYPE[f.type][0];
    onChange({
      ...condition,
      fieldKey: key,
      operator: firstOp,
      value: defaultValueFor(firstOp, f),
    });
  };

  const setOp = (op: Operator) => {
    if (!field) return;
    onChange({ ...condition, operator: op, value: defaultValueFor(op, field) });
  };

  const setVal = (v: unknown) => onChange({ ...condition, value: v });

  const renderInput = () => {
    if (!field) return null;
    if (condition.operator === "between") {
      return field.type === "date"
        ? <DateRangeInput value={condition.value} onChange={setVal} />
        : <AmountRangeInput value={condition.value} onChange={setVal} currency={field.currency} />;
    }
    if (["in", "not_in"].includes(condition.operator)) {
      return <MultiSelectInput value={condition.value} onChange={setVal} options={field.options ?? []} />;
    }
    if (["contains_any", "contains_all", "not_contains_any"].includes(condition.operator)) {
      return <MultiSelectInput value={condition.value} onChange={setVal} options={field.options ?? []} />;
    }
    if (condition.operator === "is" && field.type === "boolean") {
      return <BooleanInput value={condition.value} onChange={setVal} />;
    }
    if (["is", "is_not"].includes(condition.operator) && field.type === "select") {
      return <SingleSelectInput value={condition.value} onChange={setVal} options={field.options ?? []} />;
    }
    if (field.type === "number") {
      return <NumberInput value={condition.value} onChange={setVal} />;
    }
    return <TextInput value={condition.value} onChange={setVal} />;
  };

  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ width: "100%" }}>
      <FormControl size="small" sx={{ minWidth: 180 }}>
        <Select value={condition.fieldKey} onChange={(e) => setField(e.target.value)}>
          {fields.map((f) => (
            <MenuItem key={f.key} value={f.key}>{f.label}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 180 }}>
        <Select
          value={condition.operator}
          onChange={(e) => setOp(e.target.value as Operator)}
          disabled={!field}
        >
          {operators.map((op) => (
            <MenuItem key={op} value={op}>{OPERATOR_LABELS[op]}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <div style={{ flex: 1, minWidth: 240 }}>{renderInput()}</div>

      <IconButton onClick={onRemove} aria-label="Remove filter" size="small">
        <Trash2 size={16} />
      </IconButton>
    </Stack>
  );
}
