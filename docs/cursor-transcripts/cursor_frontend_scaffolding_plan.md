# Frontend scaffolding plan
_Exported on 06/12/2026 at 12:38:19 GMT+5:30 from Cursor (3.28.7)_

---

**User**

We're continuing the ACME salary management app (Incubyte assessment). The backend (Phases 0–6) is complete and committed. We're now starting the frontend, from Phase 7.

Before doing anything, read these to get up to speed:
1. AGENTS.md: project summary, stack, environment, core decisions, working agreements.
2. docs/05-implementation-plan.md: the single source of truth for progress. Start from the first unticked item (Phase 7 — Frontend scaffolding).
3. docs/02-architecture.md: section 4 (API contract) and section 5 (frontend pages, routes, component/test layout, state and forms).
4. docs/04-testing-strategy.md: frontend test layers (Vitest + React Testing Library + MSW) and the "Batch mode" workflow.
5. docs/03-decision-log.md: skim for decisions that affect the UI (D-03 currency/USD, D-08 country not editable, salary change as its own endpoint, salary sort only with a country filter).
6. Run `git log --oneline | head -20` to see recent history.

Backend facts you can rely on:
- NestJS API at http://localhost:3000, all routes under /api. Swagger UI at /api/docs, OpenAPI JSON at /api/docs-json. Use these as the real contract for response shapes.
- The dev DB is seeded with 10,000 deterministic employees (`npm run seed` in backend/).
- Errors use the NestJS default shape: { statusCode, message (string or string[]), error }.
- Use Node 26 (`nvm use`, pinned in .nvmrc).

How I want to work (must follow):
- Batch TDD per feature: first write ALL the unit/component specs for the feature and show me they fail (red). I test and commit. Then implement until everything passes (green). I test and commit. Then a refine pass if needed, and I commit again.
- Scaffolding/config steps (Vite, Mantine, Vitest/MSW setup, the /api proxy) come before the tests and are committed separately as `chore:`.
- I make all commits myself. Never run `git commit`. At each checkpoint, remind me and give the exact `git add` / `git commit -m "..."` commands (conventional commits).
- Log every prompt I give, verbatim and lightly cleaned, in docs/prompts/06-frontend-scaffolding.md (then 07-employees-ui.md, 08-insights-ui.md, and so on, one file per phase). Follow each prompt with a one-line "→" description of your response. Follow the format of the existing files in docs/prompts/.
- Tick items in docs/05-implementation-plan.md as they're done, record any significant new decision in docs/03-decision-log.md, and add a build-log row per phase in docs/06-ai-usage.md.
- Keep it simple. It's a one-day assessment, not production. Clean, readable code; comments only for constraints the code can't express.

Start by summarising your understanding of the frontend scope and the Phase 7 steps, and confirm the plan before writing any files.

---

**Cursor**

I'll read the docs and recent git history first, then summarize Phase 7 and confirm the plan before touching any files.

## Frontend scope (Phases 7–10)

A React + Vite SPA for the HR Manager: manage ~10k employees and answer pay questions via insights. Backend is done; frontend talks to it over `/api` (Vite proxy → `:3000`).

| Phase | What |
|---|---|
| **7** | Scaffold + shared utils (`formatMoney`, API client) |
| **8** | Employees: list/search/filter/sort, CRUD, salary change + history |
| **9** | Insights: summary cards, by-country/job-title/department |
| **10** | Playwright journeys against real API + seeded DB |

**UI constraints from decisions**
- Money always shown with currency (`Intl.NumberFormat`); USD figures show rates as-of (D-03).
- Country read-only after create (D-08); salary only via change-salary modal → `PATCH …/salary` (D-07).
- Salary sort enabled only when a country filter is set (D-10).
- Server state: TanStack Query; forms: Mantine; charts: Recharts; tests: Vitest + RTL + MSW (D-19).

**Routes:** `/` → `/insights` · `/employees` · `/employees/:id`

---

## Phase 7 — planned steps

**A. Scaffolding (`chore:` — no TDD yet)**
1. `npm create vite@latest frontend -- --template react-ts` + ESLint/Prettier  
2. Install Mantine (core, hooks, form, notifications, dates), TanStack Query, React Router, Recharts  
3. Vitest + jsdom + RTL + user-event + jest-dom + MSW; helpers in `src/test/` (`setup.ts`, `render.tsx`, `handlers.ts`, `fixtures.ts`)  
4. Vite proxy `/api` → `http://localhost:3000`  
5. App shell + nav (Insights, Employees) + routes  

→ You commit scaffolding (likely one or two `chore:` commits).

**B. Batch TDD for shared utils**
6. **Red:** all specs for `formatMoney` (symbol/grouping per currency; JPY no decimals) and API client (query-string building; typed errors from Nest `{ statusCode, message, error }`)  
→ You commit `test: …`  
7. **Green:** implement until green  
→ You commit `feat: …`  
8. Refine if needed  

Then Phase 8 (employees UI) with the same red → green → refine rhythm.

---

## Working agreements (confirmed)

- Batch TDD per feature; scaffolding as `chore:` first  
- You commit; I never run `git commit` — I’ll give exact `git add` / `git commit -m` at each checkpoint  
- Prompt log → `docs/prompts/06-frontend-scaffolding.md` (and later phases)  
- Tick `05-implementation-plan.md`; decisions → `03-decision-log.md`; build-log row → `06-ai-usage.md`  
- Keep it simple for a one-day assessment  

---

Ready to start Phase 7 scaffolding (Vite + deps + Vitest/MSW + proxy + app shell) when you say go. No files written yet.

---

**User**

Before we start I say you are not we are not discussed properly, like how our front end should be, how many routes pages are there what should be the windows, how the UI should look what theme it should follow. So, do you have any idea in your mind, like how you are, we are going to do? Or you can give me a prompt. I can go some research on UI part, like you can tell me the pages and how the things will go. I will like research on UI part and provide you the theming, like it's going to be dark or light or which color should we all pick buttons and all this thing. So give me the pages idea and a prompt which I can provide to a website, so, like snitch Google website, so they can provide me the UI.

---

**Cursor**

You're right — we locked routes and stack, not look-and-feel. I'll outline the pages and flows, share a lean UI direction for this HR tool, then give you a Stitch-ready research prompt.

Logging this design discussion, then sharing the page map and a Stitch-ready prompt.

We only locked the **product surface** (routes + stack), not the **visual system**. That’s the right gap to close now.

## Pages (what exists)

Three routes — Mantine AppShell with top/side nav: **Insights | Employees**.

| Route | Screen | What’s on it |
|---|---|---|
| `/` | redirect | → `/insights` |
| `/insights` | Insights dashboard | Summary cards; by-country table + USD bar chart; country selector + by-job-title table; by-department chart |
| `/employees` | Employee list | Search, filters, sort, pagination, table, “Add employee” |
| `/employees/:id` | Employee detail | Profile + edit; “Change salary” modal; salary history; delete |

**Overlays (not separate routes)**
- Add employee — form (modal or full page; modal is enough)
- Edit employee — same form, country disabled
- Change salary — modal (`newSalary`, `reason`, `effectiveDate`)
- Delete — confirm dialog

That’s the whole UI. No login, settings, or multi-step wizards.

## How I’d lean (before your research)

For a one-day HR tool with dense tables/charts:

- **Light theme** — easier on tables and forms than dark
- **Calm corporate** — teal/slate or blue-grey; one accent for primary buttons
- **Dense but readable** — table-first, not marketing hero layouts
- **Mantine defaults as base** — theme tokens (primary colour, radius, font) on top so we don’t invent a design system

You can still pick dark or a stronger brand palette from Stitch; we’ll map it onto Mantine theme.

---

## Prompt for Stitch (or similar)

Copy-paste this:

```text
Design a clean internal HR admin web app UI for "ACME Salary Management".

Product context:
- Single user: HR Manager
- Manages ~10,000 employees across 8 countries (US, GB, IN, DE, CA, AU, SG, JP)
- Salaries shown in local currency; org-wide totals in USD
- Desktop-first (1440px), also usable at laptop width (~1280px)
- Not a marketing site — a practical data tool with tables, filters, forms, and charts

Visual direction (explore options, then recommend one):
- Prefer a light theme suitable for dense data tables
- Professional, calm, trustworthy — not playful, not neon, not purple-gradient SaaS cliché
- Clear hierarchy, good whitespace, high contrast for numbers
- Suggest: primary colour, accent, neutrals, radius, button styles (primary / secondary / danger), table style, card style
- Optional: also show a dark-theme variant of the same layout if it still works for tables

App shell (shared on all screens):
- Left or top navigation with product name "ACME Salary" and two items: Insights, Employees
- No auth / avatar / notifications clutter — keep chrome minimal

Screen 1 — Insights (default home):
- Page title: Insights
- Top row of summary metric cards:
  - Headcount
  - Countries
  - Total payroll (USD)
  - Average salary (USD)
  - Median salary (USD)
  - Small caption: "Exchange rates as of YYYY-MM-DD"
- Section: Pay by country
  - Table columns: Country, Currency, Headcount, Min, Max, Average, Median, Avg (USD)
  - Beside or below: horizontal/vertical bar chart of Average salary (USD) by country
- Section: Pay by job title
  - Country dropdown (required)
  - Table: Job title, Headcount, Min, Max, Average, Median (local currency)
- Section: Departments
  - Simple bar chart: average salary USD (and/or headcount) by department

Screen 2 — Employees list:
- Title: Employees
- Primary button: Add employee
- Toolbar: search input (name / email / code), filters for Country, Department, Job title, sort control
- Note in design: "Sort by salary" control looks disabled until a country filter is selected
- Data table columns: Code, Name, Email, Job title, Department, Country, Salary (with currency), Hire date
- Pagination at bottom
- Row click navigates to detail

Screen 3 — Employee detail:
- Back link to Employees
- Header: employee name + code
- Actions: Edit, Change salary, Delete (destructive)
- Details panel: email, job title, department, country (read-only), employment type, hire date, current salary + currency
- Edit mode / form fields for non-salary fields; country field visibly locked/read-only
- Salary history table (newest first): Effective date, Previous, New, Currency, Reason, Changed at

Modals:
1) Add / Edit employee form — fields: employee code, full name, email, job title, department, country (create only), employment type, hire date, salary (create only)
2) Change salary — new salary, effective date, reason (required); show validation / server error state
3) Delete confirmation — short warning

Deliverables:
- One coherent visual system (colours, type, buttons, tables, cards, spacing)
- High-fidelity mockups for the 3 screens + the 3 modals
- A short style note: light vs dark recommendation, primary hex colours, and why it fits an HR salary tool
```

