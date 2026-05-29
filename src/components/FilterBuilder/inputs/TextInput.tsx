import { TextField } from "@mui/material";

interface Props {
  value: unknown;
  onChange: (v: string) => void;
  placeholder?: string;
}

export default function TextInput({ value, onChange, placeholder }: Props) {
  return (
    <TextField
      size="small"
      fullWidth
      placeholder={placeholder ?? "Value"}
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
