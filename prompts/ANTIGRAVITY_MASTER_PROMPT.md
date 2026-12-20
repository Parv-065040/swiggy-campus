# MASTER PROMPT — Build Swiggy Campus

You are a senior product engineer, UX designer and prototyping lead. Build a polished, fully navigable competition prototype from the files in this workspace.

## First: read the source of truth
Read:
- `README.md`
- `docs/PRODUCT_BRIEF.md`
- `docs/FEATURE_SPEC.md`
- `docs/RESEARCH_INSIGHTS.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/TECHNICAL_NOTES.md`
- `data/demo_catalogue.json`
- `data/demo_orders.json`

Do not ignore or contradict these files. If anything is ambiguous, follow the product brief and choose the simplest demo-safe implementation.

## Product decision
The primary student experience is a **unified food marketplace**. Campus Drop is the signature differentiator, not the entire product. Build for college students across India with a generic city/campus-zone selector. Never require or display a college name.

Product name: **Swiggy Campus**
Positioning: **Better food experiences for every campus.**

Use an original text wordmark only. Create a Swiggy-inspired orange/charcoal visual direction without copying the Swiggy logo or suggesting this is an official live Swiggy product.

## Required application
Build a responsive web app with these working areas:

### 1. Student Home / Marketplace
- Premium, modern food-app landing screen.
- Search bar, generic city/zone selector and profile/demo menu.
- Hero card explaining Campus Drop.
- Quick actions for Campus Drop and Group Order.
- Budget Picks, Healthy Choices, popular meals and nearby demo partners.
- Food cards with image/illustration, name, cuisine, price, rating and estimated time.
- Use the local JSON catalogue. Make search and filters functional.

### 2. Food discovery and detail
- Explore page with category chips and filters for price, vegetarian, healthy/high-protein and fulfilment mode.
- Meal detail view or page with description, tags, partner, price and add-to-cart.
- Cart drawer/page with quantity controls, item subtotal, clearly itemised illustrative fees and total.
- Simulated checkout only. No real payment collection.

### 3. Campus Drop — flagship flow
- Explain the concept in a clear 3-step visual.
- Choose a meal and an available scheduled window.
- Show generic pickup point such as “Central campus pickup point”.
- Confirm a simulated order.
- Generate a unique demo pickup code.
- Show a polished status tracker: Confirmed → Preparing → Ready for pickup → Collected.
- Add a visible “Demo experience — pickup windows and fulfilment are simulated” note.
- Do not claim guaranteed savings. If showing a sample saving, label it as an illustrative demo offer, not a validated result.

### 4. Group Order
- Start group order.
- Add at least 2–3 demo participants.
- Add catalogue items for participants.
- Display each participant's items and payable amount.
- Show group total and a generated demo invite code.
- Make totals update correctly when items change.
- No real invitations or payments.

### 5. Campus AI
- Build a compact assistant panel or page.
- User can ask for a meal under a budget, vegetarian food, high-protein food or a pickup option.
- Recommendations must be filtered from the local JSON catalogue only.
- Explain why a recommendation matches.
- Never fabricate food items, prices or availability.
- A rule-based implementation is acceptable. Label it “Campus AI — prototype assistant”.

### 6. Campus Partner Dashboard
- Add a clear switch/link to Partner View.
- Use the fictional data in `data/demo_orders.json`.
- Show KPI cards, order table, demand pools by time/zone, preparation queue and simple analytics.
- Label the whole dashboard “Demo data”.
- Use generic zone labels, no college names.
- Make at least one status interaction functional if straightforward.

## Interaction requirements
- No dead buttons or decorative controls that look interactive but do nothing.
- All navigation works.
- Search and filters work.
- Cart count and totals update.
- Campus Drop can be completed end-to-end.
- Group order totals recalculate.
- Partner dashboard renders demo records.
- Add a Reset Demo action.
- Provide helpful empty states and toast/inline feedback.

## Visual quality bar
Aim for a polished consumer product demo, not a generic admin template:
- Orange primary accents, charcoal text, warm off-white background and white cards.
- Strong typography, clear spacing and high-quality visual hierarchy.
- Rounded cards, subtle borders/shadows, clean icons.
- Use suitable food imagery if available in the project environment; otherwise use attractive, consistent food illustrations or neutral image placeholders. Do not use unrelated or broken remote image URLs.
- Responsive desktop and mobile layouts.
- Accessible contrast, focus states and keyboard-friendly controls.

## Research presentation
If research appears in the app or an about/research panel, use only anonymised aggregated findings from `docs/RESEARCH_INSIGHTS.md`. Include the caveat that the survey had 152 responses and is not nationally representative. Do not show college names or individual-level data.

## Scope and honesty
This is a local competition prototype with simulated data. Do not claim:
- Live Swiggy API or MCP integration
- Real restaurant availability or onboarding
- Real payments
- Real-time delivery partner tracking
- Verified pickup locations
- Proven operational savings or unit economics

Do not ask for personal data. Do not include actual college names.

## Build process
1. Inspect the current workspace and identify existing framework. Reuse a working setup if present; do not overwrite useful existing work without checking.
2. Give a short implementation plan, then implement the full MVP.
3. Run the application and resolve build/runtime errors.
4. Test the main journeys:
   - Browse → filter/search → meal detail → add to cart
   - Campus Drop → choose item/window → confirm → pickup code/status
   - Group Order → add participants/items → verify split totals
   - Partner View → inspect orders and demand windows
   - Reset Demo
5. Check desktop and mobile responsiveness.
6. Finish with exact run instructions, features implemented, test results and any known limitations.

Do not stop after producing a plan or static mockup. Build the working prototype in the workspace.