---

When you have Stitch output (screenshots, hex values, light/dark choice), drop it here and we’ll lock a short theme decision (and optionally add it to `docs/03-decision-log.md`) before scaffolding Phase 7.

---

**User**

In the prompt, do I need to mention the UI which we are going to use, like, we are going to use a maintained UI, right in React. So, do I need to pass that also, because maybe the snitch is going to use a very different structure? What do you think?

---

**Cursor**

Yes — mention Mantine. Without it, Stitch often invents custom layouts (odd side panels, card grids, bespoke nav) that are slow to rebuild in a one-day Mantine app.

Add this block near the top of your Stitch prompt:

```text
Implementation constraint (important):
- This UI will be built in React with the Mantine component library (AppShell, NavLink, Table, TextInput, Select, Button, Modal, Card, SimpleGrid, Pagination, Notification, DatePickerInput, forms).
- Design with Mantine-like patterns: standard admin shell, dense tables, toolbar filters in a row, metric cards in a grid, centered modals — not custom marketing layouts, not unusual navigation patterns, not heavy illustration.
- Prefer components and spacing that map cleanly to Mantine defaults (8px spacing scale, modest border radius, clear primary/secondary/danger buttons).
- Charts will use Recharts; keep chart areas simple (bar charts only).
- Do not invent components we cannot get from Mantine without lots of custom CSS.
```

That keeps Stitch focused on colour, typography, and arrangement — not a one-off design system you’d have to recreate by hand.

---

**User**

for frontend should i use oxlint or exlint

---

**Cursor**

Use **ESLint** for the frontend.

That’s what Phase 7 already specifies (`ESLint + Prettier`), and what the Vite `react-ts` template sets up. React rules (`react-hooks`, `react-refresh`) are mature on ESLint.

Keep **oxlint** on the backend only (NestJS 12 default). Matching them isn’t worth it for this assessment.

---

**User**

for Phase 7 give me all commands and code I will do it my myself 

---

**Cursor**

I'll pull the current frontend state and Mantine/Vitest setup details so the Phase 7 commands and code match what you should actually paste.

Do Phase 7 in **3 commits**: chore scaffold → red tests → green impl. Use **Node 26** (`nvm use`). Theme can stay Mantine default for now; swap colours later when Stitch is ready.

---

## Part A — Scaffolding (`chore:`)

### 1. Create the app

```bash
cd /home/sachin/01-WorkSpace/Learning/salary-management-incubyte
nvm use
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
```

When prompted, enable **ESLint**. Then:

```bash
npm install -D prettier eslint-config-prettier
```

Create `frontend/.prettierrc`:

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "semi": true
}
```

Create `frontend/.prettierignore`:

```text
dist
coverage
node_modules
```

In `frontend/eslint.config.js`, add `eslintConfigPrettier` at the **end** of the `extends`/config array (Vite’s flat config — import and append it so Prettier wins on formatting).

### 2. App dependencies

```bash
npm install @mantine/core @mantine/hooks @mantine/form @mantine/notifications @mantine/dates dayjs @tanstack/react-query react-router-dom recharts
npm install -D postcss postcss-preset-mantine postcss-simple-vars
```

### 3. Test dependencies

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event msw
```

### 4. PostCSS — `frontend/postcss.config.cjs`

```js
module.exports = {
  plugins: {
    'postcss-preset-mantine': {},
    'postcss-simple-vars': {
      variables: {
        'mantine-breakpoint-xs': '36em',
        'mantine-breakpoint-sm': '48em',
        'mantine-breakpoint-md': '62em',
        'mantine-breakpoint-lg': '75em',
        'mantine-breakpoint-xl': '88em',
      },
    },
  },
};
```

### 5. Env — `frontend/.env.example` and `frontend/.env`

```env
VITE_API_BASE_URL=/api
```

### 6. Vite config — replace `frontend/vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
});
```

Add a triple-slash reference if TS complains — or add to `tsconfig.app.json` / `tsconfig.node.json` as needed. Easiest: add vitest types in `tsconfig.app.json`:

```json
"types": ["vitest/globals"]
```

(or create `frontend/tsconfig.vitest` — simplest path: put `"types": ["vitest/globals"]` under `compilerOptions` in `tsconfig.app.json` and keep tests under `src/`).

Also add script in `frontend/package.json`:

```json
"test": "vitest run",
"test:watch": "vitest"
```

### 7. Test helpers

**`frontend/src/test/fixtures.ts`**

```ts
export const employeeFixture = {
  id: '11111111-1111-1111-1111-111111111111',
  employeeCode: 'EMP-00001',
  fullName: 'Priya Sharma',
  email: 'priya.sharma@acme.com',
  jobTitle: 'Software Engineer',
  department: 'Engineering',
  country: 'IN',
  currency: 'INR',
  employmentType: 'FULL_TIME',
  hireDate: '2021-04-12',
  salary: 1850000,
  createdAt: '2021-04-12T00:00:00.000Z',
  updatedAt: '2021-04-12T00:00:00.000Z',
};

export const employeesListFixture = {
  data: [employeeFixture],
  meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
};

export const insightsSummaryFixture = {
  headcount: 10000,
  countryCount: 8,
  totalPayrollUsd: 500000000,
  averageSalaryUsd: 50000,
  medianSalaryUsd: 45000,
  exchangeRatesAsOf: '2025-01-01',
};

export const metaFiltersFixture = {
  countries: [
    { code: 'IN', name: 'India', currency: 'INR' },
    { code: 'US', name: 'United States', currency: 'USD' },
  ],
  departments: ['Engineering'],
  jobTitles: ['Software Engineer'],
  employmentTypes: ['FULL_TIME', 'PART_TIME', 'CONTRACT'],
};
```

**`frontend/src/test/handlers.ts`**

```ts
import { http, HttpResponse } from 'msw';
import {
  employeeFixture,
  employeesListFixture,
  insightsSummaryFixture,
  metaFiltersFixture,
} from './fixtures';

const api = (path: string) => `*/api${path}`;

export const handlers = [
  http.get(api('/health'), () => HttpResponse.json({ status: 'ok', database: 'up' })),
  http.get(api('/meta/filters'), () => HttpResponse.json(metaFiltersFixture)),
  http.get(api('/employees'), () => HttpResponse.json(employeesListFixture)),
  http.get(api('/employees/:id'), () => HttpResponse.json(employeeFixture)),
  http.get(api('/insights/summary'), () => HttpResponse.json(insightsSummaryFixture)),
];
```

**`frontend/src/test/setup.ts`**

```ts
import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

**`frontend/src/test/render.tsx`**

```ts
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom';
import type { ReactElement, ReactNode } from 'react';

type Options = Omit<RenderOptions, 'wrapper'> & {
  route?: string;
  routerProps?: MemoryRouterProps;
};

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

export function renderWithProviders(ui: ReactElement, options: Options = {}) {
  const { route = '/', routerProps, ...renderOptions } = options;
  const queryClient = createTestQueryClient();

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MantineProvider>
          <MemoryRouter initialEntries={[route]} {...routerProps}>
            {children}
          </MemoryRouter>
        </MantineProvider>
      </QueryClientProvider>
    );
  }

  return {
    queryClient,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}
```

### 8. App shell + routes

**`frontend/src/components/AppLayout.tsx`**

```tsx
import { AppShell, Burger, Group, NavLink, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Link, Outlet, useLocation } from 'react-router-dom';

export function AppLayout() {
  const [opened, { toggle }] = useDisclosure();
  const location = useLocation();

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{ width: 220, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md">
          <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
          <Title order={3}>ACME Salary</Title>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <NavLink
          component={Link}
          to="/insights"
          label="Insights"
          active={location.pathname.startsWith('/insights')}
        />
        <NavLink
          component={Link}
          to="/employees"
          label="Employees"
          active={location.pathname.startsWith('/employees')}
        />
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
```

**`frontend/src/features/insights/InsightsPage.tsx`**

