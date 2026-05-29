import { FormControlLabel, Switch } from "@mui/material";

interface Props {
  value: unknown;
  onChange: (v: boolean) => void;
}

export default function BooleanInput({ value, onChange }: Props) {
  const checked = Boolean(value);
  return (
    <FormControlLabel
      control={<Switch checked={checked} onChange={(e) => onChange(e.target.checked)} />}
      label={checked ? "True" : "False"}
    />
  );
}
