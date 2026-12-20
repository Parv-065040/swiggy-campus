# Feature Specification and Acceptance Criteria

## 1. Navigation
Use a clear persistent navigation system:
- Home
- Explore
- Campus Drop
- Group Order
- Profile / Demo settings
Provide a visible route to Partner Dashboard (e.g. “Partner view” in demo settings).

**Acceptance:** Every navigation item works; no dead-end buttons; active page state is visible.

## 2. Home
Required:
- Generic location selector with city and campus-zone labels only.
- Search input.
- Hero module for Campus Drop.
- Budget and healthy collections.
- Restaurant/meal cards from `data/demo_catalogue.json`.
- Group Order shortcut.

**Acceptance:** Search and category chips filter visible demo items. Cards open a detail view or modal.

## 3. Marketplace
Required:
- Search by meal, cuisine or partner name.
- Filters: budget, healthy/high-protein, vegetarian and fulfilment type.
- Sort or filter controls should actually change results.
- Item details and add-to-cart.

**Acceptance:** Filters are functional and can be cleared. Cart count updates when an item is added.

## 4. Cart and simulated checkout
Required:
- Item quantity controls.
- Subtotal, illustrative fees and total.
- Delivery vs Campus Drop choice where applicable.
- Confirmation step.

**Acceptance:** Totals recalculate correctly. Confirming creates a local demo order. No payment is collected.

## 5. Campus Drop
Required:
- Short “How it works” explanation.
- Select meal and pickup window.
- Show demo pickup point using generic wording such as “Central campus pickup point”.
- Confirm simulated order.
- Show pickup code and status tracker.

**Acceptance:** User can complete the flow end-to-end. Status can be advanced in demo mode or shown as a clear simulated progression. Never imply real dispatch.

## 6. Group Order
Required:
- Start group order.
- Add demo participants and items.
- Individual item totals and payable amounts.
- Shared total and demo invite code.
- Split summary.

**Acceptance:** Adding/removing items updates the group total and each participant's payable amount. No real invite messaging or payments.

## 7. Campus AI
Required:
- Text input and suggested prompts.
- Recommendations grounded only in demo catalogue.
- Explain why each recommendation matches budget/preferences.

**Acceptance:** Assistant never invents catalogue entries. If no match exists, returns a useful no-match response.

## 8. Partner Dashboard
Required:
- Demo KPI cards.
- Orders table with status.
- Demand pool grouped by time window and generic zone.
- Preparation queue.
- Simple charts or visual summaries.

**Acceptance:** Dashboard uses `data/demo_orders.json` or clearly centralised demo state. Include “Demo data” label.

## 9. Responsive and accessibility
- Desktop-first polished experience that adapts to tablet and mobile.
- Strong contrast, readable typography and visible focus states.
- Semantic buttons and labels.
- Keyboard-accessible controls.
- Loading, empty and error states.

## 10. Demo readiness
- Include “Reset demo” to restore initial local state.
- Avoid broken links, placeholder lorem ipsum and inert controls.
- Add a short demo walkthrough path or “Start demo” affordance.
- Test all major flows before completion.