```tsx
import { Title } from '@mantine/core';

export function InsightsPage() {
  return <Title order={2}>Insights</Title>;
}
```

**`frontend/src/features/employees/EmployeesPage.tsx`**

```tsx
import { Title } from '@mantine/core';

export function EmployeesPage() {
  return <Title order={2}>Employees</Title>;
}
```

**`frontend/src/features/employees/EmployeeDetailPage.tsx`**

```tsx
import { Title } from '@mantine/core';
import { useParams } from 'react-router-dom';

export function EmployeeDetailPage() {
  const { id } = useParams();
  return <Title order={2}>Employee {id}</Title>;
}
```

**`frontend/src/App.tsx`**

```tsx
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';

import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { EmployeeDetailPage } from './features/employees/EmployeeDetailPage';
import { EmployeesPage } from './features/employees/EmployeesPage';
import { InsightsPage } from './features/insights/InsightsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider defaultColorScheme="light">
        <Notifications position="top-right" />
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/insights" replace />} />
              <Route path="insights" element={<InsightsPage />} />
              <Route path="employees" element={<EmployeesPage />} />
              <Route path="employees/:id" element={<EmployeeDetailPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MantineProvider>
    </QueryClientProvider>
  );
}
```

**`frontend/src/main.tsx`** (Vite default is fine — keep it calling `<App />`)

Delete Vite boilerplate you don’t need (`App.css`, demo assets, etc.). Keep `index.css` empty or minimal.

### 9. Smoke-check

```bash
npm run dev
# open http://localhost:5173 → should redirect to /insights
# with backend running: curl http://localhost:5173/api/health
npm test   # should pass with 0 tests or only setup
```

### Commit A

```bash
git add frontend docs/prompts/06-frontend-scaffolding.md
git commit -m "$(cat <<'EOF'
chore: scaffold React frontend with Mantine, Vitest and API proxy

EOF
)"
```

---

## Part B — Red tests (`test:`)

Create **only** these two files first (no implementations yet — or stub-export so imports resolve; if modules are missing, Vitest fails on resolve, which is fine for red).

**`frontend/src/lib/formatMoney.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { formatMoney } from './formatMoney';

describe('formatMoney', () => {
  it('formats USD with symbol, grouping and two decimals', () => {
    expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50');
  });

  it('formats INR with symbol and grouping', () => {
    expect(formatMoney(1850000, 'INR')).toBe('₹18,50,000.00');
  });

  it('formats JPY with no decimal places', () => {
    expect(formatMoney(1234, 'JPY')).toBe('¥1,234');
  });

  it('formats EUR with symbol and two decimals', () => {
    expect(formatMoney(9900.1, 'EUR')).toBe('€9,900.10');
  });
});
```

**Note on INR:** `en-US` uses `$1,850,000.00`-style grouping (`₹1,850,000.00`), not Indian lakh grouping. Prefer deterministic `en-US`:

```ts
expect(formatMoney(1850000, 'INR')).toBe('₹1,850,000.00');
```

Use that expectation (replace the INR line above).

**`frontend/src/api/client.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { ApiError, apiFetch, buildQuery } from './client';
import { server } from '../test/setup';
import { http, HttpResponse } from 'msw';

describe('buildQuery', () => {
  it('builds a query string from defined params', () => {
    expect(buildQuery({ page: 1, search: 'priya', country: 'IN' })).toBe(
      'page=1&search=priya&country=IN',
    );
  });

  it('omits undefined, null and empty string values', () => {
    expect(buildQuery({ page: 2, search: '', country: undefined, department: null })).toBe(
      'page=2',
    );
  });

  it('encodes special characters', () => {
    expect(buildQuery({ search: 'a & b' })).toBe('search=a%20%26%20b');
  });
});

describe('apiFetch', () => {
  it('returns parsed JSON on success', async () => {
    const data = await apiFetch<{ status: string }>('/health');
    expect(data).toEqual({ status: 'ok', database: 'up' });
  });

  it('throws ApiError with server message string', async () => {
    server.use(
      http.get('*/api/employees/missing', () =>
        HttpResponse.json(
          { statusCode: 404, message: 'Employee not found', error: 'Not Found' },
          { status: 404 },
        ),
      ),
    );

    const err = await apiFetch('/employees/missing').catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe('Employee not found');
  });

  it('joins array validation messages', async () => {
    server.use(
      http.post('*/api/employees', () =>
        HttpResponse.json(
          {
            statusCode: 400,
            message: ['email must be an email', 'salary must be a positive number'],
            error: 'Bad Request',
          },
          { status: 400 },
        ),
      ),
    );

    const err = await apiFetch('/employees', { method: 'POST', body: '{}' }).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe('email must be an email; salary must be a positive number');
  });
});
```

Run and confirm red:

```bash
npm test
```

### Commit B

```bash
git add frontend/src/lib/formatMoney.test.ts frontend/src/api/client.test.ts
git commit -m "$(cat <<'EOF'
test: formatMoney and API client specs

EOF
)"
```

---

## Part C — Green (`feat:`)

**`frontend/src/lib/formatMoney.ts`**

```ts
/** Always use en-US so grouping/symbols are deterministic across machines. */
export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}
```

**`frontend/src/api/client.ts`**

```ts
const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  readonly statusCode: number;
  readonly error?: string;

  constructor(statusCode: number, message: string, error?: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.error = error;
  }
}

type QueryValue = string | number | boolean | null | undefined;

export function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  return search.toString();
}

function formatMessage(message: string | string[]): string {
  return Array.isArray(message) ? message.join('; ') : message;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = response.statusText || 'Request failed';
    let error: string | undefined;
    let statusCode = response.status;

    try {
      const body = (await response.json()) as {
        statusCode?: number;
        message?: string | string[];
        error?: string;
      };
      if (body.message !== undefined) message = formatMessage(body.message);
      if (body.error) error = body.error;
      if (body.statusCode) statusCode = body.statusCode;
    } catch {
      // non-JSON error body — keep statusText
    }

    throw new ApiError(statusCode, message, error);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
```

```bash
npm test
```

All should pass. Fix INR expectation if your `Intl` output differs slightly — assert against whatever `en-US` actually prints once.

### Commit C

```bash
git add frontend/src/lib/formatMoney.ts frontend/src/api/client.ts
git commit -m "$(cat <<'EOF'
feat: formatMoney helper and typed API client

EOF
)"
```

---

## After Phase 7

Tick the Phase 7 boxes in `docs/05-implementation-plan.md`, add a build-log row in `docs/06-ai-usage.md`, then start Phase 8 (employees UI, batch red → green).

If Vite’s ESLint flat config fights Prettier, say so and I’ll give the exact `eslint.config.js` paste for your generated file. Same if `vitest` types complain about `vite.config.ts` — common fix is `/// <reference types="vitest/config" />` at the top of that file.

---

**User**

DO the step 6 

---

**Cursor**

I'll apply step 6: Vite config (proxy + Vitest), test scripts, and Vitest types.

Vite config already has proxy + test; finishing step 6 with Vitest typing, `tsconfig` types, and test scripts.

Step 6 is done:

- `vite.config.ts` — uses `defineConfig` from `vitest/config`, `/api` proxy → `:3000`, Vitest `jsdom` + `setupFiles`
- `package.json` — added `"test"` / `"test:watch"`
- `tsconfig.app.json` — added `"vitest/globals"`

Restart `npm run dev` if the proxy didn’t pick up (config change). Next is **step 7** (test helpers: `setup.ts`, `render.tsx`, `handlers.ts`, `fixtures.ts`).

---

**User**

do the part 8 and part 9 

---

**Cursor**

I'll set up the app shell and routes (part 8), then smoke-check (part 9).

Running smoke checks next: build, tests, and the `/api` proxy.

Fixing MSW 3 typing and Vitest’s empty-suite exit so the smoke checks pass.

Parts 8 and 9 are done.

**Part 8 — App shell + routes**
- `AppLayout` with Insights / Employees nav
- Placeholder pages + `/` → `/insights`
- Providers wired in `App.tsx` (Mantine, Query, Router, Notifications)
- Removed Vite demo CSS/assets; title set to `ACME Salary`

**Part 9 — Smoke**
- `npm run build` — green
- `npm test` — green (0 tests; `passWithNoTests: true`)
- Routes `200`; `/api/health` via proxy → `{"status":"ok","database":"up"}`

Also fixed your MSW 3 setup so TypeScript builds: `onUnhandledFrame` (not `onUnhandledRequest`) and imports from `msw/http`.

When you’re ready to commit the scaffolding:

```bash
git add frontend docs/prompts/06-frontend-scaffolding.md
git commit -m "$(cat <<'EOF'
chore: scaffold React frontend with Mantine, Vitest and API proxy

EOF
)"
```

Next is **Part B** — red tests for `formatMoney` and the API client.

---

**User**

<timestamp>Saturday, Dec 5, 2026, 10:34 PM (UTC+5:30)</timestamp>
<system_notification>
The following task has finished. If you were already aware, ignore this notification and do not restate prior responses.

