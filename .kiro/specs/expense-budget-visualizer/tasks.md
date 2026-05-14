# Implementation Plan: Expense & Budget Visualizer

## Overview

Implement the Expense & Budget Visualizer as three static files (`index.html`, `css/styles.css`, `js/app.js`) with no build step. The implementation follows a unidirectional data flow: user actions → validation → state mutation → storage → render. Chart.js is loaded via CDN. All tasks are confined to creating or editing these three files only.

## Tasks

- [x] 1. Create the HTML skeleton (`index.html`)
  - [x] 1.1 Create `index.html` with document structure, meta tags, and CDN script tags
    - Add `<!DOCTYPE html>`, `<html lang="en">`, `<head>` with charset, viewport meta, and title
    - Add `<link rel="stylesheet" href="css/styles.css">`
    - Add Chart.js CDN `<script>` tag before `app.js`
    - Add `<script src="js/app.js" defer></script>`
    - _Requirements: 6.3, 6.4_
  - [x] 1.2 Add all semantic section elements and IDs to `index.html`
    - Add `<header id="balance-section">` with `<span id="balance-amount">` inside
    - Add `<div id="warning-banner" hidden>` for storage alerts
    - Add `<section id="form-section">` containing the form with fields: `#item-name` (text, maxlength=100), `#item-amount` (number), `#item-category` (select with Food/Transport/Fun options and a placeholder option), and a submit button
    - Add inline `<span class="error-msg">` elements adjacent to each form field
    - Add `<section id="chart-section">` with `<canvas id="spending-chart">` and a `<p id="chart-empty-state">` fallback
    - Add `<section id="list-section">` with `<ul id="transaction-list">`
    - _Requirements: 1.1, 1.2, 2.1, 3.2, 4.8, 8.1_

- [x] 2. Create the CSS stylesheet (`css/styles.css`)
  - [ ] 2.1 Implement base styles, typography, and color variables
    - Set `font-size: 16px` on `body`, define CSS custom properties for category colors (`#FF6384`, `#36A2EB`, `#FFCE56`) and neutral palette
    - Apply `box-sizing: border-box` globally
    - Set `max-width: 1440px` on the main container with `margin: 0 auto`
    - _Requirements: 8.2, 8.3_
  - [ ] 2.2 Style the Balance Display as a sticky header
    - Apply `position: sticky; top: 0` to `#balance-section`
    - Ensure sufficient contrast (≥ 4.5:1) between balance text and background
    - Style the balance amount with a larger font size than body text
    - _Requirements: 3.2, 8.1, 8.2_
  - [ ] 2.3 Style the form section, input fields, and error states
    - Style `#form-section` with visible separation (border or background + ≥ 16px gap from adjacent sections)
    - Add `.field--error` class: red border/background highlight on invalid fields
    - Style `.error-msg` as visible inline text adjacent to each field (hidden by default, shown when `.field--error` is present)
    - _Requirements: 1.4, 8.1_
  - [ ] 2.4 Style the chart section and transaction list
    - Style `#chart-section` and `#list-section` with visible separation (≥ 16px whitespace or borders)
    - Make `#list-section` scrollable (`overflow-y: auto` with a defined `max-height`)
    - Style each transaction list item to display name, amount, and category inline with a delete button
    - Style `#warning-banner` as a non-blocking banner (fixed or absolute, auto-hidden via `hidden` attribute)
    - _Requirements: 2.2, 8.1_
  - [ ] 2.5 Implement responsive layout with breakpoint at 768px
    - Use a two-column grid or flexbox layout for viewports ≥ 768px (e.g., form + chart side by side)
    - Add `@media (max-width: 767px)` rule to stack all sections vertically
    - Ensure no horizontal overflow at 360px viewport width
    - _Requirements: 8.3, 8.4_

- [ ] 3. Checkpoint — Review HTML and CSS structure
  - Open `index.html` via `file://` in a browser and confirm all sections render, sticky header is visible, form fields are present, and the layout stacks vertically below 768px. Ask the user if any layout questions arise before proceeding.

- [ ] 4. Implement JavaScript — State, Storage, and Validator (`js/app.js`)
  - [x] 4.1 Create `js/app.js` with state constants and browser compatibility check
    - Declare `let transactions = []`, `let chartInstance = null`, `const MAX_TRANSACTIONS = 500`, `const STORAGE_KEY = 'ebv_transactions'`
    - Implement `checkBrowserSupport()`: test for `localStorage`, `JSON`, `crypto.randomUUID`, `Intl.NumberFormat`, and `Array.prototype.find`; on failure replace `document.body.innerHTML` with a full-page unsupported notice and `return false`
    - Declare `const CATEGORY_COLORS = { Food: '#FF6384', Transport: '#36A2EB', Fun: '#FFCE56' }`
    - _Requirements: 7.1, 7.2, 7.3_
  - [x] 4.2 Implement the Validator — `validateForm(name, amountStr, category)`
    - Return `{ valid: boolean, errors: { name?, amount?, category? } }`
    - Reject empty name or name with trimmed length > 100
    - Reject amount that is not a finite number, is < 0.01, is > 999,999,999.99, or has more than 2 decimal places
    - Reject category not in `['Food', 'Transport', 'Fun']`
    - _Requirements: 1.1, 1.4_

  - [-] 4.5 Implement the Storage Layer — `loadFromStorage()` and `saveToStorage(transactions)`
    - `loadFromStorage()`: wrap `localStorage.getItem` + `JSON.parse` in `try/catch`; return parsed array or `null` on any error
    - `saveToStorage(transactions)`: wrap `localStorage.setItem` + `JSON.stringify` in `try/catch`; return `true` on success, `false` on failure
    - _Requirements: 5.1, 5.2, 5.3, 5.4_


