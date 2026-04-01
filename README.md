# Finance Dashboard UI

An internship-ready frontend finance dashboard built with React, TypeScript, and Vite. It uses mock data only and focuses on clean UI, responsive layouts, role-based behavior, and meaningful frontend state management.

## Features

- Summary cards for total balance, income, expenses, and savings rate
- Time-based balance trend chart
- Categorical spending breakdown chart
- Transactions table with search, filter, and sorting
- Frontend role simulation with viewer/admin behavior
- Admin add/edit/delete transaction controls
- Insights panel for quick financial observations
- Dark mode and local storage persistence
- Graceful empty-state handling

## Tech Stack

- React 19
- TypeScript
- Vite
- Pure CSS for layout, charts, and responsive styling

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

## Approach

The app is intentionally frontend-only. Transactions, filters, selected role, and theme state are all managed in the client. The UI is designed to show a polished submission without depending on a backend.

### Dashboard Overview

- Summary cards are calculated from the currently visible transaction set.
- The balance trend chart shows monthly balance movement.
- The donut chart shows expense distribution by category.

### Transactions

- Search works across merchant, category, description, amount, date, and type.
- Sorting supports newest, oldest, high-to-low, and low-to-high.
- Admin mode enables add/edit/delete controls while viewer mode stays read-only.

### Persistence

- Selected role, theme preference, and transaction edits persist in local storage.

## Notes

- This project uses mock data only.
- The UI is responsive and includes empty-state handling for filtered results.
- If you want, you can replace the mock data with a real API later without changing the UI structure.