import { Stack, TextField, InputAdornment } from "@mui/material";

interface Props {
  value: unknown;
  onChange: (v: [number | "", number | ""]) => void;
  currency?: string;
}

const parse = (v: unknown): [number | "", number | ""] => {
  if (!Array.isArray(v)) return ["", ""];
  const [a, b] = v;
  return [
    typeof a === "number" ? a : "",
    typeof b === "number" ? b : "",
  ];
};

export default function AmountRangeInput({ value, onChange, currency }: Props) {
  const [from, to] = parse(value);
  const symbol = currency === "USD" ? "$" : currency ?? "";

  const update = (idx: 0 | 1, raw: string) => {
    const next: [number | "", number | ""] = [from, to];
    if (raw === "") next[idx] = "";
    else {
      const n = Number(raw);
      if (Number.isFinite(n)) next[idx] = n;
    }
    onChange(next);
  };

  return (
    <Stack direction="row" spacing={1}>
      <TextField
        size="small"
        type="number"
        placeholder="Min"
        value={from}
        onChange={(e) => update(0, e.target.value)}
        InputProps={symbol ? { startAdornment: <InputAdornment position="start">{symbol}</InputAdornment> } : undefined}
        inputProps={{ inputMode: "decimal" }}
      />
      <TextField
        size="small"
        type="number"
        placeholder="Max"
        value={to}
        onChange={(e) => update(1, e.target.value)}
        InputProps={symbol ? { startAdornment: <InputAdornment position="start">{symbol}</InputAdornment> } : undefined}
        inputProps={{ inputMode: "decimal" }}
      />
    </Stack>
  );
}
