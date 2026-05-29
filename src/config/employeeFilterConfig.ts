// Field configuration for the Employees table — the only place that knows
// about employee-specific keys, labels, and select options. Swapping this
// out for, say, a transactionFilterConfig.ts is enough to re-use FilterBuilder
// against a different dataset.

import type { FieldDef } from "../types/filter";

export const employeeFields: FieldDef[] = [
  { key: "name",  label: "Name",  type: "text" },
  { key: "email", label: "Email", type: "text" },
  {
    key: "department",
    label: "Department",
    type: "select",
    options: [
      { label: "Engineering", value: "Engineering" },
      { label: "Sales",       value: "Sales" },
      { label: "Marketing",   value: "Marketing" },
      { label: "Finance",     value: "Finance" },
      { label: "HR",          value: "HR" },
      { label: "Design",      value: "Design" },
      { label: "Support",     value: "Support" },
    ],
  },
  {
    key: "role",
    label: "Role",
    type: "multiselect",
    options: [
      "Senior Developer", "Junior Developer", "Manager", "Director",
      "Designer", "Analyst", "Consultant", "Specialist", "Engineer",
    ].map((r) => ({ label: r, value: r })),
  },
  { key: "salary",            label: "Salary",        type: "amount", currency: "USD" },
  { key: "joinDate",          label: "Join Date",     type: "date" },
  { key: "isActive",          label: "Active",        type: "boolean" },
  {
    key: "skills",
    label: "Skills",
    type: "array",
    options: [
      "React", "TypeScript", "Node.js", "GraphQL", "Python", "Go", "Java",
      "AWS", "Docker", "Kubernetes", "PostgreSQL", "MongoDB", "Figma",
      "Excel", "SQL",
    ].map((s) => ({ label: s, value: s })),
  },
  { key: "address.city",      label: "City",          type: "text" },
  { key: "address.country",   label: "Country",       type: "text" },
  { key: "projects",          label: "Projects",      type: "number" },
  { key: "lastReview",        label: "Last Review",   type: "date" },
  { key: "performanceRating", label: "Rating",        type: "number" },
];
