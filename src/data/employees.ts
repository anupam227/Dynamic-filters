// 50 sample employee records — varied types to exercise every filter operator.
// Kept as a typed TS module (not raw JSON) so editors flag schema drift early.

export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
  salary: number;
  joinDate: string;
  isActive: boolean;
  skills: string[];
  address: { city: string; state: string; country: string };
  projects: number;
  lastReview: string;
  performanceRating: number;
}

const DEPARTMENTS = ["Engineering", "Sales", "Marketing", "Finance", "HR", "Design", "Support"];
const ROLES = [
  "Senior Developer", "Junior Developer", "Manager", "Director",
  "Designer", "Analyst", "Consultant", "Specialist", "Engineer",
];
const CITIES = [
  ["San Francisco", "CA", "USA"], ["New York", "NY", "USA"], ["Austin", "TX", "USA"],
  ["Seattle", "WA", "USA"], ["Bengaluru", "KA", "India"], ["Mumbai", "MH", "India"],
  ["London", "ENG", "UK"], ["Berlin", "BE", "Germany"], ["Toronto", "ON", "Canada"],
  ["Singapore", "SG", "Singapore"],
];
const SKILLS = [
  "React", "TypeScript", "Node.js", "GraphQL", "Python", "Go", "Java", "AWS",
  "Docker", "Kubernetes", "PostgreSQL", "MongoDB", "Figma", "Excel", "SQL",
];
const FIRST = [
  "John", "Jane", "Alex", "Maria", "David", "Priya", "Chen", "Aisha", "Lukas",
  "Sofia", "Rahul", "Emma", "Daniel", "Lin", "Noah", "Amara", "Ravi", "Yuki",
  "Omar", "Hannah", "Ivan", "Mei", "Sam", "Anita", "Kenji",
];
const LAST = [
  "Smith", "Patel", "Garcia", "Chen", "Mueller", "Kumar", "Tanaka", "Khan",
  "Rossi", "Lopez", "Nguyen", "Cohen", "Singh", "Park", "Anderson",
];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

function pickN<T>(arr: T[], seed: number, n: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < n; i++) out.push(arr[(seed + i * 3) % arr.length]);
  return [...new Set(out)];
}

export const EMPLOYEES: Employee[] = Array.from({ length: 50 }, (_, i) => {
  const first = pick(FIRST, i);
  const last = pick(LAST, i * 2 + 1);
  const city = pick(CITIES, i + 3);
  const dept = pick(DEPARTMENTS, i);
  const role = pick(ROLES, i + 1);
  const yearOffset = (i % 8);
  const monthOffset = (i * 7) % 12;
  const dayOffset = (i * 11) % 28;
  return {
    id: i + 1,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@company.com`,
    department: dept,
    role,
    salary: 45000 + ((i * 3137) % 110000),
    joinDate: `${2018 + yearOffset}-${String(1 + monthOffset).padStart(2, "0")}-${String(1 + dayOffset).padStart(2, "0")}`,
    isActive: i % 4 !== 3,
    skills: pickN(SKILLS, i, 3 + (i % 3)),
    address: { city: city[0], state: city[1], country: city[2] },
    projects: 1 + (i % 7),
    lastReview: `2024-${String(1 + ((i * 5) % 12)).padStart(2, "0")}-${String(1 + ((i * 13) % 28)).padStart(2, "0")}`,
    performanceRating: Math.round((2 + ((i * 17) % 30) / 10) * 10) / 10,
  };
});