<task>
kind: shell
status: aborted
task_id: 712948
title: Smoke HTTP routes and API proxy
tool_call_id: call-7942fcfa-db88-479c-986c-0c81c0684054-44
fc_79b25ee5-31e6-4c4f-ba9f-a72711e642b9_2
output_path: /home/sachin/.cursor/projects/home-sachin-01-WorkSpace-Learning-salary-management-incubyte/terminals/712948.txt
</task>
</system_notification>
<user_query>Briefly inform the user about the task result and perform any follow-up actions (if needed). If there's no follow-ups needed, don't explicitly say that.</user_query>

---

**Cursor**

That earlier smoke-check curl hung and was aborted; a later retry confirmed routes and the `/api` proxy are fine (health `200`). No further action needed from that task.

---

**User**

 Okay so before moving to phase 8 
this is the UI design which we are going to use 
Implement this design from UXMagic as a live application.
frame 1: 6b143739d2f810736683a5c3
frame 2: 6b143739d2f810736683a5c7
frame 3: 6b143739d2f810736683a5cb

The application should:
- Use React and modern web technologies
- Match the design system and visual styling exactly
- Be fully responsive and accessible
- Use semantic HTML and proper component structure
- Include all interactive elements shown in the design


WE will be replicating this and try to match the ui using Mantine Okay 
so from this if you will create any UI compoent try to follow this style




---

**Cursor**

I'll pull the UXMagic frames and extract the design system so we can match it with Mantine going forward.

Pulled the three UXMagic frames. Locking the design tokens into a Mantine theme and restyling the app shell to match before Phase 8.

Build is green. Checking a Vitest/MSW worker issue that blocked the test run:

Got it — those three UXMagic frames are the visual source of truth from here on, implemented with **Mantine** (not pasted Tailwind).

### Design locked in
| Token | Value |
|---|---|
| Primary (navy) | `#1F3A5F` |
| Accent / tertiary (teal) | `#0F766E` |
| Page background | `#F6F8FA` |
| Cards / sidebar | white + `#D9E0E7` borders |
| Destructive | `#C2413B` |
| Radius | `0.5rem` |
| Type | Inter + JetBrains Mono |
| Shell | Left sidebar (240px), “A” brand mark, Insights / Employees |

**Screens:** Insights → Employees list (+ Add modal) → Employee detail (edit, change salary, delete, history).

### What I applied now
- `frontend/src/theme.ts` — Mantine theme from those tokens  
- AppShell restyled to match the left-nav frames  
- **D-25** in the decision log  
- MSW pinned to **v2** (MSW 3 was breaking Vitest workers)  
- Build + **10 tests** green on Node 26  

### Out of scope vs the mockups
Won’t build: Export report, Manage columns, fake QoQ deltas — API doesn’t support them.

Phase 8 pages/modals will follow this look. When ready to commit the theme/shell:

```bash
git add frontend/src/theme.ts frontend/src/components/AppLayout.tsx frontend/src/App.tsx \
  frontend/src/test frontend/index.html frontend/src/index.css frontend/vite.config.ts \
  frontend/package.json frontend/package-lock.json \
  docs/03-decision-log.md docs/prompts/06-frontend-scaffolding.md
git commit -m "$(cat <<'EOF'
chore: apply UXMagic ACME theme to Mantine app shell

EOF
)"
```

Say when to start Phase 8 (employees UI, batch red → green).

---

**User**

Lets start with Phase 8 before procedding thell me the steps you will follow

---

**Cursor**

## Phase 8 plan — Employees UI

Phase 7 is committed. We’ll stay on **batch TDD** and match the UXMagic Employees / Employee Detail frames via Mantine.

### Preconditions (quick)
1. Tick Phase 7 boxes in `docs/05-implementation-plan.md` (if not already).
2. Start prompt log `docs/prompts/07-employees-ui.md`.
3. Extend MSW fixtures/handlers for list, create, update, salary change, history, delete, and `/meta/filters` as tests need them.

---

### Batch 1 — Employees list (+ add)
**Red (one `test:` commit)** — write all of these specs first; show they fail:
1. Lists rows from API with pagination
2. Debounced search + filters send correct query params
3. Salary sort enabled only when a country is selected
4. Add employee form — validation, submit payload, success notification, list refresh

**Green (`feat:`)** — implement minimum to pass:
- `EmployeesPage`, filter toolbar, table, pagination
- `EmployeeForm` / Add modal
- hooks: `useEmployees`, `useMetaFilters`, `useCreateEmployee`
- API modules as needed

**Refine** if needed (`refactor:` / extra `test:`).

---

### Batch 2 — Employee detail (+ edit, salary, delete)
**Red** — all specs first:
5. Detail page — profile + salary history newest first  
6. Edit employee — non-salary fields; country read-only  
7. Change salary modal — reason required, submit, server error, history refresh  
8. Delete with confirmation (can be lighter coverage)

**Green** — `EmployeeDetailPage`, edit form, `ChangeSalaryModal`, delete confirm, hooks (`useEmployee`, `useSalaryHistory`, `useChangeSalary`, `useUpdateEmployee`, `useDeleteEmployee`).

**Refine** if needed.

---

### Style / product rules (while building)
- UXMagic look via `theme.ts` (cards, navy primary, teal accents, table chrome)
- Country locked after create; salary only via change-salary modal
- No Export / Manage columns / fake QoQ deltas
- Fake timers or `findBy*` for debounce — no arbitrary sleeps

---

### Commit rhythm (you commit)
```
test: employees list, filters, salary-sort gate and add form (red)
feat: employees list page with search filters pagination and add
test: employee detail edit change-salary and delete (red)
feat: employee detail page with edit salary change and delete
```
(+ refine commits if useful)

---

I’ll do **Batch 1 red first** (all list/add specs failing), then pause for you to run/commit before green — unless you want both batches’ reds written in one go.

Say **go** (and whether Batch 1 only or all Phase 8 reds first).

---

**User**

lets go with Batch 1 red

---

**Cursor**

Writing Batch 1 red specs for the employees list, filters, salary-sort gate, and add form. Checking current frontend test setup and API shapes first.

Writing Batch 1 failing specs and updating test helpers so they fail for the right reasons.

Fixing test setup (`matchMedia`) and adding a minimal `EmployeeForm` stub so failures are behavioral, not infrastructure noise.

Batch 1 is **red**.

### Specs written
- `EmployeesPage.test.tsx` — list + formatted salary, pagination `page=2`, debounced search/filters, salary-sort gate, add → notify → refresh, meta filter options
- `EmployeeForm.test.tsx` — required fields, invalid email, non-positive salary, create payload (no `currency`)

### Support (test-only)
- Richer fixtures + `POST /employees` handler  
- `Notifications` + `matchMedia` in test setup  
- Stub `EmployeeForm` (returns `null`) so the suite resolves

### Result
`10 failed` (Batch 1) · `10 passed` (formatMoney + API client)

Commit when ready:

```bash
git add frontend/src/features/employees/EmployeesPage.test.tsx \
  frontend/src/features/employees/EmployeeForm.test.tsx \
  frontend/src/features/employees/EmployeeForm.tsx \
  frontend/src/test \
  docs/05-implementation-plan.md \
  docs/prompts/07-employees-ui.md
git commit -m "$(cat <<'EOF'
test: employees list filters salary-sort gate and add form (red)

EOF
)"
```

Say when to implement Batch 1 **green**.

---

**User**

Batch reds look good, we can start batch one green.

---

**Cursor**

Implementing Batch 1 green: API modules, EmployeeForm, and EmployeesPage until the red specs pass.

Updating tests for Mantine Select/`combobox` quirks and fixing the debounce + fake-timers interaction.

I botched that test file rewrite — fixing it properly now.

Batch 1 is **green** — 20/20 tests, build clean.

### What landed
- API: `types`, `employees`, `meta` + hooks (`useEmployees`, `useMetaFilters`, `useCreateEmployee`)
- `EmployeeForm` — create validation (required, email, salary > 0), payload without `currency`
- `EmployeesPage` — table, pagination, debounced search, filters, salary-sort gate, add modal + notification (UXMagic-styled)

### Commit

```bash
git add frontend/src/api frontend/src/features/employees frontend/src/test \
  docs/05-implementation-plan.md docs/prompts/07-employees-ui.md docs/06-ai-usage.md
git commit -m "$(cat <<'EOF'
feat: employees list with filters, salary-sort gate and add form

EOF
)"
```

Next up when you’re ready: **Batch 2 red** (detail, edit, change salary, delete).

---

**User**

I testing the Batch 1 Looks good we can proceed with Batch 2 red

---

**Cursor**

Writing Batch 2 red specs for employee detail, edit, change-salary, and delete. Checking current pages and fixtures first.

Batch 2 is **red**.

### Specs added
- `EmployeeDetailPage.test.tsx` — details + salary, history newest-first, edit (country locked), change salary + history refresh, server error, delete → list
- `ChangeSalaryModal.test.tsx` — reason required / min length, submit payload, server error display
- `EmployeeForm.test.tsx` — edit mode: no salary in submit payload (country-disabled case already passes from Batch 1)

### Support
- `salaryHistoryFixture` + PATCH/DELETE/history handlers  
- Stub `ChangeSalaryModal`  
- Shared `test/selectOption.ts`

### Result
**11 failed** (Batch 2) · **21 passed** (Batch 1 + shared)

