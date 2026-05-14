# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application that allows users to track personal expenses, categorize spending, and visualize their budget distribution through an interactive pie chart. The app runs entirely in the browser with no backend server, using Local Storage to persist data across sessions. It is built with plain HTML, CSS, and Vanilla JavaScript, and can be used as a standalone web page or browser extension.

## Glossary

- **App**: The Expense & Budget Visualizer web application
- **Transaction**: A single expense entry consisting of an item name, amount, and category
- **Category**: A classification label for a transaction; one of: Food, Transport, or Fun
- **Transaction_List**: The scrollable UI component that displays all saved transactions
- **Balance_Display**: The UI component at the top of the page showing the total sum of all transaction amounts
- **Chart**: The pie chart component that visualizes spending distribution by category
- **Form**: The input form used to create a new transaction
- **Storage**: The browser's Local Storage API used to persist transaction data
- **Validator**: The client-side logic that checks form inputs before submission

---

## Requirements

### Requirement 1: Transaction Input Form

**User Story:** As a user, I want to fill in a form with an item name, amount, and category so that I can record a new expense transaction.

#### Acceptance Criteria

1. THE Form SHALL display an input field for item name (maximum 100 characters), an input field for amount (accepting numeric values between 0.01 and 999,999,999.99 with up to 2 decimal places), and a dropdown selector for category with exactly three options: Food, Transport, and Fun.
2. THE Form SHALL display a submit button that triggers transaction creation.
3. WHEN the submit button is clicked and the item name is non-empty (up to 100 characters), the amount is a number between 0.01 and 999,999,999.99 with up to 2 decimal places, and a category is selected, THE App SHALL add the transaction to the Transaction_List, increment the transaction counter, and persist the updated list to Storage.
4. IF the submit button is clicked and any field is empty, the item name exceeds 100 characters, or the amount is outside the range 0.01–999,999,999.99 or has more than 2 decimal places, THEN THE Validator SHALL prevent submission, highlight each invalid field with a visible border or background change, and display an adjacent inline error message for each invalid field.
5. WHEN a transaction is successfully submitted, THE Form SHALL reset the item name field to empty, the amount field to empty, and the category dropdown to its default unselected or first placeholder state.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see a scrollable list of all my recorded transactions so that I can review my spending history.

#### Acceptance Criteria

1. THE Transaction_List SHALL display all stored transactions, each showing the item name, the amount formatted with a currency symbol and two decimal places, and the category label.
2. THE Transaction_List SHALL be scrollable when the number of transactions exceeds the visible area of its container.
3. WHEN the App loads, THE Transaction_List SHALL populate from Storage and display all previously saved transactions; IF Storage contains no transactions, THE Transaction_List SHALL display an empty-state message (e.g., "No transactions yet").
4. WHEN a new transaction is added, THE Transaction_List SHALL update to include the new entry within 1 second without requiring a page reload.
5. WHEN the user clicks the delete button on a transaction entry, THE App SHALL silently remove that transaction from the Transaction_List and from Storage without requiring confirmation.
6. IF Storage fails to load on App startup, THE Transaction_List SHALL display the empty-state message and show a non-blocking warning banner to the user.

---

### Requirement 3: Total Balance Display

**User Story:** As a user, I want to see my total spending balance at the top of the page so that I always know how much I have spent in total.

#### Acceptance Criteria

1. THE Balance_Display SHALL show the net sum of all transaction amounts (positive amounts added, negative amounts subtracted), formatted with a currency symbol, two decimal places, and a thousands separator (e.g., "$1,234.56").
2. THE Balance_Display SHALL be positioned at the top of the page using fixed or sticky positioning so that it remains visible while the user scrolls.
3. WHEN a transaction is added, THE Balance_Display SHALL update to reflect the new total within 1 second.
4. WHEN a transaction is deleted, THE Balance_Display SHALL update to reflect the reduced total within 1 second.
5. WHEN there are no transactions, THE Balance_Display SHALL show a total of zero formatted as the currency value (e.g., "$0.00").

---

### Requirement 4: Spending Distribution Chart

**User Story:** As a user, I want to see a pie chart of my spending by category so that I can understand where my money is going.

#### Acceptance Criteria

