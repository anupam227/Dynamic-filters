import { TextField } from "@mui/material";

interface Props {
  value: unknown;
  onChange: (v: number | "") => void;
  placeholder?: string;
}

export default function NumberInput({ value, onChange, placeholder }: Props) {
  return (
    <TextField
      size="small"
      type="number"
      fullWidth
      placeholder={placeholder ?? "Value"}
      value={value === null || value === undefined ? "" : (value as number | string)}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === "") onChange("");
        else {
          const n = Number(raw);
          if (Number.isFinite(n)) onChange(n);
        }
      }}
      inputProps={{ inputMode: "decimal" }}
    />
  );
}
