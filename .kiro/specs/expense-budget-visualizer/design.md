# Design Document — Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a fully client-side single-page application (SPA) delivered as three static files: one HTML file at the project root, one CSS file in `css/`, and one JavaScript file in `js/`. There is no build step, no server, and no external runtime dependency beyond Chart.js loaded from a CDN. All data is persisted in the browser's `localStorage`.

The application lets users record expense transactions (name, amount, category), view a running total balance, browse a scrollable transaction history, and understand their spending distribution through a live-updating pie chart.

### Goals

- Zero-dependency runtime (except Chart.js via CDN)
- Works offline via `file://` URL
- Survives page reload without data loss (up to 500 transactions)
- Responsive from 360 px to 1440 px
- WCAG AA color contrast (≥ 4.5:1)
- Baseline 2023 Web APIs only — no polyfills needed

### Non-Goals

- Server-side storage or sync
- User authentication
- Multi-currency support
- Transaction editing (mentioned as optional in requirements)
- Export / import functionality

---

## Architecture

The application follows a simple **unidirectional data flow** pattern implemented in plain JavaScript:

```
User Action
    │
    ▼
Event Handler (js/app.js)
    │
    ├─► Validator          (pure functions — validate inputs)
    │
    ├─► State Mutation     (in-memory array of transactions)
    │
    ├─► Storage Layer      (localStorage read/write with error handling)
    │
    └─► Render Layer       (DOM updates + Chart.js re-render)
```

There is a single source of truth: an in-memory `transactions` array that is always kept in sync with `localStorage`. Every user action that mutates state (add, delete) triggers a full re-render of all dependent UI components (Balance Display, Transaction List, Chart) within the same synchronous call stack, guaranteeing the "within 1 second" update requirement.

### File Structure

```
project-root/
├── index.html          ← single HTML entry point
├── css/
│   └── styles.css      ← all styling, including responsive breakpoints
└── js/
    └── app.js          ← all application logic
```

Chart.js is loaded via a `<script>` CDN tag in `index.html` before `app.js`.

---

## Components and Interfaces

### 1. HTML Skeleton (`index.html`)

Sections (in DOM order):

| Section | Element | Role |
|---|---|---|
| Balance Display | `<header id="balance-section">` | Sticky total at top |
| Transaction Form | `<section id="form-section">` | Input form |
| Chart | `<section id="chart-section">` | Pie chart canvas |
| Transaction List | `<section id="list-section">` | Scrollable history |
| Warning Banner | `<div id="warning-banner">` | Non-blocking storage alerts |

The `<canvas id="spending-chart">` element lives inside `#chart-section` and is the Chart.js mount point.

### 2. JavaScript Module Structure (`js/app.js`)

The single JS file is organized into clearly separated logical sections using block comments:

#### 2a. State

```js
// Single source of truth
let transactions = [];          // Transaction[]
let chartInstance = null;       // Chart.js instance (singleton)
const MAX_TRANSACTIONS = 500;
const STORAGE_KEY = 'ebv_transactions';
```

#### 2b. Validator

Pure functions with no side effects:

```js
/**
 * Validates a raw form submission.
 * @param {string} name
 * @param {string} amountStr
 * @param {string} category
 * @returns {{ valid: boolean, errors: { name?: string, amount?: string, category?: string } }}
 */
function validateForm(name, amountStr, category) { ... }
```

Validation rules:
- `name`: non-empty, trimmed length ≤ 100
- `amount`: parseable as a finite number, in range [0.01, 999_999_999.99], at most 2 decimal places
- `category`: one of `['Food', 'Transport', 'Fun']`

#### 2c. Storage Layer

```js
function loadFromStorage()  → Transaction[] | null
function saveToStorage(transactions: Transaction[]) → boolean   // returns false on failure
```

Both functions wrap `localStorage` calls in `try/catch`. `saveToStorage` returns `false` on any error and triggers the warning banner.

#### 2d. Render Layer

Four render functions, each idempotent (safe to call multiple times):

```js
function renderBalance(transactions)       // updates #balance-amount text
function renderList(transactions)          // rebuilds #transaction-list innerHTML
function renderChart(transactions)         // updates or creates Chart.js instance
function showWarning(message, durationMs)  // shows #warning-banner, auto-dismisses
```

`renderChart` checks if `chartInstance` already exists:
- If yes → calls `chartInstance.data.datasets[0].data = [...]` then `chartInstance.update()`
- If no → creates a new `Chart(canvas, config)` and assigns to `chartInstance`

