# Vanguard — Client & Project Operations Admin Dashboard

A production-grade SaaS Admin Dashboard for managing enterprise clients, projects, sprint deliverables, team capacity, and financial analytics. Inspired by modern software products like **Linear**, **Vercel**, and **Stripe**, Vanguard combines a clean, high-craft interface with full CRUD functionality, interactive data visualizations, persistent state management, and strict accessibility and performance optimization.

---

## Key Features

### 1. Application Layout & Navigation
- **Collapsible Sidebar**: Features brand identity, item badge counters, active navigation indicators (`aria-current="page"`), and smooth desktop collapse/expand persistence.
- **Responsive Mobile Drawer**: Touch-friendly slide-over navigation drawer with backdrop dismissal and `Escape` key support.
- **Top Navigation Bar**: Includes sidebar toggles, dynamic page title and subtitle, global workspace search (`⌘K` / `Ctrl+K`) with instant quick-jump results, a quick **+ New Project** trigger, theme toggle, interactive notifications popover, and user profile menu.
- **7 Complete Workspace Modules**:
  1. **Overview** — Executive KPI cards, Recharts analytics, and unified Clients & Projects management tables.
  2. **Clients** — Enterprise client directory with full CRUD operations.
  3. **Projects** — Portfolio tracking with budget, progress bars, deadlines, and full CRUD modals.
  4. **Tasks** — Sprint deliverables tracker with priority filters, completion toggles, and task creation.
  5. **Team Members** — Specialist capacity directory, utilization metrics, availability switcher, and member invitation.
  6. **Reports** — One-click CSV and JSON audit exports for Clients, Projects, and Revenue datasets.
  7. **Settings** — Organization profile configuration, Light/Dark theme selection, alert governance rules, and one-click demo data reset.

### 2. Executive KPI Statistic Cards
Four interactive statistic cards displaying:
- **Total Clients**
- **Active Projects**
- **Completed Projects**
- **Total Revenue**

Each card includes a semantic icon badge, tabular numerical formatting (`tabular-nums`), percentage growth pill with directional trend icon (`TrendingUp` / `TrendingDown`), and comparison against the previous month.

### 3. Interactive Charts (Recharts)
- **Project Analytics Chart**:
  - Monthly comparison of **Completed Projects** vs. **Ongoing Projects**.
  - Interactive toggle between **Area Chart** and **Line Chart**.
  - Period filtering (`Full Year`, `H1`, `H2`, `Q1`, `Q2`, `Q3`, `Q4`).
  - Accessible **Data Table** view toggle for screen-reader and keyboard users.
- **Revenue Analytics Chart**:
  - Monthly **Actual Revenue** vs. **Target Forecast** bar chart.
  - Month, quarter, and half-year filtering.
  - Currency-formatted interactive tooltips and accessible **Data Table** view toggle.

### 4. Clients Management
- Live search across **Client Name**, **Email**, **Company**, and **Industry**.
- Status filtering (`All`, `Active`, `Onboarding`, `Inactive`) with live record counts.
- Multi-column sorting (`Client Name`, `Email`, `Company`, `Active Projects`, `Status`, `Join Date`).
- Full pagination with customizable page size (`5`, `10`, `20`, `50` rows per page).
- **Add Client**, **Edit Client**, and **Delete Client** confirmation modals with client-side validation.
- Skeleton loading state (`Refresh`) and empty state recovery action.

### 5. Projects Management
- Live search across **Project Name**, **Client**, **Project Code**, and **Category**.
- Status filtering (`All`, `In Progress`, `Completed`, `At Risk`, `Planned`).
- Multi-column sorting (`Project Name`, `Client`, `Start Date`, `Deadline`, `Budget`, `Progress`, `Status`).
- Accessible progress bars (`role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`).
- **Add Project**, **Edit Project**, and **Delete Project** confirmation modals with date and budget validation.

### 6. Persistent Light & Dark Theme System
- **Light Mode**: Alabaster slate (`#F8FAFC`) canvas, pure white (`#FFFFFF`) elevated cards, and high-contrast slate typography.
- **Dark Mode**: Deep obsidian navy (`#0B0F19`) canvas, midnight slate (`#111827`) surfaces, and adaptive chart gridlines and tooltips.
- Theme selection and CRUD modifications automatically persist in `localStorage` across browser reloads, with a synchronous `<head>` initialization script to prevent Flash of Unstyled Content (FOUC).