```bash
git add frontend/src/features/employees/EmployeeDetailPage.test.tsx \
  frontend/src/features/employees/ChangeSalaryModal.test.tsx \
  frontend/src/features/employees/ChangeSalaryModal.tsx \
  frontend/src/features/employees/EmployeeForm.test.tsx \
  frontend/src/features/employees/EmployeesPage.test.tsx \
  frontend/src/test \
  docs/05-implementation-plan.md docs/prompts/07-employees-ui.md
git commit -m "$(cat <<'EOF'
test: employee detail edit change-salary and delete (red)

EOF
)"
```

Say when to implement Batch 2 **green**.

---

**User**

Batch 2 green

---

**Cursor**

Implementing Batch 2 green: ChangeSalaryModal, EmployeeDetailPage, and edit-mode form/API wiring until the red specs pass.

Batch 2 is **green** — 32/32 tests, build clean. Phase 8 employees UI is done.

### What landed
- Detail page: profile, salary history, edit (country locked), change-salary modal, delete confirm
- API hooks: get/update/change-salary/history/delete
- `ChangeSalaryModal` with reason validation + server errors

```bash
git add frontend/src/api frontend/src/features/employees \
  docs/05-implementation-plan.md docs/prompts/07-employees-ui.md docs/06-ai-usage.md
git commit -m "$(cat <<'EOF'
feat: employee detail with edit, salary change and delete

EOF
)"
```

Next: **Phase 9 — Insights UI** (same batch red → green).

---

**User**

 Phase 9 — Insights UI lets do Red batch for all then we will do green

---

**Cursor**

Writing the full Phase 9 Insights red batch. Checking the plan, API shapes, and current insights stub.

Phase 9 **red** is ready.

### Specs (`InsightsPage.test.tsx`)
1. Summary cards — headcount, countries, total/avg/median USD, rates as-of  
2. By-country table (local currency + USD avg) and Recharts container  
3. Job-title table loads for selected country (`?country=`)  
4. Defaults to first meta country + local-currency amounts  
5. Departments chart (names + second Recharts container)

### Support
- Fixtures: `insightsByCountry`, `byJobTitle`, `byDepartment`  
- MSW handlers for those three endpoints  

### Result
**5 failed** (Insights) · **32 passed** (Phases 7–8)

```bash
git add frontend/src/features/insights/InsightsPage.test.tsx \
  frontend/src/test/fixtures.ts frontend/src/test/handlers.ts \
  docs/05-implementation-plan.md docs/prompts/08-insights-ui.md
git commit -m "$(cat <<'EOF'
test: insights dashboard summary country job-title and department specs (red)

EOF
)"
```

Say when to implement Phase 9 **green**.

---

**User**

Phase 9 green we can do this now

---

**Cursor**

Implementing Phase 9 green so the Insights specs pass. Reading the tests and building the page.

Summary and by-country stay loading — checking MSW handlers and the insights hooks.

Racey assertions and zero-size Recharts in jsdom — fixing tests, chart sizing, and the ResizeObserver stub.

US average and USD average collide in the fixture; job-title table needs `findByRole`.

All green. Updating plan, prompts, and AI-usage docs.

Phase 9 is green: **37/37** tests pass, build is clean.

Implemented `insights` API client + hooks and `InsightsPage` (summary, country table/chart, job-title Select, department chart). Tweaked assertions and jsdom chart metrics so Recharts cooperates in tests.

Suggested commits:

```bash
git add frontend/src/api/insights.ts frontend/src/api/types.ts \
  frontend/src/features/insights/hooks/ \
  frontend/src/features/insights/InsightsPage.tsx \
  frontend/src/features/insights/InsightsPage.test.tsx \
  frontend/src/test/setup.ts
git commit -m "$(cat <<'EOF'
feat: insights dashboard with summary, country, job-title and department views

EOF
)"

git add docs/05-implementation-plan.md docs/06-ai-usage.md docs/prompts/08-insights-ui.md
git commit -m "$(cat <<'EOF'
docs: tick Phase 9 insights UI and log green pass

EOF
)"
```

---

**User**

Lets do the Phase 10 First we will install on both backend and frontend when we will add JOurney

---

**Cursor**

Checking the Phase 10 plan and current frontend/backend setup before installing Playwright.

Playwright lives in `frontend/e2e` per the architecture; the config will start both backend and frontend via `webServer`. Journeys come next.

Playwright is installed in **frontend only** (per architecture — backend already has Jest/Supertest e2e). `webServer` starts **both** Nest and Vite when you run journeys.

What’s in place:
- `@playwright/test` + Chromium
- `frontend/playwright.config.ts` — `webServer` waits on `http://127.0.0.1:3000/api/health` and Vite `:5173`
- Scripts: `npm run test:e2e` / `test:e2e:ui`
- Empty `frontend/e2e/` ready for journeys

Prerequisite for later journeys: Postgres up + `npm run seed` in `backend/`.

Suggested commit:

```bash
git add frontend/package.json frontend/package-lock.json \
  frontend/playwright.config.ts frontend/e2e/ \
  docs/05-implementation-plan.md docs/06-ai-usage.md docs/prompts/09-playwright-e2e.md
git commit -m "$(cat <<'EOF'
chore: install Playwright with webServer for Nest and Vite

EOF
)"
```

Say when you want the three journeys written.

---

**User**

WE can do three journeys

---

**Cursor**

Writing the three Playwright journeys. Checking UI selectors and seed data so the specs hit real flows.

Adding a11y labels where needed, then writing the three journey specs.

Making salary changes idempotent, tightening Select matching, and re-seeding before the e2e suite so headcount stays at 10,000.

All three journeys passed. Updating docs and verifying unit tests still pass.

Vitest is picking up Playwright specs — excluding `e2e` from the Vitest config.

Phase 10 journeys are green: **3/3 Playwright**, **37/37 Vitest**.

| Journey | Spec |
|---|---|
| Insights: 10,000 headcount + country rows | `e2e/01-insights.spec.ts` |
| Search → change salary → history | `e2e/02-employees.spec.ts` |
| Add employee → find via search | `e2e/02-employees.spec.ts` |

Also: `globalSetup` re-seeds before each run, Vitest excludes `e2e/`, tables got `aria-label`s for selectors.

Suggested commit:

```bash
git add frontend/e2e/ frontend/playwright.config.ts frontend/vite.config.ts \
  frontend/src/features/employees/EmployeeDetailPage.tsx \
  frontend/src/features/employees/EmployeesPage.tsx \
  docs/05-implementation-plan.md docs/06-ai-usage.md docs/prompts/09-playwright-e2e.md
git commit -m "$(cat <<'EOF'
test: add Playwright journeys for insights, salary change and add employee

EOF
)"
```

Next up is Phase 11 wrap-up when you’re ready.

---

**User**

i can watch the test of playwright ?

---

**Cursor**

Yes. A few ways:

**1. HTML report** (what you have open now)
```bash
npx playwright show-report
```
Shows the last run’s results, traces, and screenshots.

**2. Watch / step through (best for exploring)**
```bash
cd frontend && npm run test:e2e:ui
```
Opens Playwright UI: pick a test, run it, time-travel the DOM, and inspect actions.

**3. See the browser while tests run**
```bash
cd frontend && npx playwright test --headed
```
Or slow it down:
```bash
npx playwright test --headed --slow-mo=500
```

**Prerequisite:** Postgres up (seed runs automatically via `globalSetup`). If Nest/Vite aren’t already running, `webServer` starts them.

Use `test:e2e:ui` if you want an interactive watch; use `--headed` if you just want to see Chromium drive the app.

---

**User**

Yes LEts done with Phase 11 also add a single command to run both at a single 

---

**Cursor**

Checking Phase 11 requirements and the repo root so we can finish wrap-up and add a single run command.

Phase 11 is done. One command runs both apps:

```bash
npm run install:all   # once
npm run dev           # Nest API + Vite together
```

Also added from the root: `seed`, `migration:run`, `test`, `test:e2e`, `build`, `lint`.

Wrap-up includes root `README.md` (with screenshots), D-26, finalised AI usage, and plan ticks. Optional CI/demo video skipped on purpose.

Suggested commit:

```bash
git add package.json package-lock.json README.md AGENTS.md \
  backend/README.md frontend/README.md \
  docs/screenshots/ docs/03-decision-log.md docs/04-testing-strategy.md \
  docs/05-implementation-plan.md docs/06-ai-usage.md docs/prompts/10-wrap-up.md
git commit -m "$(cat <<'EOF'
docs: Phase 11 wrap-up with root README and npm run dev for API + web

EOF
)"
```

---

**User**

<timestamp>Saturday, Dec 5, 2026, 11:48 PM (UTC+5:30)</timestamp>
<system_notification>
The following task has finished. If you were already aware, ignore this notification and do not restate prior responses.

<task>
kind: shell
status: aborted
task_id: 712950
title: Start Vite for screenshots
tool_call_id: call-f2e99cbe-794e-4d61-896c-22d358ffe126-146
fc_b4a8bce5-8f06-461e-a6f8-ad6f768e047c_0
output_path: /home/sachin/.cursor/projects/home-sachin-01-WorkSpace-Learning-salary-management-incubyte/terminals/712950.txt
</task>
</system_notification>
<user_query>Briefly inform the user about the task result and perform any follow-up actions (if needed). If there's no follow-ups needed, don't explicitly say that.</user_query>