- [ ] 5. Implement JavaScript — Render Layer (`js/app.js`)
  - [~] 5.1 Implement `renderBalance(transactions)`
    - Compute sum of all `transaction.amount` values (0 for empty array)
    - Format with `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })`
    - Set `document.getElementById('balance-amount').textContent` to the formatted string
    - _Requirements: 3.1, 3.3, 3.4, 3.5_
  - [~] 5.3 Implement `renderList(transactions)`
    - If `transactions` is empty, set `#transaction-list` innerHTML to an empty-state message (e.g., "No transactions yet")
    - Otherwise, build an `<li>` for each transaction showing name, formatted amount, category label, and a delete button with `data-delete-id` attribute set to `transaction.id`
    - Replace `#transaction-list` innerHTML with the built markup
    - _Requirements: 2.1, 2.3, 2.4_
 
  - [~] 5.5 Implement `renderChart(transactions)`
    - Compute per-category totals; exclude categories with total ≤ 0
    - If all totals are zero or array is empty, destroy any existing `chartInstance`, show `#chart-empty-state` text, and return
    - Compute integer percentage labels: `Math.round(categoryTotal / grandTotal * 100)`
    - If `chartInstance` exists, update `chartInstance.data` and call `chartInstance.update()`; otherwise create a new `Chart(canvas, config)` and assign to `chartInstance`
    - Wrap Chart constructor in `try/catch`; on error show "Chart unavailable" in `#chart-section`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_
 
  - [~] 5.7 Implement `showWarning(message, durationMs)`
    - Set `#warning-banner` text content to `message` and remove the `hidden` attribute
    - After `durationMs` milliseconds (default 5000), re-add the `hidden` attribute
    - _Requirements: 5.1, 5.2, 5.4_

- [ ] 6. Implement JavaScript — Event Handlers and Bootstrap (`js/app.js`)
  - [~] 6.1 Implement `handleFormSubmit(event)`
    - Call `event.preventDefault()`
    - Read `#item-name`, `#item-amount`, `#item-category` values
    - Call `validateForm`; if invalid, apply `.field--error` class and show `.error-msg` text for each invalid field, then return
    - If valid, clear all `.field--error` classes and `.error-msg` text
    - Check `transactions.length >= MAX_TRANSACTIONS`; if so, show inline message near form and return
    - Create a new `Transaction` object: `{ id: crypto.randomUUID(), name, amount: parseFloat(amountStr), category, createdAt: new Date().toISOString() }`
    - Push to `transactions` array
    - Call `saveToStorage(transactions)`; if it returns `false`, call `showWarning('Data may not persist — storage write failed.', 5000)`
    - Call `renderBalance`, `renderList`, `renderChart` with updated `transactions`
    - Reset form: clear name and amount fields, reset category to placeholder
    - _Requirements: 1.3, 1.4, 1.5, 2.4, 3.3, 4.2, 5.1_

  - [~] 6.4 Implement `handleDeleteClick(event)` using event delegation
    - Attach a single `click` listener to `#transaction-list`
    - Use `event.target.closest('[data-delete-id]')` to find the delete target
    - If found, filter `transactions` to remove the entry with matching `id`
    - Call `saveToStorage(transactions)`; if it returns `false`, call `showWarning`
    - Call `renderBalance`, `renderList`, `renderChart` with updated `transactions`
    - _Requirements: 2.5, 3.4, 4.3, 5.2_

  - [~] 6.6 Implement `handleDOMContentLoaded()` and wire all event listeners
    - Call `checkBrowserSupport()`; if it returns `false`, halt (do not attach listeners)
    - Call `loadFromStorage()`; if result is `null`, call `showWarning` and initialize `transactions = []`; otherwise set `transactions` to the loaded array
    - Call `renderBalance(transactions)`, `renderList(transactions)`, `renderChart(transactions)`
    - Attach `submit` listener on the form element pointing to `handleFormSubmit`
    - Attach `click` listener on `#transaction-list` pointing to `handleDeleteClick`
    - Register `handleDOMContentLoaded` on `document.addEventListener('DOMContentLoaded', ...)`
    - _Requirements: 2.3, 5.3, 5.4, 7.1_

- [ ] 7. Final Checkpoint — Full integration verification
  - Ensure all three files are saved and consistent. Open `index.html` via `file://` in Chrome and Firefox. Verify: add a transaction → list, balance, and chart all update; delete a transaction → all three update; reload page → data is restored from localStorage; submit empty form → inline errors appear; viewport at 360px → sections stack vertically. Ask the user if any questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- All code must be confined to `index.html`, `css/styles.css`, and `js/app.js` — no additional files
- Chart.js is loaded via CDN `<script>` tag; do not copy it locally
- Use only Baseline 2023 Web APIs (no polyfills needed)
- `crypto.randomUUID()` is used for transaction IDs (Baseline 2023)
- `Intl.NumberFormat` is used for all currency formatting (Baseline 2023)
- Property tests (tasks marked `*`) reference the Correctness Properties in `design.md` and are intended for manual boundary testing or future automated testing — no test files are created
- Checkpoints ensure incremental validation at natural integration points

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4", "4.1"] },
    { "id": 3, "tasks": ["2.5", "4.2", "4.5"] },
    { "id": 4, "tasks": ["4.3", "4.4", "4.6", "5.1", "5.3", "5.5"] },
    { "id": 5, "tasks": ["5.2", "5.4", "5.6", "5.7", "6.1"] },
    { "id": 6, "tasks": ["6.2", "6.3", "6.4"] },
    { "id": 7, "tasks": ["6.5", "6.6"] }
  ]
}
```