1. THE Chart SHALL render as a pie chart where each slice represents a category (Food, Transport, Fun), sized proportionally to that category's share of the total spending (category total ÷ grand total × 100%).
2. WHEN a transaction is added, THE Chart SHALL update automatically to reflect the new spending distribution.
3. WHEN a transaction is deleted, THE Chart SHALL update automatically to reflect the revised spending distribution.
4. WHEN the App loads, THE Chart SHALL render based on the transactions currently stored in Storage.
5. WHERE a category has a total spending amount of zero or less, THE Chart SHALL exclude that category's slice from the pie chart display.
6. THE Chart SHALL assign a unique color to each category such that no two categories share the same color, ensuring visual distinction between slices.
7. Each slice SHALL display a label showing the category name and its percentage of total spending (e.g., "Food 45%").
8. WHEN all categories have a total spending of zero, THE Chart SHALL display an empty-state message (e.g., "No spending data") instead of rendering an empty chart.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved between browser sessions so that I do not lose my data when I close or refresh the page.

#### Acceptance Criteria

1. WHEN a transaction is created and the total number of stored transactions is below 500, THE App SHALL write the updated transaction list to Storage immediately. IF the Storage write fails, THEN THE App SHALL retain the transaction in memory and display a 5-second auto-dismissing warning banner that data may not persist.
2. WHEN a transaction is deleted, THE App SHALL write the updated transaction list to Storage immediately. IF the Storage write fails, THEN THE App SHALL retain the deletion in memory and display a 5-second auto-dismissing warning banner that data may not persist.
3. WHEN the App loads, THE App SHALL read all transactions from Storage, then restore the Transaction_List by rendering all retrieved transactions, then recalculate and update the Balance_Display, then re-render the Chart based on the retrieved data.
4. IF Storage is unavailable, returns a parse error, or fails for any other reason during a read operation, THEN THE App SHALL initialize with an empty transaction list and display a 5-second auto-dismissing warning banner to the user.
5. WHEN a transaction is edited (if editing is supported), THE App SHALL write the updated transaction list to Storage immediately. IF the Storage write fails, THEN THE App SHALL retain the edit in memory and display a 5-second auto-dismissing warning banner that data may not persist.

---

### Requirement 6: File and Code Structure

**User Story:** As a developer, I want the project to follow a clean, minimal file structure so that the codebase is easy to read and maintain.

#### Acceptance Criteria

1. THE App SHALL be structured with exactly one HTML file at the project root, one CSS file inside a `css/` directory, and one JavaScript file inside a `js/` directory.
2. THE App SHALL use only Vanilla JavaScript with no frontend frameworks. A "framework-style component model" is defined as any library that introduces a virtual DOM, declarative template syntax, or a reactive data-binding system (e.g., React, Vue, Angular, Svelte). Utility libraries that do not introduce these patterns (e.g., Lodash, Day.js) are permitted.
3. THE App SHALL be openable directly in a browser by opening the HTML file from the local filesystem (i.e., via a `file://` URL) without requiring a local server, build step, or package installation.
4. WHERE a charting library is used, THE App SHALL load it via a `<script>` tag referencing a CDN URL placed in the HTML file, and SHALL NOT copy or bundle the library as a local file within the project directory.

---

### Requirement 7: Browser Compatibility

**User Story:** As a user, I want the app to work reliably in any modern browser so that I can use it regardless of my preferred browser.

#### Acceptance Criteria

1. THE App SHALL function correctly in the current stable release of Chrome, Firefox, Edge, and Safari, where "function correctly" means all UI elements render visibly, all user interactions (form submission, deletion, chart update) respond as specified, and no uncaught JavaScript errors appear in the browser console during normal use.
2. THE App SHALL use only Web APIs and JavaScript features included in the Baseline 2023 interoperable feature set, which are natively supported across Chrome, Firefox, Edge, and Safari without polyfills.
3. WHEN the App is opened in a browser that does not support a required Web API used by the App, THE App SHALL display a visible notification informing the user that their browser is not supported and listing a supported alternative.

---

### Requirement 8: Responsive and Readable UI

**User Story:** As a user, I want a clean, readable interface so that the app is easy to use without any learning curve.

#### Acceptance Criteria

1. THE App SHALL apply a clear visual hierarchy by rendering the Balance_Display, Form, Chart, and Transaction_List as visually separated sections (e.g., via distinct background colors, borders, or whitespace of at least 16px between sections), with each section headed by a label or heading that is at least one font-size level larger than the body text.
2. THE App SHALL use a minimum body font size of 16px and a color contrast ratio of at least 4.5:1 between text and its background, in compliance with WCAG AA.
3. THE App SHALL render correctly on common screen widths from 360px (mobile) to 1440px (desktop). On viewports wider than 1440px, THE App SHALL maintain its maximum layout width and allow the surrounding area to remain empty.
4. WHEN the viewport width is below 768px, THE App SHALL stack layout sections vertically to maintain usability on small screens.