---

**Cursor**

The temporary Vite process used for README screenshots has stopped — that was expected after the captures finished. Phase 11 wrap-up is unchanged: use `npm run dev` from the repo root when you want API + web running again.

---

**User**

@AppLayout.tsx (84-116) 
I want some changes to this Navbar
first change should be add icon to insights and  employee
use this lucid icon chart-bar and users  

also make the Navbar collapse able only icon will appear after the collapse

---

**Cursor**

Checking AppLayout and whether Lucide is already in the project.

Updating AppLayout with Lucide icons and an icon-only collapsible desktop navbar.

Navbar updates in `AppLayout.tsx`:

1. **Icons** — Insights uses Lucide `ChartBar`, Employees uses `Users`
2. **Collapse** — chevron control (desktop) shrinks the sidebar to ~72px; labels and footer hide; icons stay; tooltips show the label on hover

Mobile burger behavior is unchanged. Refresh the app and try the chevrons at the bottom of the sidebar.

---

**User**

add lucid icon to all button 
add employee button 
delete employee change salary edit cancel all button should have relaevernt icon

---

**Cursor**

Finding all buttons in the UI and adding relevant Lucide icons.

Lucide icons are on the employee action buttons:

| Button | Icon |
|---|---|
| Add employee | `UserPlus` |
| Edit | `Pencil` |
| Change salary | `Banknote` |
| Delete / Delete employee | `Trash2` |
| Cancel | `X` |
| Save changes / Save salary change | `Save` |
| Sort: Hire date | `CalendarDays` |
| Sort by salary | `ArrowUpDown` |
| Clear filters | `FilterX` |

Employee unit tests still pass (22/22).

---

**User**

As you know, currently we are connecting with a local Docker Postgres server, right? But now I want that because I'm going to host this backend and frontend. So, I want to connect this with a Neon Postgres. So, what changes should I need to do for this, and what value should I extract from Postgres Neon, so that it will connect easily? Also, like should I have to create those databases in Neon or it will get created automatically? tell me the steps which need to be do.

---

**Cursor**

Let me check how the backend currently reads its DB config so the steps match your code.

Short answer: yes, you need a small code change, because the backend currently doesn't use SSL and Neon requires it. Neon creates one database for you, but it doesn't create tables or data.

## What to take from Neon

In the Neon console, open your project, click **Connect**, and pick the **direct** (non-pooled) connection. You need these values:

| Backend env var | Neon value |
|---|---|
| `DATABASE_HOST` | Host like `ep-xxxx.<region>.aws.neon.tech`. Use the direct host without `-pooler`. |
| `DATABASE_PORT` | `5432` |
| `DATABASE_USER` | Usually `neondb_owner` |
| `DATABASE_PASSWORD` | The generated password |
| `DATABASE_NAME` | `neondb` (default), or a database you create |
| `DATABASE_SSL` | `true` (new, see below) |

Use the direct host for migrations and the seed script, because pooled connections can misbehave with migrations. The pooled host is fine for the running API once it's hosted.

## Do you have to create the databases?

- **App database:** Neon already created `neondb` in your project. You can set `DATABASE_NAME=neondb` and skip creating anything. If you'd rather keep the name `salary_management`, create it under **Databases** in the Neon console, or run `CREATE DATABASE salary_management;`.
- **Tables:** these are not created automatically, because the app uses migrations and never `synchronize`. You run `npm run migration:run` once.
- **Data:** run `npm run seed` once to load the 10,000 employees.
- **Test database:** you don't need one on Neon. Keep running integration tests against your local Docker `salary_management_test`. Those tests truncate tables, so never point them at the hosted database.

## Code changes

1. **Add SSL support in both places that open a connection:**
   - `backend/src/config/database.config.ts` (the running API)
   - `backend/src/database/data-source.ts` (migrations and the seed script)

   In both, add `ssl: DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : false`. Local Docker keeps working, because the variable is unset there.
2. **Allow the frontend to call the hosted API.** `main.ts` has no CORS today (D-21 relied on the Vite proxy). Add `app.enableCors({ origin: process.env.CORS_ORIGIN })`.
3. **Point the frontend at the hosted API.** Set `VITE_API_BASE_URL=https://<your-backend-host>/api` at build time in the frontend host.
4. **Add the new vars to `backend/.env.example`:** `DATABASE_SSL` and `CORS_ORIGIN`. Never commit the real `.env`.

## Steps

1. Create the Neon project and copy the direct connection values.
2. Put them in `backend/.env` with `DATABASE_SSL=true`.
3. From `backend/`, run `npm run migration:run`.
4. Run `npm run seed`. This **truncates** `employees` and `salary_history`, so only run it on a database you're happy to wipe.
5. Start the API with `npm run start:dev` and check `/api/health` returns `database: up`.
6. On the backend host, set the same env vars. Don't run seed there automatically.
7. On the frontend host, set `VITE_API_BASE_URL` and build.

Two gotchas:
- If the connection errors, remove `channel_binding=require` from any connection string you copied.
- Neon's free tier suspends the database when idle, so the first request after a pause can be slow.

If you want, I can make the SSL and CORS changes, update `.env.example`, and add a decision-log entry. I'd write a failing test for the config first, as per the TDD rule.

---

**User**

Okay, I got it, but you told me that we have to create two databases, right? for test also we have to create one, or only the database main is enough here. Also, like this is my connection string you can you modify the ENVs and code if needed.

postgresql://neondb_owner:npg_bU9J2kEBGQKA@ep-long-surf-ao0mmk96-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

---

**Cursor**

Only the main database is needed on Neon; the test database stays on your local Docker Postgres. Let me look at your current `.env` and how config/tests load it before changing anything.

I'll keep the TDD rhythm: a failing spec for the SSL and test-env behaviour first, then the code. Checking how `ConfigService` resolves values so the spec isn't skewed by Jest's own `NODE_ENV=test`.

`ConfigService` reads `process.env` first, so the spec will turn that off to test only the values it passes in. Writing the failing spec now.

Red as expected: the SSL and env-file tests fail, and the existing database-name behaviour already passes. Now the implementation.

Green code is in. Now the env files: Neon goes in `.env` (switched to the direct host for migrations and seed), and local Docker goes in a new `.env.test` so integration tests stay local.

Now verifying: unit tests, that secrets stay ignored by git, then a migration and seed against Neon.

All 123 unit tests pass, lint is clean, and both `.env` and `.env.test` are git-ignored. Now creating the tables and seeding Neon.

Neon now has the tables and 10,000 employees. Last checks: the API boots against Neon, and integration tests still go to local Docker.

The container just came up (it shows "Up less than a second"), so it was down during my run. Re-running the integration suite now.

Integration tests pass on local Docker (60/60). Last check: boot the API against Neon.

The API runs on Neon: health reports `database: up`, and insights return headcount 10,000. I'll log the decision and the prompts, as the project rules require.

One more: the README setup should mention the new `.env.test`.

You only need **one** database on Neon, the main one. I said two earlier, but the test database should stay on your local Docker Postgres, because integration tests wipe tables before each run.

Your backend is now connected to Neon and working. The API's health check reports the database as up, and insights return headcount 10,000.

**What I changed:**
- **SSL support:** `DATABASE_SSL=true` turns on a verified SSL connection, which Neon requires. It applies to both the running API (`database.config.ts`) and the migration/seed scripts (`data-source.ts`). Without it, everything still connects to local Docker as before.
- **Tests stay local:** when tests run, a new `backend/.env.test` (local Docker values) is read before `.env`. So even with `.env` on Neon, integration tests can't touch the hosted data.
- **Your `.env`:** filled in from your connection string, using the **direct** host (`ep-long-surf-ao0mmk96…`, no `-pooler`) because migrations work more reliably that way. `channel_binding` isn't needed in this setup. Your old Docker values are kept as comments.
- **Templates and docs:** `.env.example`, a new `.env.test.example`, a `.gitignore` exception for it, a README step, decision D-27 and the prompt log. `.env` and `.env.test` are git-ignored.

**Already done on Neon:** I ran the migration (tables created in `neondb`) and the seed (10,000 employees, about 19 seconds).

**Tests:** 123 backend unit tests and 60 integration tests pass. My first integration run failed because your Docker Postgres container was stopped at that moment. Once it came back up, they all passed against local Docker.

**Still needed when you deploy:**
- On the backend host, set the same `DATABASE_*` variables. You can switch to the `-pooler` host there.
- Don't run the seed on the host; it wipes the tables.
- Two hosting changes are still open:
  - **CORS:** the backend doesn't allow cross-origin requests yet, so the browser will block calls from a frontend on a different domain.
  - **`VITE_API_BASE_URL`:** set it on the frontend host to point at the hosted API.

  I can add CORS next if you want.

Your Neon password is now in this chat. If that matters to you, you can reset it from the Neon dashboard and update `backend/.env`.

Suggested commits, test first:

```bash
git add backend/src/config/database.config.spec.ts
git commit -m "test: database config SSL option and test env-file precedence (red)"

git add backend/src/config/database.config.ts backend/src/database/data-source.ts \
  backend/src/app.module.ts backend/.env.example backend/.env.test.example .gitignore \
  README.md docs/03-decision-log.md docs/prompts/11-hosting-neon.md
git commit -m "feat: connect to Neon over SSL while integration tests stay on local Docker"
```