---

## Project Architecture

```text
src/
├── components/
│   ├── charts/
│   │   ├── ProjectAnalyticsChart.tsx   # Recharts Area/Line chart with period filter
│   │   └── RevenueAnalyticsChart.tsx   # Recharts Bar chart with month filter
│   ├── layout/
│   │   ├── Header.tsx                  # Top navigation bar, global search, notifications, profile
│   │   └── Sidebar.tsx                 # Collapsible desktop sidebar & mobile drawer
│   ├── sections/
│   │   ├── ClientsSection.tsx          # Clients CRUD table, search, filters, modals
│   │   ├── ProjectsSection.tsx         # Projects CRUD table, progress bars, modals
│   │   ├── ReportsSection.tsx          # CSV & JSON compliance export center
│   │   ├── SettingsSection.tsx         # Workspace profile, theme & data reset controls
│   │   ├── TasksSection.tsx            # Sprint deliverables management
│   │   └── TeamSection.tsx             # Team directory & capacity utilization
│   └── ui/
│       ├── ChartCard.tsx               # Accessible chart wrapper with Data Table toggle
│       ├── DataTable.tsx               # Generic sortable & responsive table component
│       ├── DropdownMenu.tsx            # Accessible popover/dropdown with Escape & outside-click
│       ├── EmptyState.tsx              # Zero-results state with recovery action
│       ├── FilterDropdown.tsx          # Labeled native select filter control
│       ├── FormInput.tsx               # Accessible input/select/textarea with error alerts
│       ├── LoadingState.tsx            # Skeleton loader with aria-live="polite"
│       ├── Modal.tsx                   # Focus-trapped ARIA dialog with Escape support
│       ├── Pagination.tsx              # Page navigation & page-size selector
│       ├── SearchInput.tsx             # Live search input with clear button & shortcut hint
│       ├── StatCard.tsx                # Executive KPI metric card
│       └── StatusBadge.tsx             # Icon + label status badge (never color-only)
├── data/
│   └── initialData.ts                  # Realistic enterprise dataset for clients, projects, & charts
├── types/
│   └── dashboard.ts                    # TypeScript interfaces and domain types
├── App.tsx                             # Root application state, routing, & persistence
├── index.css                           # Tailwind CSS configuration & focus-visible styles
└── main.tsx                            # React DOM entry point
```

---

## Accessibility (WCAG 2.2 AA)

- **Semantic HTML5 Landmarks**: `<aside>`, `<header>`, `<nav>`, `<main id="main-content">`, `<section>`, `<article>`, and `<footer>`, paired with a keyboard-accessible **Skip to main content** link.
- **Strict Heading Hierarchy**: Sequential `<h1>` → `<h2>` → `<h3>` structure across every view without skipped levels.
- **No Color-Only Communication**: Every `StatusBadge` and KPI growth indicator pairs distinct SVG iconography with text labels.
- **Accessible Modals**: Focus is trapped inside open modals, `Escape` closes the active dialog, and focus returns to the triggering control upon dismissal.
- **Accessible Charts**: Both Recharts visualizations include screen-reader summaries and an interactive **Data Table** toggle that exposes the underlying dataset in a semantic `<table>`.
- **WCAG 2.5.3 Label-in-Name Compliance**: All interactive buttons with `aria-label` attributes preserve their visible text label prefix.

---

## Performance Optimizations

- **Zero External Font or Image Requests**: Uses a zero-latency system UI font stack and inline SVG icons (`lucide-react`) to eliminate render-blocking network requests.
- **Zero Cumulative Layout Shift (CLS)**: Explicit container heights (`h-[300px]`) on chart containers and fixed header/sidebar dimensions prevent layout shifts during rendering.
- **Code Splitting & Memoization**: Secondary workspace sections (`Tasks`, `Team`, `Reports`, `Settings`) are lazy-loaded via `React.lazy` and `Suspense`, while table sorting, filtering, and pagination computations are memoized with `useMemo` and `React.memo`.

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**

### Installation

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```