This avoids memory leaks from repeatedly creating new Chart instances.

#### 2e. Event Handlers

```js
function handleFormSubmit(event)   // validates → mutates state → saves → renders
function handleDeleteClick(event)  // event delegation on #transaction-list
function handleDOMContentLoaded()  // bootstraps app: load → render → attach listeners
```

Event delegation is used for delete buttons: a single `click` listener on `#transaction-list` checks `event.target.closest('[data-delete-id]')`.

#### 2f. Browser Compatibility Check

```js
function checkBrowserSupport()
```

Runs on load. Checks for `localStorage`, `JSON`, `Array.prototype.find`, `CSS.supports`, and `fetch` (as a proxy for Baseline 2023 support). If any are missing, renders a full-page unsupported notice and halts execution.

---

## Data Models

### Transaction Object

```js
/**
 * @typedef {Object} Transaction
 * @property {string} id          - UUID v4 (crypto.randomUUID())
 * @property {string} name        - Item name, 1–100 chars
 * @property {number} amount      - Positive number, max 2 decimal places
 * @property {string} category    - 'Food' | 'Transport' | 'Fun'
 * @property {string} createdAt   - ISO 8601 timestamp (new Date().toISOString())
 */
```

### Storage Schema

The `localStorage` key `ebv_transactions` stores a JSON-serialized array of `Transaction` objects:

```json
[
  {
    "id": "a1b2c3d4-...",
    "name": "Lunch",
    "amount": 12.50,
    "category": "Food",
    "createdAt": "2025-01-15T12:30:00.000Z"
  }
]
```

Parsing is wrapped in `try/catch`; a `JSON.parse` failure is treated the same as a missing key — the app initializes with an empty array and shows the warning banner.

### Category Color Map

```js
const CATEGORY_COLORS = {
  Food:      '#FF6384',
  Transport: '#36A2EB',
  Fun:       '#FFCE56',
};
```

Colors are chosen to be visually distinct and meet contrast requirements against white chart backgrounds.

### Formatted Currency

All monetary values are formatted using `Intl.NumberFormat`:

```js
const fmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
// fmt.format(1234.5) → "$1,234.50"
```

`Intl.NumberFormat` is part of Baseline 2023 and requires no polyfill.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction add persists to list and storage

*For any* non-empty item name (≤ 100 chars), valid amount (0.01–999,999,999.99, ≤ 2 decimal places), and valid category, adding that transaction must result in: (a) the in-memory transactions array containing an entry with the same name, amount, and category, and (b) `localStorage` containing a serialized array that includes that same entry.

**Validates: Requirements 1.3, 2.4, 5.1**

---

### Property 2: Invalid inputs are always rejected by the validator

*For any* form submission where at least one field is invalid — including empty name, name longer than 100 characters, amount equal to 0, amount below 0.01, amount above 999,999,999.99, amount with more than 2 decimal places, or an unrecognized category — `validateForm()` must return `valid: false` with a non-empty `errors` object, and the transactions array must remain unchanged.

**Validates: Requirements 1.1, 1.4**

---

### Property 3: Form resets after every successful submission

*For any* valid transaction submission, after the add handler completes, the name input value must be an empty string, the amount input value must be an empty string, and the category dropdown must be reset to its default placeholder state.

**Validates: Requirements 1.5**

---

### Property 4: Transaction list renders all required fields for every entry

*For any* array of transactions, calling `renderList()` must produce DOM output where each transaction entry contains: the item name as text, the amount formatted as a currency string with a symbol and exactly 2 decimal places, and the category label — for every transaction in the array.

**Validates: Requirements 2.1, 2.3**

---

### Property 5: Delete removes exactly the targeted transaction and updates storage

*For any* transactions array containing a transaction with a given `id`, invoking the delete handler for that `id` must produce a transactions array that: (a) contains no entry with that `id`, (b) contains all other entries unchanged, and (c) is reflected in `localStorage` with the same result.

**Validates: Requirements 2.5, 3.4, 5.2**

---

### Property 6: Balance display always equals the formatted sum of all transaction amounts

*For any* collection of transactions (including the empty collection), the text content of the Balance_Display element must equal `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(sum)` where `sum` is the arithmetic sum of all transaction amounts (0 for an empty collection).

**Validates: Requirements 3.1, 3.3, 3.4, 3.5**

---

### Property 7: Chart data reflects category proportions and excludes zero-total categories, with correct labels