---

**User**

So now if we have aviation in local also, so it will be pointing to neon only, right?

---

**Cursor**

Yes, assuming you meant "application". When you run the app locally, it now uses Neon:

- **`npm run dev`, `npm run migration:run`, `npm run seed`** all read `backend/.env`, which points at Neon.
- **The frontend** calls your local backend through the Vite proxy, and that backend talks to Neon.
- **Backend integration tests (`npm run test:backend:e2e`)** are the exception. They load `.env.test` first, so they still use local Docker.
- **Backend unit tests** don't touch any database.

One gotcha: **Playwright (`npm run test:e2e`) now hits Neon.** Before every run it re-seeds the database, which wipes and reloads it, so each run resets Neon. The seed is deterministic, so you get the same 10,000 employees back, but any data you changed by hand is lost. The journeys also add an employee and a salary change to Neon.

To use Docker locally again, swap the commented Docker block in `backend/.env` back in and set `DATABASE_SSL=false`.

If you'd rather Playwright never touch Neon, I can make it run against local Docker, the same way the integration tests do.

---

**User**

Do I need to, like, add the test DB in DB also? Like is, is it a good practice, or I have to just keep it in local only to be better?

---

**Cursor**

Keep the test database local. That's the better practice for this project.

- **Safety:** integration tests wipe tables before every test. Keeping them off the hosted database means they can never touch real data.
- **Speed:** every query to Neon goes over the internet. You saw it already: the seed took about 19 seconds on Neon and about 1.5 seconds on Docker. Sixty integration tests with constant table wipes would get noticeably slower.
- **Reliability:** Neon's free tier suspends idle databases. The first connection after a pause is slow and could hit test timeouts, which makes tests flaky.
- **Free-tier limits:** test runs would use up your Neon compute hours and storage for no benefit.

A hosted test database only makes sense when the machine running the tests has no local Postgres, typically CI. Even then, the usual approach is either:
- a temporary Postgres container started inside the CI job (GitHub Actions supports this directly), or
- a temporary Neon **branch**: a throwaway copy created per test run and deleted afterwards. Neon offers this feature for exactly this case.

Never point tests at the same Neon database the app uses.

So for now you don't need to do anything. Neon holds only `neondb` for the app, and tests stay on Docker. If you add GitHub Actions later, use a Postgres container there.

---

**User**

I want thinking to deploy the whole application working backend and frontend in a cloud Run what you think ?
we will dockerlize the app and try to send as small as size image to Artifact Resigterly and there there we will deply in cloud is this plan work or you have any other plan 
i have gcp account and inside the project I already have this api cloud run artificat etc enable

---

**Cursor**

Your plan works: build small images, push to Artifact Registry, deploy on Cloud Run. The main thing left to decide is whether the frontend and backend run as **one** service or **two**.

## The three options

1. **One Cloud Run service (my recommendation for this assessment).** The NestJS backend also serves the built React files. The browser loads the app and calls `/api` on the same URL.
   - One image, one deploy, one URL to share with reviewers.
   - No CORS setup, and no need to bake the API URL into the frontend build.
   - Downside: frontend and backend always deploy together. That's fine here.

2. **Two Cloud Run services.** The API runs in one, and the frontend runs in a second served by nginx.
   - Two images, two deploys, two URLs.
   - Needs CORS on the backend, and `VITE_API_BASE_URL` set when the frontend is built.
   - More moving parts for no real gain at this size.

3. **Frontend on Firebase Hosting, API on Cloud Run.** Firebase serves the static files from its CDN and forwards `/api/**` to your Cloud Run service, so it's still same-origin with no CORS.
   - This is the most "proper" production setup, but it adds a second tool.

## Keeping the image small

- Use a multi-stage Dockerfile. One stage builds both apps; the final stage is `node:26-alpine` with only production dependencies, the compiled backend and the frontend's static files.
- Add a `.dockerignore` so `node_modules`, `.env` files, tests and Playwright output never enter the image.
- Expect roughly 150–200 MB. Most of that is the Node runtime itself.

## Cloud Run details that matter here

- **Region:** your Neon database is in Singapore (`ap-southeast-1`). Deploy Cloud Run and Artifact Registry in **`asia-southeast1`** (Singapore) too. Otherwise every query crosses regions and the app feels slow.
- **Port:** Cloud Run sets `PORT=8080`. `main.ts` already reads `PORT`, so nothing changes.
- **Secrets:** store the database password in Secret Manager and attach it to the service, rather than as a plain environment variable. That needs the Secret Manager API enabled.
- **Database host:** use Neon's **pooled** (`-pooler`) host on Cloud Run, since several instances may connect at once.
- **Migrations and seed:** don't run them on container start. Neon is already migrated and seeded. For future migrations, run `npm run migration:run` from your machine, or later as a Cloud Run Job.
- **Cold starts:** with minimum instances at 0 (cheapest), the first request after idle wakes both Cloud Run and Neon, so expect a few seconds' delay. That's fine for a demo.
- **No authentication:** the public URL lets anyone edit or delete employees. That matches the documented scope, but keep in mind who you share it with.

## Code changes for option 1 (all small)

1. Have the backend serve the built frontend for every non-`/api` route, so React Router's URLs work on refresh.
2. Add the Dockerfile and `.dockerignore`.
3. Add deploy notes to the README with the exact `gcloud` commands: create the Artifact Registry repo, build and push, deploy with the secret attached.

Which option do you want?

**Cloud Run deployment shape**

> **How should the frontend and backend be deployed on Cloud Run?**
> - One Cloud Run service: NestJS serves the API and the built React app (Recommended) ✔
> - Two Cloud Run services: API + nginx frontend (needs CORS)
> - Frontend on Firebase Hosting, API on Cloud Run (rewrite /api to Cloud Run)

> **Where should the Docker image be built?**
> - Cloud Build (gcloud builds submit), no local Docker push needed (Recommended)
> - Build locally with Docker, then push to Artifact Registry ✔

Going with one Cloud Run service, built locally. First I'll check the backend build output, `main.ts`, the test app helper, and whether a static-file module is already installed.

Red for the right reason: `serveClient` doesn't exist yet. Implementing it with Express, which Nest already ships, so no new dependency.

Every integration suite fails, including ones I didn't touch, which points at the database rather than my change. Checking the first error and the Docker container.

Docker Desktop itself isn't running (no Docker socket), so the local Postgres is down. I need it for both the integration tests and the image build, so I'll try starting Docker Desktop.

The build only needs `src`, `index.html`, `public` and config files. I'll keep `*.tsbuildinfo` out of the image too: a stale one makes `nest build` skip emitting `dist`.

The build failed inside the container on `npm ci` with a network error after about 2.5 minutes. That's connectivity, not the Dockerfile. Checking the exact npm error before retrying.

Installing production dependencies alone works fine, so the failure was likely a transient network problem, possibly from three `npm ci` runs downloading in parallel. Retrying the full build.

The app renders from the container with Neon data and no browser errors. Now looking at what makes up the 287 MB, to see if it's worth trimming.

That last prompt-log edit was a mistake; reverting it and appending this conversation's prompts properly.

The app is packaged as one image and ready for Cloud Run. I built and ran it locally against Neon: the API, the React app and page refreshes on deep links all work. Pushing to Artifact Registry and deploying is left to you, because the **gcloud CLI isn't installed** on this machine.

**What I added:**
- **Backend serves the frontend:** when `CLIENT_DIR` is set, NestJS serves the built React app. Any non-`/api` page (like `/employees/<id>`) returns the app, so a refresh works, and unknown `/api` routes still return a JSON 404. Locally nothing changes, because `CLIENT_DIR` isn't set there. I wrote a 5-case integration test first, saw it fail, then implemented it.
- **`Dockerfile` (repo root):** builds the frontend and backend, then copies only what's needed into a plain Alpine image with just the `node` binary. No npm inside, and it runs as a non-root user.
  - Size: **265 MB on disk, about 84 MB compressed**, which is roughly what gets pushed. Most of the rest is the Node 26 runtime itself.
