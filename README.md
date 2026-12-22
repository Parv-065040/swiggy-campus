<div align="center">

# 🧡 Swiggy Campus

**Better food experiences for every campus.**

*A responsive, interactive competition prototype exploring a unified student food marketplace, scheduled Campus Drop pickups, split-pay Group Ordering, a catalogue-grounded Campus AI assistant, and a Campus Partner Operations Dashboard.*

[![Live Prototype](https://img.shields.io/badge/Live_Prototype-Vercel-FC8019?style=for-the-badge&logo=vercel&logoColor=white)](https://swiggy-campus-teal.vercel.app/#/)
[![React 19](https://img.shields.io/badge/React-TypeScript-202124?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-Tailwind_CSS_v4-16845B?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Vitest](https://img.shields.io/badge/Tests-7%2F7_Passing-16845B?style=for-the-badge&logo=vitest&logoColor=white)](#testing--verification)

**[🚀 Launch Live Prototype →](https://swiggy-campus-teal.vercel.app/#/)**

</div>

---

> **Prototype & Integrity Notice**
> **Swiggy Campus** is an independent competition concept prototype — **not** an official or live Swiggy product. All restaurant partners, menu items, prices, illustrative fees, pickup windows, pickup points, order counts, and partner metrics are **fictional demo data**. No real payments, live Swiggy APIs, restaurant onboarding, rider tracking, or personal data collection exist in this app.

---

## ✨ Product Overview

Rather than treating scheduled pickup as a standalone niche tool, **Swiggy Campus** centres the student experience around a **unified food marketplace**, with **Campus Drop** as the signature differentiator:

| Module | What It Demonstrates | Key Capabilities |
| :--- | :--- | :--- |
| **🏠 Student Home & Marketplace** | Modern food-app discovery for college students across India | Generic city & campus-zone selector (never asks for college name), live search, category chips, **Budget Picks**, **Healthy Choices**, **Popular Meals**, and **Nearby Demo Partners** |
| **🔍 Explore, Detail & Cart** | Transparent, upfront total-price discovery | Multi-facet filtering (price, vegetarian, healthy, high-protein, fulfilment mode, sort), meal detail pages, slide-over cart drawer with itemised illustrative fees, and simulated checkout |
| **📦 Campus Drop (Flagship)** | Scheduled, pooled campus pickup flow | 3-step visual explainer, eligible meal + pickup window selector, generic pickup point (e.g., *Central campus pickup point*), unique `CD-XXXX` demo pickup code, and interactive 4-stage status tracker (`Confirmed → Preparing → Ready for pickup → Collected`) |
| **👥 Group Order** | Frictionless social ordering & bill splitting | Generated `GRP-XXXXX` demo invite code, local participant management, per-person item assignment, and exact paise-level split calculations (own items + 5% illustrative tax + equal share of shared fees) |
| **🤖 Campus AI** | Transparent, hallucination-free meal recommendations | Rule-based prototype assistant grounded strictly in `data/demo_catalogue.json` — explains *why* every suggestion matches and gives honest no-match responses without inventing items |
| **📊 Campus Partner Dashboard** | Unified operations view for fictional food partners | KPI cards, demand pools grouped by window & generic zone, preparation queue, filterable incoming orders table (synced with local student orders), live status progression, and visual analytics — all clearly marked **Demo data** |

---

## 🏗️ System & Data Architecture

The prototype runs 100% client-side with deterministic domain engines, a reactive `localStorage`-backed demo store, and bidirectional state sync between the **Student App** and the **Campus Partner Dashboard**.

```mermaid
flowchart TB
    %% Styling
    classDef client fill:#FFF8F1,stroke:#FC8019,stroke-width:2px,color:#202124
    classDef engine fill:#FFFFFF,stroke:#202124,stroke-width:1.5px,color:#202124
    classDef store fill:#202124,stroke:#FC8019,stroke-width:2px,color:#FFFFFF
    classDef data fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#78350F
    classDef partner fill:#ECFDF5,stroke:#16845B,stroke-width:2px,color:#064E3B

    subgraph STATIC["📁 Local Demo Data Layer (Immutable Seed)"]
        direction LR
        CAT[("demo_catalogue.json<br/>4 Fictional Partners · 8 Meals<br/>3 Generic Campus Zones")]:::data
        ORD[("demo_orders.json<br/>KPI Summary · 3 Pickup Windows<br/>4 Seed Partner Orders")]:::data
        IMG["public/images/*.jpg<br/>9 Consistent Food & Hero Assets"]:::data
    end

    subgraph CORE["⚙️ Deterministic Domain Engines (src/lib/)"]
        direction LR
        FLT["Filter & Search Engine<br/>filters.ts<br/>Query · Diet · Price · Mode · Sort"]:::engine
        PRC["Pricing Engine<br/>pricing.ts<br/>Subtotal · Illustrative Fees · 5% Tax"]:::engine
        GRP["Paise-Exact Split Engine<br/>group.ts<br/>Own Items + Equal Shared Fee Split"]:::engine
        AI["Campus AI Rule Engine<br/>ai.ts<br/>NL Parser · Grounded Matcher · No-Match Guard"]:::engine
        COD["Code Generator<br/>codes.ts<br/>Unique CD-XXXX & GRP-XXXXX"]:::engine
    end

    subgraph STATE["⚡ Reactive Demo State Hub (src/lib/store.tsx + ui.tsx)"]
        STORE[["StoreProvider + localStorage (v1)<br/>Location · Cart · Local Orders · Group Session<br/>Partner Status Overrides · Reset Demo"]]:::store
        UI[["UiProvider<br/>Cart Drawer · Campus AI Drawer · Walkthrough · Toasts"]]:::store
    end

    subgraph STUDENT["🎓 Student Experience (HashRouter · Mobile & Desktop)"]
        direction LR
        HOME["Home Marketplace<br/>/#/"]:::client
        EXPLORE["Explore & Filters<br/>/#/explore"]:::client
        DETAIL["Meal Detail<br/>/#/meal/:id"]:::client
        DROP["Campus Drop<br/>/#/campus-drop"]:::client
        GROUP["Group Order<br/>/#/group"]:::client
        TRACK["Order Tracker<br/>/#/orders/:id"]:::client
        PROF["Profile & Research<br/>/#/profile"]:::client
    end

    subgraph OPS["🏪 Campus Partner Operations"]
        PARTNER["Partner Dashboard (Demo Data)<br/>/#/partner<br/>KPIs · Demand Pools · Prep Queue · Analytics"]:::partner
    end

    %% Data Flows
    CAT --> FLT & AI & STORE
    ORD --> STORE & PARTNER
    IMG --> HOME & EXPLORE & DETAIL & DROP & GROUP

    FLT --> HOME & EXPLORE
    PRC --> STORE
    GRP --> GROUP & STORE
    AI --> UI
    COD --> STORE

    STORE <--> HOME & EXPLORE & DETAIL & DROP & GROUP & TRACK & PROF
    UI <--> STUDENT

    %% Cross-view live sync
    STORE ==>|"Local student orders<br/>merge into live queue"| PARTNER
    PARTNER ==>|"Status updates reflect<br/>in student tracker"| STORE
```

### Key Architectural Highlights
- **Zero-Hallucination Campus AI (`src/lib/ai.ts`):** Parses natural-language budget, dietary (`veg`, `vegan`, `non-veg`), nutrition (`high-protein`, `healthy`), cuisine, and fulfilment (`pickup`, `delivery`, `quick`) constraints and filters strictly against `MEALS` loaded from `data/demo_catalogue.json`. When no item fits, it explicitly reports no match and suggests the closest real catalogue item.
- **Exact Paise-Level Group Bill Splitting (`src/lib/group.ts`):** Calculates every participant's share in integer paise so rounding remainders never cause individual payables to drift from the shared group total.
- **Bidirectional Student ↔ Partner State Sync (`src/lib/store.tsx`):** Placing a simulated Cart, Campus Drop, or Group Order in Student View immediately adds it to the Partner Dashboard's incoming orders table, KPI counters, and matching Campus Drop demand pool; advancing its status updates the student's live order tracker.
- **Instant Clean-Slate Recovery:** A global **Reset Demo** action (available in the header menu, Profile, Walkthrough modal, and Partner Dashboard) clears `localStorage` and restores the exact initial demo state.

---

## 📊 Research Context & Caveats

Product decisions are informed by an anonymised student survey documented in [`docs/RESEARCH_INSIGHTS.md`](docs/RESEARCH_INSIGHTS.md) and surfaced inside the app's **Profile → Research** section:
- **Sample:** 152 responses (81.6% hostel-based); **not** a nationally representative sample.
- **Privacy:** Zero college names and zero individual-level records are stored or displayed.
- **Honest Framing:** The 96.7% stated interest in Campus Drop came from a conditional, leading question (*"if it offered a lower overall price than regular delivery"*). It represents stated preference — **not** observed adoption, validated savings, or proven unit economics.

---

## 📂 Project Structure

```text
SWIGGY_CAMPUS/
├── data/
│   ├── demo_catalogue.json      # Fictional restaurants, meals, prices & generic zones
│   └── demo_orders.json         # Fictional partner KPIs, pickup windows & seed orders
├── docs/
│   ├── PRODUCT_BRIEF.md         # Product vision, segments, MVP boundaries & pilot plan
│   ├── FEATURE_SPEC.md          # Functional requirements & acceptance criteria
│   ├── RESEARCH_INSIGHTS.md     # Anonymised 152-response survey findings & caveats
│   ├── DESIGN_SYSTEM.md         # Palette, typography, layout & UX principles
│   └── TECHNICAL_NOTES.md       # Stack & data-integrity guidelines
├── public/images/               # 9 consistent 4:3 food & Campus Drop hero photos
├── src/
│   ├── components/              # Header, StudentLayout, MealCard, CartDrawer, CampusAIPanel, StatusTracker, etc.
│   ├── lib/                     # catalogue, pricing, group, ai, filters, codes, store, ui, logic.test.ts
│   ├── pages/                   # Home, Explore, MealDetail, CampusDrop, GroupOrder, OrderStatus, Profile, Partner
│   ├── types.ts                 # Shared TypeScript interfaces
│   ├── App.tsx                  # HashRouter routes & providers
│   └── index.css                # Tailwind v4 design tokens & utility classes
├── index.html
├── package.json
└── vite.config.ts
```

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js** 20+ and **npm** 10+

### Install & Run
```bash
git clone https://github.com/Parv-065040/swiggy-campus.git
cd swiggy-campus
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Scripts
| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the Vite local development server |
| `npm run build` | Type-check (`tsc -b`) and build the production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit tests (`src/lib/logic.test.ts`) |

---

## 🧪 Testing & Verification

- **Unit Tests (`vitest`):** 7/7 passing tests covering delivery/Campus Drop pricing math, paise-exact group bill splitting, Campus AI catalogue grounding & no-match guardrails, multi-facet filtering, and unique demo code generation.
- **End-to-End QA Verified:**
  1. Browse → Explore search/filters → Meal detail → Add to cart & live fee recalculation
  2. Campus Drop → Eligible meal & window selection → Simulated confirmation → Unique `CD-XXXX` pickup code & status advancement
  3. Group Order → Add participants & items → Live individual split & group total verification
  4. Campus AI → Grounded recommendations with reasons & honest no-match handling
  5. Partner Dashboard → KPIs, demand pools, prep queue, orders table & live status progression
  6. Reset Demo & responsive mobile (`390×844`) + desktop layouts

---

## 📜 Scope & Disclaimers

This prototype does **not** include or claim:
- Live Swiggy API or MCP integration
- Real restaurant onboarding, live menus, or verified pickup locations
- Real payment processing or real-time delivery partner tracking
- Proven operational savings or unit economics
