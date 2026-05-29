import { useMemo, useState } from "react";
import {
  Box, Chip, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TableSortLabel, Typography,
} from "@mui/material";
import { getNested } from "../../utils/getNested";

export interface ColumnDef<T> {
  key: string;
  label: string;
  /** Custom cell renderer — defaults to stringify with array / object support. */
  render?: (row: T) => React.ReactNode;
  /** Whether the column should be sortable. Defaults to true. */
  sortable?: boolean;
}

interface Props<T> {
  rows: T[];
  totalCount: number;
  columns: ColumnDef<T>[];
}

const defaultRender = (v: unknown): React.ReactNode => {
  if (v == null) return "";
  if (Array.isArray(v)) {
    return (
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
        {v.map((item, i) => (
          <Chip key={i} label={String(item)} size="small" />
        ))}
      </Box>
    );
  }
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

export default function DataTable<T>({
  rows, totalCount, columns,
}: Props<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sorted = useMemo(() => {
    if (!sortKey) return rows;
    const copy = rows.slice();
    copy.sort((a, b) => {
      const av = getNested(a, sortKey);
      const bv = getNested(b, sortKey);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      const sa = String(av);
      const sb = String(bv);
      return sortDir === "asc" ? sa.localeCompare(sb) : sb.localeCompare(sa);
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <Paper variant="outlined">
      <Box sx={{ px: 2, py: 1.5, display: "flex", justifyContent: "space-between" }}>
        <Typography variant="subtitle2">
          Showing <strong>{rows.length}</strong> of {totalCount} records
        </Typography>
      </Box>

      <TableContainer sx={{ maxHeight: "65vh" }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => {
                const sortable = col.sortable !== false;
                return (
                  <TableCell key={col.key} sortDirection={sortKey === col.key ? sortDir : false}>
                    {sortable ? (
                      <TableSortLabel
                        active={sortKey === col.key}
                        direction={sortKey === col.key ? sortDir : "asc"}
                        onClick={() => toggleSort(col.key)}
                      >
                        {col.label}
                      </TableSortLabel>
                    ) : col.label}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>

          <TableBody>
            {sorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    No results — try loosening or removing filters.
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((row, i) => (
                <TableRow hover key={i}>
                  {columns.map((col) => (
                    <TableCell key={col.key}>
                      {col.render ? col.render(row) : defaultRender(getNested(row, col.key))}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
