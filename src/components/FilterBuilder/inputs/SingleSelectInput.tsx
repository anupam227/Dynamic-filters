import { FormControl, MenuItem, Select } from "@mui/material";
import type { SelectOption } from "../../../types/filter";

interface Props {
  value: unknown;
  onChange: (v: string | number | boolean) => void;
  options: SelectOption[];
}

export default function SingleSelectInput({ value, onChange, options }: Props) {
  return (
    <FormControl size="small" fullWidth>
      <Select
        displayEmpty
        value={value == null ? "" : String(value)}
        onChange={(e) => {
          const raw = e.target.value;
          const opt = options.find((o) => String(o.value) === raw);
          if (opt) onChange(opt.value);
        }}
      >
        <MenuItem value=""><em>Select…</em></MenuItem>
        {options.map((o) => (
          <MenuItem key={String(o.value)} value={String(o.value)}>{o.label}</MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