- **`.dockerignore`:** keeps `node_modules`, `.env` files, tests and docs out of the image.
- **Root scripts:** `npm run docker:build` and `npm run docker:run` (app at http://localhost:8080, using your `backend/.env`).
- **README "Deploy to Cloud Run" section:** exact commands for the Artifact Registry repo, a Secret Manager secret for the DB password, push and `gcloud run deploy`. Also decision D-28 and the prompt log.

**Two things that came up during the build:**
- Docker Desktop was stopped, so I started it and the `postgres-con` container. Integration tests pass (65/65), unit tests pass (123/123), lint is clean.
- The first two image builds failed on `npm ci` with network resets. I added an npm download cache and retries to the Dockerfile, and it has built reliably since. Later rebuilds are also much faster.

**Your next steps:**
1. Install the gcloud CLI (`sudo snap install google-cloud-cli --classic`).
2. Run the README's one-time setup with your project ID. Use region **`asia-southeast1`** so the app sits next to your Neon database in Singapore. Enable the **Secret Manager** API if it isn't on yet.
3. Run the build, push and deploy commands. On Cloud Run, use Neon's **`-pooler`** host for `DATABASE_HOST`.

Remember the app has no login, so anyone with the URL can edit or delete employees.

Suggested commits:

```bash
git add backend/test/client.e2e-spec.ts backend/test/utils/test-app.ts
git commit -m "test: backend serves the built React app with SPA fallback (red)"

git add backend/src/client.setup.ts backend/src/main.ts
git commit -m "feat: serve the React app from NestJS when CLIENT_DIR is set"

git add Dockerfile .dockerignore package.json README.md docs/03-decision-log.md docs/prompts/11-hosting-neon.md
git commit -m "chore: single-image Dockerfile and Cloud Run deploy guide"
```

---

**User**

before pushing i want to run the Docker image in local to test 
show me the steps i will run

---

**Cursor**

From the repo root, run these in order. You need Docker Desktop running; check with `docker info`, and if it isn't up, start it with `systemctl --user start docker-desktop`.

**1. Build the image**

```bash
npm run docker:build
```

The first build takes a few minutes; rebuilds are much faster thanks to the npm cache. To check the size afterwards: `docker images salary-management:local`.

**2. Run it**

```bash
npm run docker:run
```

This runs the container in the foreground using your `backend/.env`, which points at **Neon**, and maps it to port 8080. Wait for `Nest application successfully started` in the logs.

**3. Test it**

Open these in your browser:

| URL | Expect |
|---|---|
| http://localhost:8080 | The app (redirects to Insights) |
| http://localhost:8080/employees | Employee list, 10,000 employees |
| http://localhost:8080/api/health | `{"status":"ok","database":"up"}` |
| http://localhost:8080/api/docs | Swagger UI |

Also open any employee's page and press refresh. It should reload the same page, not show a 404.

**4. Stop it**

Press `Ctrl+C` in that terminal. The container is removed automatically.

The container talks to the real Neon database, so anything you add, edit or delete while testing changes Neon's data. To get back to the clean dataset, run `npm run seed`.

If port 8080 is already taken, change the host side of the mapping, e.g. run `docker run --rm --env-file backend/.env -e PORT=8080 -p 9090:8080 salary-management:local` and open http://localhost:9090.

---

**User**

how to setup env I have add in secret manager in gcs ?

---

**Cursor**

Cloud Run doesn't read Secret Manager on its own. You map each secret to an environment variable when you deploy, and give Cloud Run's service account permission to read it.

## 1. What the container needs

| Variable | Value | Where to put it |
|---|---|---|
| `DATABASE_PASSWORD` | Neon password | Secret Manager |
| `DATABASE_HOST` | Neon **pooler** host (`ep-long-surf-ao0mmk96-pooler.c-2.ap-southeast-1.aws.neon.tech`) | Plain env var, or a secret if you prefer |
| `DATABASE_PORT` | `5432` | Plain env var |
| `DATABASE_USER` | `neondb_owner` | Plain env var |
| `DATABASE_NAME` | `neondb` | Plain env var |
| `DATABASE_SSL` | `true` | Plain env var |

Don't set `PORT`, `NODE_ENV` or `CLIENT_DIR`. Cloud Run sets `PORT`, and the other two are already baked into the image. `DATABASE_TEST_NAME` isn't needed in production.

## 2. Let Cloud Run read the secret (once per secret)

Cloud Run runs as the Compute Engine default service account unless you chose another one. Give it read access:

```bash
PROJECT_ID=<your-project-id>
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')

gcloud secrets add-iam-policy-binding <secret-name> \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role=roles/secretmanager.secretAccessor
```

Without this, the deploy fails with a "permission denied on secret" error.

## 3. Map secrets to env vars when deploying

`--set-secrets` uses the format `ENV_VAR_NAME=<secret-name>:<version>`. For example, if your secret is called `db-password`:

```bash
gcloud run deploy salary-management \
  --image $IMAGE \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars "DATABASE_HOST=ep-long-surf-ao0mmk96-pooler.c-2.ap-southeast-1.aws.neon.tech,DATABASE_PORT=5432,DATABASE_USER=neondb_owner,DATABASE_NAME=neondb,DATABASE_SSL=true" \
  --set-secrets "DATABASE_PASSWORD=db-password:latest"
```

If you stored more values as secrets, list them comma-separated, e.g. `--set-secrets "DATABASE_PASSWORD=db-password:latest,DATABASE_HOST=db-host:latest"`, and drop those from `--set-env-vars`.

## Doing it in the Console instead

Go to **Cloud Run → your service → Edit & deploy new revision → Variables & Secrets**:
- Add the plain values under **Environment variables**.
- Under **Secrets**, click **Reference a secret**, pick your secret and version `latest`, choose **Exposed as environment variable**, and name it `DATABASE_PASSWORD`.

The Console offers to grant the accessor role for you if it's missing.

## Notes

- The value stored in the secret must be the **bare password** (e.g. `npg_…`), not the full connection string and not `DATABASE_PASSWORD=…`.
- If you update a secret later, Cloud Run only picks it up on a **new revision**. Redeploy, or use **Edit & deploy new revision** without changing anything.
- To check after deploying, open `https://<your-service-url>/api/health`. It should return `"database":"up"`.

If you tell me the names of the secrets you created, I can give you the exact deploy command.

---

**User**

I added gcloud cli and connect with accound tell me the steps now

---

**Cursor**

Let me check your gcloud setup (active project and existing secrets) so the steps use your real values.

You're logged in as `sachin.kprasad09@gmail.com`, but gcloud has no active project set yet. The project that fits this deploy is `personal-project-services`: Cloud Run, Artifact Registry and Secret Manager are already enabled there. Its only secret is `PROJECT_AUTHOR`, so there's no secret holding the database password yet, and step 4 creates one. I haven't changed anything in GCP; these are commands for you to run.

One thing to know first: gcloud is installed at `~/Downloads/google-cloud-sdk` and isn't on the shell `PATH`. If `gcloud` isn't found in your terminal, run `source ~/Downloads/google-cloud-sdk/path.bash.inc` first.

**1. Set the project and shared variables** (run in the repo root, same terminal for every step)

```bash
gcloud config set project personal-project-services
gcloud config set run/region asia-southeast1

PROJECT_ID=personal-project-services
PROJECT_NUMBER=714719509260
REGION=asia-southeast1
REPO=salary-management
IMAGE=$REGION-docker.pkg.dev/$PROJECT_ID/$REPO/app:$(git rev-parse --short HEAD)
```

**2. Create the Artifact Registry repo** (one time only, in the same region as Neon)

```bash
gcloud artifacts repositories create $REPO \
  --repository-format=docker --location=$REGION \
  --description="Salary management app"
```

**3. Let Docker push to the registry** (one time only)

```bash
gcloud auth configure-docker $REGION-docker.pkg.dev
```

**4. Store the Neon password in Secret Manager** (one time only)

This reads the password without echoing it, so it doesn't end up in your shell history. Paste only the bare password, not the whole connection string:

```bash
read -rs -p "Neon password: " NEON_PW; echo
printf '%s' "$NEON_PW" | gcloud secrets create neon-db-password --data-file=-
unset NEON_PW

gcloud secrets add-iam-policy-binding neon-db-password \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

The second command lets Cloud Run's default service account read the secret.

**5. Build and push the image** (every deploy; Docker Desktop must be running)

```bash
docker build --platform linux/amd64 -t $IMAGE .
docker push $IMAGE
```

`--platform linux/amd64` matters because Cloud Run only runs amd64 images.

**6. Deploy to Cloud Run** (every deploy)

```bash
gcloud run deploy salary-management \
  --image $IMAGE \
  --region $REGION \
  --port 8080 \
  --memory 512Mi --cpu 1 \
  --min-instances 0 --max-instances 2 \
  --allow-unauthenticated \
  --set-env-vars "DATABASE_HOST=ep-long-surf-ao0mmk96-pooler.c-2.ap-southeast-1.aws.neon.tech,DATABASE_PORT=5432,DATABASE_USER=neondb_owner,DATABASE_NAME=neondb,DATABASE_SSL=true" \
  --set-secrets "DATABASE_PASSWORD=neon-db-password:latest"
```

Cloud Run uses Neon's **pooler** host. Your local `.env` keeps the direct host, which migrations and the seed script need. `NODE_ENV`, `PORT` and `CLIENT_DIR` are already set in the image.

**7. Check it works**

```bash
URL=$(gcloud run services describe salary-management --region $REGION --format='value(status.url)')
curl $URL/api/health          # expect {"status":"ok","database":"up"}
echo "$URL"                   # open in the browser; the API docs are at $URL/api/docs
```

The Neon database is already migrated and seeded, so the app should show the 10,000 employees right away.

**If something fails:**
- **Permission denied on the secret:** step 4's access grant didn't apply.
- **Health shows the database down:** check the env vars, or that the secret holds only the password with no newline. Logs: `gcloud run services logs read salary-management --region $REGION --limit 50`.
- **"exec format error":** the image was built without `--platform linux/amd64`.

`--allow-unauthenticated` makes the URL public, and the app has no login (a deliberate scope choice), so anyone with the link can edit the data. Lowering `--max-instances` to 1 or deleting the service after the review keeps that exposure small.

For later deploys, re-run step 1's variables, then steps 5 and 6. If you'd like, I can run steps 1 to 3, 5 and 6 for you. Step 4 should stay with you because it involves typing the password.

