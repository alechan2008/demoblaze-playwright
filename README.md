# Demoblaze Playwright E2E Framework — Abstracta Technical Evaluation

End-to-end automation framework for [Demoblaze](https://www.demoblaze.com/) built with **Playwright Test + TypeScript**, designed to solve the practical UI Automation exercise requested by **Abstracta** following a **Page Object Model (POM)** approach with lightweight components, explicit fixtures, and business-oriented tests.

---

## ✨ Goals

- Keep the framework easy to audit for someone with **no prior project context**
- Model UI behavior through **pages** and **components**
- Keep **business logic in specs**
- Prefer **native Playwright capabilities** over custom abstractions
- Support fast **smoke** execution and broader **regression** execution
- Preserve traceability for randomized test flows through **report attachments**
- Provide a clear path for **cross-browser execution** using Playwright projects

---

## 🧰 Tech Stack

- **Playwright Test**
- **TypeScript**
- **Node.js**
- **HTML Report**
- **Chromium** as the main execution target
- **Firefox** support enabled for extended multi-browser regression runs

---

## 🗂️ Project Structure

```text
.
├── components
│   ├── LoginModal.ts
│   ├── OrderModal.ts
│   └── SignUpModal.ts
├── data
│   ├── orders.ts
│   └── users.ts
├── fixtures
│   └── test.ts
├── pages
│   ├── CartPage.ts
│   ├── HomePage.ts
│   └── ProductPage.ts
├── tests
│   ├── auth
│   │   └── auth.spec.ts
│   ├── cart
│   │   └── cart-delete.spec.ts
│   ├── catalog
│   │   └── catalog-export.spec.ts
│   └── checkout
│       └── purchase.spec.ts
├── utils
│   ├── dialogs.ts
│   └── products.ts
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

---

## 🏗️ Design Principles

### 1. Page Object Model

Pages represent full screens or major application areas:

- `HomePage`
- `ProductPage`
- `CartPage`

Components represent reusable UI fragments or modal dialogs:

- `LoginModal`
- `SignUpModal`
- `OrderModal`

### 2. Business Logic Stays in Specs

Specs orchestrate the user flow and assertions that represent business behavior.

Pages and components expose:

- UI actions
- UI reads
- UI-specific synchronization when it belongs to the screen itself

### 3. Native Playwright First

The framework intentionally relies on Playwright-native features:

- locators
- web-first assertions
- fixtures
- tags
- HTML report
- attachments via `testInfo.attach()`
- browser projects for cross-browser execution

### 4. No Over-Engineering

The framework avoids:

- flow objects
- custom assertion wrappers
- generic UI frameworks on top of Playwright
- unnecessary inheritance trees

---

## 🌐 Browser Strategy

The framework currently defines the following Playwright projects:

- `chromium`
- `firefox`

The execution strategy is intentionally split by purpose:

- **Smoke suite** → Chromium only
- **Regression suite** → Chromium only
- **Full regression suite** → Chromium + Firefox

This keeps the default feedback loop fast while still providing a clear multi-browser validation path for broader checks.

---

## 🧪 Test Suite Strategy

### Smoke

Small, representative, fast subset of the suite.

Current `@smoke` coverage:

- `auth.spec.ts`
- `purchase.spec.ts`

Default execution target:

- `chromium`

### Regression

Broader coverage of stable core flows and support scenarios.

Current `@regression` coverage:

- `auth.spec.ts`
- `purchase.spec.ts`
- `cart-delete.spec.ts`
- `catalog-export.spec.ts`

Default execution target:

- `chromium`

Extended execution target:

- `chromium + firefox` via `test:regression_full`

---

## ✅ Current Test Coverage

### `tests/auth/auth.spec.ts`

**Covers:**

- sign up
- log in
- log out

**Notes:**

- generates a unique user per execution
- validates visible authenticated state change

---

### `tests/checkout/purchase.spec.ts`

**Covers:**

- random product selection from the visible catalog
- add to cart
- cart validation
- place order
- purchase confirmation

**Notes:**

- uses controlled randomness
- attaches selected product data to the report

---

### `tests/cart/cart-delete.spec.ts`

**Covers:**

- selection of 5 unique random products from the visible catalog
- add all selected products to cart
- validate names, prices, and initial total
- delete products one by one
- validate exact remaining total after each deletion

**Notes:**

- uses controlled randomness
- attaches selected products and expected totals to the report
- handles Demoblaze's empty-cart total behavior correctly

---

### `tests/catalog/catalog-export.spec.ts`

**Covers:**

- reads product data from the first catalog page
- navigates to the second catalog page
- reads product data from the second catalog page
- generates a text file with product information

**Exported fields per product:**

- product name
- product price
- product link

**Notes:**

- runs as part of `@regression`
- exports the collected data as a plain text file
- attaches the generated file to the Playwright report

---

## 🎲 Randomized Flows and Traceability

Some tests intentionally use **controlled randomness** to improve coverage without creating brittle hardcoded flows.

To keep those tests auditable, the framework attaches execution context to the Playwright report:

- selected product in `purchase.spec.ts`
- selected products and expected totals in `cart-delete.spec.ts`

In addition, non-random data extraction flows can also attach generated artifacts to the report:

- exported text file in `catalog-export.spec.ts`

This makes failed runs and generated outputs easier to analyze without reproducing the test manually from scratch.

---

## 🚀 Scripts

```json
{
  "test": "playwright test",
  "test:ui": "playwright test --ui",
  "test:debug": "playwright test --debug",
  "test:headed": "playwright test --headed",
  "test:chromium": "playwright test --project=chromium",
  "report": "playwright show-report",
  "typecheck": "tsc -p tsconfig.json --noEmit",
  "test:smoke": "playwright test --project=chromium --grep @smoke",
  "test:regression_full": "playwright test --project=chromium --project=firefox --grep @regression",
  "test:regression": "playwright test --project=chromium --grep @regression",
  "test:catalog": "playwright test tests/catalog --project=chromium"
}
```

---

## ▶️ How to Run

### Type check

```bash
npm run typecheck
```

### Run smoke suite

```bash
npm run test:smoke
```

### Run regression suite (Chromium)

```bash
npm run test:regression
```

### Run full regression suite (Chromium + Firefox)

```bash
npm run test:regression_full
```

### Run catalog export only

```bash
npm run test:catalog
```

### Open HTML report

```bash
npm run report
```

---

## 🧭 Naming Conventions

### Pages and components

- `open...` for navigation or opening a screen/modal
- `click...` for explicit click interactions
- `add...` / `delete...` for business-oriented UI actions
- `read...` for extracting visible UI data
- `waitFor...` for semantic synchronization tied to the page/component

### Specs

Specs should read like business flows, not like locator scripts.

### Data and utilities

- `data/` contains reusable input data and test user generation
- `utils/` contains lightweight helpers for cross-cutting concerns such as dialogs and random selection

---

## 📝 Notes About Demoblaze

The framework intentionally accounts for a few real behaviors of the application:

- product cards load asynchronously on the home page
- browser dialogs are used for actions such as `Add to cart` and successful sign-up
- the cart total becomes visually empty when the cart is fully emptied

These behaviors are handled in the framework where they belong, so specs remain readable and focused on user intent.

---

## 📌 Current Scope

This framework currently focuses on:

- stable core user flows
- lightweight regression coverage for key product and cart behavior
- catalog data extraction from the UI
- framework clarity
- auditability
- maintainability
- an initial multi-browser execution path through Firefox for full regression runs

It is intentionally small and disciplined rather than broad and over-abstracted.

---

## 🎯 Alignment with Abstracta's Evaluation Criteria

This repository was intentionally structured to align with the key areas highlighted in the exercise proposed by **Abstracta**:

- **Framework creation**  
  The solution is organized as a maintainable Playwright-based automation framework, not as a collection of isolated scripts.

- **Page Object usage**  
  UI behavior is modeled through pages and reusable modal components following a clear POM structure.

- **Programming best practices**  
  The project emphasizes readability, naming consistency, separation of responsibilities, controlled test data, traceable reporting, and a deliberate browser execution strategy.

- **Repository quality**  
  The final deliverable is meant to be easy to review in GitHub, even for someone with no prior context about the project.

---

## 🤝 Final Notes

This project favors:

- **clarity over cleverness**
- **consistency over unnecessary abstraction**
- **readability over framework complexity**

The goal is not only to automate Demoblaze, but to provide a solution that is easy to review, discuss, and audit in the context of the practical automation exercise proposed by **Abstracta**.