import { Stack } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";

interface Props {
  value: unknown;
  onChange: (v: [string, string]) => void;
}

const parse = (v: unknown): [Dayjs | null, Dayjs | null] => {
  if (!Array.isArray(v)) return [null, null];
  const [a, b] = v;
  return [a ? dayjs(a as string) : null, b ? dayjs(b as string) : null];
};

const fmt = (d: Dayjs | null): string => (d && d.isValid() ? d.format("YYYY-MM-DD") : "");

export default function DateRangeInput({ value, onChange }: Props) {
  const [from, to] = parse(value);
  return (
    <Stack direction="row" spacing={1}>
      <DatePicker
        label="From"
        value={from}
        onChange={(d) => onChange([fmt(d), fmt(to)])}
        slotProps={{ textField: { size: "small" } }}
      />
      <DatePicker
        label="To"
        value={to}
        onChange={(d) => onChange([fmt(from), fmt(d)])}
        slotProps={{ textField: { size: "small" } }}
      />
    </Stack>
  );
}
