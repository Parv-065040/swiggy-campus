# Product Brief — Swiggy Campus

## 1. Product vision
**Swiggy Campus: Better food experiences for every campus.**

A student-focused food experience connected to the wider Swiggy ecosystem. It helps students discover food, make affordable choices, coordinate group orders and access scheduled campus pickup where that operating model makes sense.

The product targets college students across India from Day 1. It does not assume that every campus has the same access, food supply or delivery constraints.

## 2. Product strategy
### Primary experience: Unified food marketplace
The home screen should feel like a useful food marketplace first. It should surface:
- Search and food discovery
- Budget meals and combos
- Healthy and high-protein choices
- Nearby food options
- Campus Drop
- Group Order
- Offers and rewards

### Signature differentiator: Campus Drop
Campus Drop is a scheduled, pooled pickup experience:
1. Student chooses an eligible meal.
2. Student chooses an available pickup window.
3. Orders are grouped by food partner, campus zone and time when operationally feasible.
4. Food partner prepares the batch.
5. Orders reach an approved pickup point.
6. Student receives a ready notification and collects using a demo pickup code.

Campus Drop is a hypothesis to validate, not a proven cost-saving mechanism. Do not show guaranteed savings. If the interface shows a saving, label it as an illustrative demo offer.

## 3. Need-based student segments
These segments overlap; they are not exclusive personas.

1. **Access-constrained students:** face gate restrictions, limited nearby food choice or inconsistent availability.
2. **Variety seekers:** want more restaurants, cuisines and meal choices.
3. **Health-conscious students:** want healthier meals at accessible prices.
4. **Social/group-ordering students:** frequently order with friends and need easier coordination and bill splitting.

The experience should support all four without forcing users into a single persona.

## 4. Student app modules
### A. Campus Home
- City and generic campus-zone selector. Do not ask for or display college name.
- Search food, restaurants and cuisines.
- Quick actions: Campus Drop and Group Order.
- Sections: Budget Picks, Healthy Choices, Popular Near You, Late-night options (only if demo availability is configured), offers.
- Clear delivery/pickup mode and total-price display.

### B. Food Marketplace
- Search and category filters.
- Filters for price, cuisine, healthy/high-protein and fulfilment mode.
- Restaurant cards with rating, estimated time and price (all fictional demo values).
- Meal detail page with description, dietary tags, price and add-to-cart.
- Cart with item subtotal, fees and total clearly itemised.

### C. Campus Drop
- Explain the scheduled pickup concept in plain language.
- Show selectable demo pickup windows.
- Let users select a meal and confirm a simulated order.
- Generate a pickup code and show status: Confirmed → Preparing → Ready for pickup → Collected.
- Clearly state that locations, windows and order states are simulated.

### D. Group Order
- Start a group order and create a demo invite code.
- Add multiple participants locally in the prototype.
- Show each person's items and individual payable amount.
- Show shared cart total and split summary.
- Demonstrate coordination and split-pay UX; do not process real payments.

### E. Campus AI
- A small assistant that recommends items from the local demo catalogue based on budget, dietary preference and fulfilment mode.
- It must not invent menu items or availability.
- If a request cannot be matched, say no suitable demo item is available and suggest changing filters.
- A rule-based local implementation is sufficient; label it as a prototype assistant.

## 5. Campus Partner Dashboard
A separate dashboard view for a fictional campus food partner/operator:
- Overview cards: demo orders, scheduled orders, orders ready, participating food partners.
- Incoming orders and order status.
- Demand pool by pickup window and zone.
- Preparation queue.
- Basic analytics: order volume, fulfilment status, popular categories.
- Make all figures explicitly demo data.

## 6. Value proposition
### For students
More choice, clearer total prices, easier group ordering and a scheduled pickup alternative where it works.

### For restaurants/food partners
Potentially more predictable batches and grouped demand. This must be validated through pilot operations.

### For Swiggy
Potential incremental student engagement, repeat usage, new fulfilment occasions and improved order density in suitable campus zones. These are hypotheses to measure, not guaranteed outcomes.

### For delivery partners
Potentially more efficient batch movement in suitable windows, but only if routing, waiting time and fair compensation are protected. Never imply that partner earnings can be reduced to create savings.

## 7. MVP boundaries
Build:
- Responsive student marketplace
- Demo meal catalogue
- Cart and simulated checkout
- Campus Drop scheduling and simulated status
- Group Order with split display
- Partner dashboard with demo data
- Local Campus AI recommendation panel
- Clear demo labels and reset option

Do not build or claim:
- Live payments
- Live restaurant onboarding
- Real-time rider tracking
- Real Swiggy account login
- Production Swiggy API/MCP integration
- Real campus geofencing or verified pickup locations
- Real savings or operational efficiency claims

## 8. Success metrics for a real pilot
- Orders per active student
- 30-day repeat rate
- Average order value
- Contribution per order and per pooled run
- Student savings versus a comparable baseline
- Successful fulfilment rate
- Pickup dwell time and missed pickup rate
- Restaurant participation and repeat participation
- Orders per delivery run
- Delivery partner wait time and earnings impact
- Choice availability by campus-zone type

## 9. Pilot approach
Run a controlled pilot across contrasting campus-zone types rather than assuming one operating model fits all:
- Well-connected urban zones: marketplace discovery, budget bundles and group ordering.
- Less-connected zones: test aggregation and scheduled pickup windows.
- Remote/semi-urban zones: test scheduled fulfilment and food-partner availability before promising broad coverage.

Measure actual behaviour, economics, service reliability and partner impact before scaling.
