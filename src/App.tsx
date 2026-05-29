import { Box, Button, Container, CssBaseline, Stack, ThemeProvider, Typography, createTheme } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Download } from "lucide-react";
import FilterBuilder from "./components/FilterBuilder/FilterBuilder";
import DataTable, { type ColumnDef } from "./components/DataTable/DataTable";
import { employeeFields } from "./config/employeeFilterConfig";
import { EMPLOYEES, type Employee } from "./data/employees";
import { useFilters } from "./hooks/useFilters";
import { exportToCsv } from "./utils/exportCsv";

const theme = createTheme({
  palette: { mode: "light" },
  shape: { borderRadius: 8 },
});

const columns: ColumnDef<Employee>[] = [
  { key: "id",                label: "ID" },
  { key: "name",              label: "Name" },
  { key: "email",             label: "Email" },
  { key: "department",        label: "Department" },
  { key: "role",              label: "Role" },
  { key: "salary",            label: "Salary",
    render: (r) => `$${r.salary.toLocaleString()}` },
  { key: "joinDate",          label: "Join Date" },
  { key: "isActive",          label: "Active",
    render: (r) => (r.isActive ? "Yes" : "No") },
  { key: "skills",            label: "Skills" },
  { key: "address.city",      label: "City" },
  { key: "address.country",   label: "Country" },
  { key: "projects",          label: "Projects" },
  { key: "performanceRating", label: "Rating" },
];

export default function App() {
  const { conditions, setConditions, filtered } = useFilters(
    EMPLOYEES,
    employeeFields,
    { storageKey: "employee-filters", debounceMs: 200 }
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Container maxWidth="xl" sx={{ py: 3 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
            <Box>
              <Typography variant="h5" fontWeight={700}>Employee Directory</Typography>
              <Typography variant="body2" color="text.secondary">
                Dynamic, config-driven filter system demo
              </Typography>
            </Box>
            <Button
              startIcon={<Download size={16} />}
              variant="outlined"
              onClick={() => exportToCsv(filtered, columns, "employees-filtered.csv")}
              disabled={filtered.length === 0}
            >
              Export CSV
            </Button>
          </Stack>

          <FilterBuilder
            fields={employeeFields}
            conditions={conditions}
            onChange={setConditions}
          />

          <DataTable
            rows={filtered}
            totalCount={EMPLOYEES.length}
            columns={columns}
          />
        </Container>
      </LocalizationProvider>
    </ThemeProvider>
  );
}
