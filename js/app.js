/* =============================================================================
   EXPENSE & BUDGET VISUALIZER — js/app.js
   =============================================================================
   Unidirectional data flow:
     User Action → Event Handler → Validator → State Mutation → Storage → Render
   ============================================================================= */


/* =============================================================================
   SECTION 1: STATE
   Single source of truth for all application data.
   ============================================================================= */

let transactions = [];       // Transaction[]
let chartInstance = null;    // Chart.js singleton instance

const MAX_TRANSACTIONS = 500;
const STORAGE_KEY = 'ebv_transactions';


/* =============================================================================
   SECTION 2: CONSTANTS
   ============================================================================= */

const CATEGORY_COLORS = {
  Food:      '#FF6384',
  Transport: '#36A2EB',
  Fun:       '#FFCE56',
};


/* =============================================================================
   SECTION 3: BROWSER COMPATIBILITY CHECK
   Must be called before any other initialization.
   Returns false and replaces document.body if the browser is unsupported.
   ============================================================================= */

/**
 * Checks that all required Web APIs are available in the current browser.
 * On failure, replaces document.body with a full-page unsupported notice.
 * @returns {boolean} true if all APIs are present, false otherwise
 */
function checkBrowserSupport() {
  const missing = [];

  // localStorage
  try {
    if (typeof window.localStorage === 'undefined' || window.localStorage === null) {
      missing.push('localStorage');
    }
  } catch (e) {
    missing.push('localStorage');
  }

  // JSON
  if (typeof JSON === 'undefined' || typeof JSON.parse !== 'function' || typeof JSON.stringify !== 'function') {
    missing.push('JSON');
  }

  // crypto.randomUUID (Baseline 2023)
  if (
    typeof crypto === 'undefined' ||
    typeof crypto.randomUUID !== 'function'
  ) {
    missing.push('crypto.randomUUID');
  }

  // Intl.NumberFormat (Baseline 2023)
  if (typeof Intl === 'undefined' || typeof Intl.NumberFormat !== 'function') {
    missing.push('Intl.NumberFormat');
  }

  // Array.prototype.find
  if (typeof Array.prototype.find !== 'function') {
    missing.push('Array.prototype.find');
  }

  if (missing.length === 0) {
    return true;
  }

  // Replace the entire page with an unsupported-browser notice
  document.body.innerHTML = `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 2rem;
      font-family: system-ui, sans-serif;
      background: #f8f9fa;
      color: #212529;
      text-align: center;
    ">
      <h1 style="font-size: 1.75rem; margin-bottom: 1rem;">Browser Not Supported</h1>
      <p style="font-size: 1rem; max-width: 480px; margin-bottom: 1.5rem; line-height: 1.6;">
        The Expense &amp; Budget Visualizer requires features that are not available
        in your current browser. The following required APIs are missing:
      </p>
      <ul style="
        list-style: none;
        padding: 0;
        margin: 0 0 1.5rem;
        font-weight: bold;
        color: #c0392b;
      ">
        ${missing.map(api => `<li style="margin-bottom: 0.5rem;">${api}</li>`).join('')}
      </ul>
      <p style="font-size: 1rem; max-width: 480px; line-height: 1.6;">
        Please upgrade to a supported browser:
      </p>
      <ul style="list-style: none; padding: 0; margin: 0.75rem 0 0; line-height: 2;">
        <li>Google Chrome (latest)</li>
        <li>Mozilla Firefox (latest)</li>
        <li>Microsoft Edge (latest)</li>
        <li>Apple Safari (latest)</li>
      </ul>
    </div>
  `;

  return false;
}


/* =============================================================================
   SECTION 4: VALIDATOR
   ============================================================================= */

const VALID_CATEGORIES = ['Food', 'Transport', 'Fun'];
const AMOUNT_MIN = 0.01;
const AMOUNT_MAX = 999_999_999.99;
const NAME_MAX_LENGTH = 100;

/**
 * Validates a raw form submission.
 * @param {string} name
 * @param {string} amountStr
 * @param {string} category
 * @returns {{ valid: boolean, errors: { name?: string, amount?: string, category?: string } }}
 */
function validateForm(name, amountStr, category) {
  const errors = {};

  // --- Name validation ---
  const trimmedName = (name || '').trim();
  if (trimmedName.length === 0) {
    errors.name = 'Item name is required.';
  } else if (trimmedName.length > NAME_MAX_LENGTH) {
    errors.name = `Item name must be ${NAME_MAX_LENGTH} characters or fewer.`;
  }

  // --- Amount validation ---
  const trimmedAmount = (amountStr || '').trim();
  const amount = Number(trimmedAmount);

  if (trimmedAmount === '' || !isFinite(amount)) {
    errors.amount = 'Amount must be a valid number.';
  } else if (amount < AMOUNT_MIN) {
    errors.amount = `Amount must be at least ${AMOUNT_MIN}.`;
  } else if (amount > AMOUNT_MAX) {
    errors.amount = `Amount must be no greater than ${AMOUNT_MAX.toLocaleString('en-US')}.`;
  } else {
    // Check for more than 2 decimal places using string inspection
    const dotIndex = trimmedAmount.indexOf('.');
    if (dotIndex !== -1 && trimmedAmount.length - dotIndex - 1 > 2) {
      errors.amount = 'Amount must have at most 2 decimal places.';
    }
  }

  // --- Category validation ---
  if (!VALID_CATEGORIES.includes(category)) {
    errors.category = `Category must be one of: ${VALID_CATEGORIES.join(', ')}.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}


/* =============================================================================
   SECTION 5: STORAGE LAYER
   (to be implemented in task 4.5)
   ============================================================================= */


/* =============================================================================
   SECTION 6: RENDER LAYER
   (to be implemented in tasks 5.1, 5.3, 5.5, 5.7)
   ============================================================================= */


/* =============================================================================
   SECTION 7: EVENT HANDLERS & BOOTSTRAP
   (to be implemented in tasks 6.1, 6.4, 6.6)
   ============================================================================= */