*For any* non-empty transactions array, the Chart.js dataset must satisfy: (a) each included category's data value equals the sum of that category's transaction amounts, (b) any category whose total is zero or less is absent from the dataset, and (c) each included category's label string contains the category name and its integer percentage of the grand total (e.g., "Food 45%").

**Validates: Requirements 4.1, 4.5, 4.7**

---

### Property 8: Storage round-trip preserves all transaction fields

*For any* valid transactions array, serializing it to `localStorage` via `saveToStorage()` and then deserializing it via `loadFromStorage()` must produce an array where each transaction has identical `id`, `name`, `amount`, `category`, and `createdAt` values to the original.

**Validates: Requirements 5.3, 2.3**

---

### Property 9: Amount validation accepts exactly the valid numeric range

*For any* string input to the amount field, `validateForm()` must accept it if and only if it parses as a finite number in the closed interval [0.01, 999,999,999.99] with at most 2 decimal places; every string outside this definition must be rejected with an error on the amount field.

**Validates: Requirements 1.1, 1.4**

---

## Error Handling

### Storage Failures

| Scenario | Behavior |
|---|---|
| `localStorage` unavailable on load | Initialize with empty array; show 5-second warning banner |
| `JSON.parse` error on load | Initialize with empty array; show 5-second warning banner |
| `localStorage.setItem` throws on write | Keep in-memory state; show 5-second warning banner |
| Transaction limit (500) reached | Prevent new additions; show inline message near form |

### Form Validation Errors

- Each invalid field gets a CSS class `field--error` (red border)
- An adjacent `<span class="error-msg">` element shows the specific error text
- All error states are cleared on the next successful submission or when the field value changes

### Chart Errors

- If `chartInstance` creation throws (e.g., canvas not found), the chart section shows a static fallback message: "Chart unavailable"
- This is caught in a `try/catch` around the Chart.js constructor call

### Browser Compatibility

- `checkBrowserSupport()` runs synchronously before any other initialization
- On failure: sets `document.body.innerHTML` to a full-page notice listing supported browsers
- Execution halts (no further event listeners attached)

---

## Testing Strategy

> **Note:** Per project constraints, no test files are created and no terminal commands are run. The testing strategy below describes the verification approach for manual and code-review-based validation.

### Unit-Level Verification (Manual / Code Review)

Focus on pure functions that have no DOM or storage side effects:

| Function | What to verify |
|---|---|
| `validateForm(name, amount, category)` | All boundary values: empty strings, 100-char name, 101-char name, amount = 0.00, 0.01, 999999999.99, 1000000000, 3-decimal amounts, each valid/invalid category |
| `formatCurrency(amount)` | Zero, negative, large numbers, 2-decimal rounding |
| `computeCategoryTotals(transactions)` | Empty array, single category, all three categories, zero-amount entries |
| `serializeTransaction(t)` / `deserializeTransaction(json)` | Round-trip identity for all field types |

### Integration-Level Verification (Browser Manual Testing)

Checklist to run in Chrome, Firefox, Edge, and Safari:

1. **Add transaction** → list updates, balance updates, chart updates (all within 1 second)
2. **Delete transaction** → list shrinks, balance recalculates, chart re-slices
3. **Reload page** → all transactions restored from storage, balance and chart correct
4. **Submit empty form** → all three fields show inline errors, no transaction added
5. **Submit 101-char name** → name field shows error
6. **Submit amount = 0** → amount field shows error
7. **Submit amount = 1000000000** → amount field shows error
8. **Submit amount = 1.999** → amount field shows error
9. **All categories zero** → chart shows empty-state message
10. **Viewport 360 px** → sections stack vertically, no horizontal overflow
11. **Viewport 1440 px** → layout uses max-width, centered
12. **localStorage disabled** → warning banner appears, app still usable in-memory

### Property-Based Verification (Conceptual)

The Correctness Properties section above defines 9 universally quantified properties. If a property-based testing library (e.g., fast-check for JavaScript) were used in a test environment, each property would be implemented as a single test running ≥ 100 iterations with randomly generated inputs.

Since this project has no test files, these properties serve as:
- Formal specifications for code review
- Acceptance criteria for manual boundary testing
- Reference for future test implementation if the project adds a test suite

**Tag format (for future use):** `Feature: expense-budget-visualizer, Property N: <property_text>`

### Responsive Layout Verification

- Test at 360 px, 480 px, 768 px, 1024 px, 1280 px, 1440 px using browser DevTools
- Confirm vertical stacking below 768 px
- Confirm no horizontal scrollbar at any tested width
- Confirm Balance_Display remains sticky during list scroll
