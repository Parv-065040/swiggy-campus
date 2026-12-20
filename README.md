# Swiggy Campus — Antigravity Starter Pack

**Product positioning:** Better food experiences for every campus.

This folder is the source-of-truth brief for building a competition prototype. Give the `prompts/ANTIGRAVITY_MASTER_PROMPT.md` file to Google Antigravity after adding this entire folder to the project workspace.

## Product decision
Use a **unified food marketplace** as the primary student home screen. Make **Campus Drop** the signature differentiator, supported by Group Order, budget-friendly discovery, healthier choices and a campus partner dashboard.

## What to build
A polished, responsive web app with:
- Student-facing marketplace and home
- Food discovery and meal detail
- Campus Drop scheduled pickup flow
- Group ordering flow with split-pay display
- Campus partner dashboard with demo operations and analytics
- A small in-app Campus AI assistant using the local demo catalogue (rule-based is acceptable)

## Important integrity rules
- All prototype listings, prices, order counts, restaurant names, dashboard metrics and availability are **demo data**.
- Do not claim live Swiggy APIs, payments, rider tracking, restaurant onboarding or production integrations.
- Do not use the Swiggy logo or imply this is an officially launched Swiggy product. Use an original text wordmark, “Swiggy Campus”, and a Swiggy-inspired orange/charcoal visual direction.
- Do not include college names, respondent names, emails, phone numbers or raw individual survey records.
- Use city and generic campus-zone labels only.
- Survey results are from a 152-response student survey, not a nationally representative sample. State this caveat wherever research is presented.
- The pickup interest result is stated preference from a leading question, not proven adoption or willingness to pay.

## Folder map
- `docs/PRODUCT_BRIEF.md` — product vision, users, journeys and scope
- `docs/FEATURE_SPEC.md` — functional requirements and acceptance criteria
- `docs/RESEARCH_INSIGHTS.md` — anonymised survey findings and caveats
- `docs/DESIGN_SYSTEM.md` — UI style and interaction guidance
- `docs/TECHNICAL_NOTES.md` — suggested implementation approach
- `data/demo_catalogue.json` — fictional demo restaurants and meals
- `data/demo_orders.json` — fictional orders for dashboard and order states
- `prompts/ANTIGRAVITY_MASTER_PROMPT.md` — paste this into Antigravity

## Suggested build sequence
1. Inspect this folder and propose a concise implementation plan.
2. Build the complete student experience with working local navigation and demo interactions.
3. Build Campus Drop and Group Order flows.
4. Build the partner dashboard.
5. Polish responsive layouts, empty states, validation and demo reset.
6. Run the app, test every main flow and fix errors before reporting completion.
