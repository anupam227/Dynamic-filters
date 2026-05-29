import { Checkbox, FormControl, ListItemText, MenuItem, OutlinedInput, Select } from "@mui/material";
import type { SelectOption } from "../../../types/filter";

interface Props {
  value: unknown;
  onChange: (v: Array<string | number | boolean>) => void;
  options: SelectOption[];
}

export default function MultiSelectInput({ value, onChange, options }: Props) {
  const selected: string[] = Array.isArray(value) ? value.map(String) : [];

  return (
    <FormControl size="small" fullWidth>
      <Select
        multiple
        displayEmpty
        value={selected}
        onChange={(e) => {
          const raw = e.target.value as string[];
          const next = options
            .filter((o) => raw.includes(String(o.value)))
            .map((o) => o.value);
          onChange(next);
        }}
        input={<OutlinedInput />}
        renderValue={(s) =>
          (s as string[]).length === 0 ? <em>Select…</em> : (s as string[]).join(", ")
        }
      >
        {options.map((o) => (
          <MenuItem key={String(o.value)} value={String(o.value)}>
            <Checkbox checked={selected.includes(String(o.value))} />
            <ListItemText primary={o.label} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
