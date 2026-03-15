# NOVA Data Center Energy Usage

An interactive D3.js data visualization analyzing the energy consumption, environmental impact, and infrastructure strain caused by the explosive growth of data centers in Northern Virginia — the largest data center market on Earth.

This project turns dry utility filings and environmental reports into a visceral, interactive experience. See exactly how much power "the cloud" really uses, where it comes from, and what it's doing to the grid, the water supply, and the communities surrounding it.

---

## Why This Matters

Northern Virginia — specifically Loudoun County's "Data Center Alley" — hosts **13% of all global data center capacity** and **25% of capacity in the Americas**. What was once farmland and suburban sprawl is now the physical backbone of the internet.

The numbers are staggering:

| Metric | Value |
|---|---|
| **Total facilities in Virginia** | 354 |
| **Total capacity (live + planned)** | 37,876 MW |
| **Data centers connected in 2023–2024** | 31 facilities, adding ~9 GW of demand |
| **Individual campus power requests (2025)** | 300 MW – several GW *each* (up from 30 MW typical) |
| **Share of Virginia electricity sales** | 24% (2024), up from 21% (2021) |
| **Dominion Energy's total generation** | ~22 GW for all of Virginia |
| **Projected demand increase** | 85% over 15 years — almost entirely from data centers |
| **Data center tax revenue (Loudoun)** | ~$895M–$1.2B/year, 38% of county's General Fund |

A single 100 MW data center uses as much electricity as **80,000 homes**. Northern Virginia has roughly 4,000 MW of live capacity — the equivalent of powering **3.2 million homes**. And the pipeline has 30,000+ MW more coming.

---

## What We're Visualizing

| Visualization | Type | What It Reveals |
|---|---|---|
| **Demand Growth Timeline** | Animated area chart | How data center power demand exploded from 2015 to 2026, with projections to 2035 |
| **Facility Map** | Geographic dot map | Every data center in NOVA, sized by MW capacity, colored by operator |
| **Grid Stress Gauge** | Radial gauge / bullet chart | Current load vs. Dominion's generation capacity — how close to the ceiling |
| **Household Equivalence** | Isotype / pictogram chart | 1 data center icon = X thousand homes, making scale visceral |
| **Energy Source Breakdown** | Stacked bar / Sankey | Where the power comes from: natural gas, nuclear, coal, renewables, offshore wind |
| **Water Consumption** | Seasonal heatmap | Daily water usage vs. Potomac River flow — the summer crunch |
| **Tax Revenue vs. Cost** | Diverging bar chart | What data centers pay ($895M+) vs. what they cost the county ($0.04/$1) |
| **Company Footprint** | Treemap | AWS vs. Microsoft vs. Google vs. Meta — who uses the most |
| **Carbon Emissions** | Bubble chart / flow | Tons of CO₂ by source, connected to energy mix |
| **Connection Queue** | Gantt / timeline | The years-long wait for new power connections, visualized |
| **Price Impact** | Line chart | Residential electricity rates over time as infrastructure costs are absorbed |
| **County Comparison** | Small multiples map | Loudoun vs. Prince William vs. Fairfax — where growth is shifting |

---

## Data to Collect & Model

### 1. Energy Demand (Time Series)

```json
{
  "year": 2024,
  "quarter": "Q4",
  "data_center_demand_mw": 4200,
  "total_virginia_demand_mw": 22000,
  "dc_share_pct": 24.0,
  "facilities_connected_ytd": 16,
  "mw_connected_ytd": 8000,
  "avg_request_size_mw": 30,
  "connection_queue_gw": 40,
  "avg_wait_years": 3.5
}
```

### 2. Facility Locations

```json
{
  "id": "fac-aws-ashburn-01",
  "operator": "Amazon (AWS)",
  "campus": "Ashburn East",
  "lat": 39.0438,
  "lng": -77.4874,
  "county": "loudoun",
  "capacity_mw": 120,
  "status": "operational",
  "year_opened": 2011,
  "cooling_type": "hybrid",
  "water_source": "municipal"
}
```

### 3. Energy Mix

```json
{
  "year": 2024,
  "source": "natural_gas",
  "generation_gwh": 48200,
  "share_pct": 51.2,
  "co2_tons": 19500000,
  "trend": "increasing"
}
```

### 4. Water Usage

```json
{
  "month": "2024-07",
  "dc_water_mgd": 12.5,
  "dc_water_peak_mgd": 15.0,
  "potomac_flow_mgd": 2800,
  "dc_share_consumptive_pct": 12.0,
  "temperature_avg_f": 88
}
```

### 5. Financial Data

```json
{
  "fiscal_year": 2026,
  "county": "loudoun",
  "dc_personal_property_tax": 795000000,
  "dc_total_revenue": 1200000000,
  "dc_share_general_fund_pct": 38,
  "residential_tax_rate": 0.83,
  "cost_per_dollar_revenue": 0.04
}
```

---

## Key Findings to Communicate

### The Scale Problem

- Dominion Energy produced ~22 GW for **all of Virginia** in 2023
- Data centers alone have a **47 GW contracted pipeline** as of late 2025
- That's more than **2x Virginia's entire current generation capacity** — just for data centers
- Individual campus requests jumped from 30 MW to **300 MW–several GW** in 2025
- Connection wait times now stretch **3-5+ years**

### The Grid Crisis

- Two-thirds of Loudoun County substations are power-constrained
- Dominion **paused new connections** in Eastern Loudoun in July 2025
- Most planned data center projects received "significantly reduced" power allocations through early 2026
- Dominion raised its 5-year capital plan 16% to **$50.1 billion** — with $17 billion specifically for data center infrastructure
- A proposed **$1 billion super high-voltage transmission line** and **1,000 MW gas plant** are in the pipeline

### The Water Squeeze

- Data centers use ~4 million gallons/day on average in the DC metro area
- Peak summer usage hits **15 million gallons/day** — nearly 4x the average
- Summer consumptive use reaches **12% of total Potomac Basin** consumption
- This coincides with lowest river flows and highest competing demand
- The Potomac supplies water for **5 million people**
- Over **100 million sq ft** of additional data center space is planned

### The Money Paradox

- Loudoun County data centers generate **$895M–$1.2B/year** in tax revenue
- They represent **38% of the county's General Fund** and nearly **half of all property tax revenue**
- Each data center costs the county only **$0.04 per $1 of revenue** (vs. $0.25 for typical businesses)
- This revenue has enabled the **lowest residential property tax rate in Northern Virginia**
- Loudoun has **cut residential tax rates every year for a decade** thanks to data center revenue
- The tension: communities want the tax revenue but not the substations, transmission lines, and gas plants that serve them

### The Carbon Question

- Virginia's electricity is ~51% natural gas, ~30% nuclear, ~8% renewables
- Every new MW of data center demand currently relies heavily on fossil gas
- Dominion's Coastal Virginia Offshore Wind project (2.6 GW) is framed as data center infrastructure
- The gap between corporate "100% renewable" pledges and the actual grid mix is significant

---

## Visualization Deep Dives

### 1. The Demand Explosion (Animated Area Chart)

**Best D3 approach:** `d3.area()` with `d3.transition()` — an animated stacked area chart showing data center demand as a growing share of total Virginia electricity.

- X-axis: 2015 → 2035 (projections dashed)
- Y-axis: Gigawatts
- Layers: Data center demand (red/amber), all other Virginia demand (gray)
- Annotation callouts at key inflection points (2021 boom, 2025 mega-campus era)
- A draggable scrubber lets users move through time
- Counters show: "Equivalent to powering X million homes"

### 2. The Facility Map (Force-Directed Geographic Plot)

**Best D3 approach:** `d3-geo` with `d3-force` for collision avoidance on dense clusters.

- Base map: NOVA counties (Loudoun, Prince William, Fairfax, plus surrounding)
- Each data center is a circle, area proportional to MW capacity
- Color-coded by operator: AWS (orange), Microsoft (blue), Google (green/red/yellow/blue), Meta (blue), Equinix (red), QTS/Digital Realty (purple), others (gray)
- Click a facility for details: capacity, year opened, cooling type
- Toggle layers: operational / under construction / planned
- Heatmap overlay option: energy density per square mile

### 3. The Grid Stress Dashboard (Radial Gauges)

**Best D3 approach:** `d3.arc()` for radial progress gauges.

- Central gauge: Total demand vs. total generation capacity (the red zone)
- Surrounding gauges: Substation utilization by zone (Eastern Loudoun, Western Loudoun, Prince William, etc.)
- Animated fill as the user scrubs through time
- Color transitions from green → yellow → red as utilization climbs
- Warning indicators when substations hit capacity

### 4. The Household Equivalence (Isotype Chart)

**Best D3 approach:** Pictogram grid using `d3.symbol()` or custom SVG icons.

- One house icon = 10,000 homes
- One data center icon = 1 facility
- Side-by-side comparison: "This one data center uses as much power as all these homes"
- Animated: icons light up as you increase the MW slider
- Puts abstract megawatt numbers into human-scale terms

### 5. Energy Source Sankey (Flow Diagram)

**Best D3 approach:** `d3-sankey` plugin for flow visualization.

- Left nodes: Energy sources (natural gas, nuclear, coal, solar, wind, offshore wind)
- Middle nodes: Dominion Energy grid
- Right nodes: Consumers (data centers, residential, commercial, industrial)
- Flow width proportional to energy volume
- Color: fossil sources warm (red/amber), renewables cool (green/blue)
- Shows how data centers are the dominant consumer pulling from the gas-heavy mix

### 6. The Water Crunch (Calendar Heatmap)

**Best D3 approach:** Calendar heatmap grid (like GitHub contribution graph but for water).

- Each cell = 1 day
- Color intensity = data center water consumption as % of Potomac consumptive capacity
- Red cells in July/August when usage peaks and river flow drops
- Overlay: river flow line chart showing the inverse relationship
- Annotations for drought years and critical low-flow events

### 7. Tax Revenue vs. Community Cost (Diverging Bar)

**Best D3 approach:** Horizontal diverging bar chart with `d3.scaleBand()`.

- Left side (green): Revenue generated — property tax, personal property tax, business tax
- Right side (red): Costs imposed — grid infrastructure, water infrastructure, road wear, noise/visual impact
- Center line = breakeven
- Shows the massive asymmetry: data centers generate 25x more revenue than they cost
- But also: externalized costs (carbon, water stress, transmission line opposition) not captured in county budgets

### 8. The Connection Queue (Timeline Gantt)

**Best D3 approach:** Horizontal bar/Gantt chart with `d3.scaleTime()`.

- Each row = a data center project in the connection queue
- Bar length = time from request to expected connection
- Color = status (approved, pending, constrained, paused)
- Shows the growing backlog: projects requested in 2025 won't get power until 2028-2030
- Sort by: date requested, capacity size, county

### 9. County Comparison (Small Multiples)

**Best D3 approach:** Small multiples using shared scales across `d3-geo` mini-maps.

- Grid of 4-6 county maps: Loudoun, Prince William, Fairfax, Henrico, Mecklenburg
- Each shows: facility density, total MW, growth rate, available capacity
- Trend sparklines beneath each map
- Reveals: growth shifting from saturated Loudoun to Prince William and beyond

---

## Tech Stack

| Layer | Tech | Why |
|---|---|---|
| **Charts & maps** | D3.js v7 | Full control over every visualization type needed |
| **Geographic data** | TopoJSON / GeoJSON | County-level boundaries for NOVA region |
| **Sankey diagrams** | d3-sankey | Energy flow visualization |
| **Bundler** | Vite | Fast dev server with HMR |
| **Language** | TypeScript | Type safety across complex data schemas |
| **Styling** | CSS (vanilla) | Clean, minimal — data speaks for itself |
| **Data** | Static JSON + CSV | Curated from Dominion filings, JLARC reports, county budgets, ICPRB water data |
| **Scrollytelling** | Intersection Observer + D3 transitions | Guided narrative that triggers visualizations as you scroll |

---

## Project Structure

```
nova-dc-energy/
├── README.md                   ← you are here
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
├── src/
│   ├── main.ts                 ← entry point + scroll controller
│   ├── charts/
│   │   ├── demand-timeline.ts  ← animated area chart
│   │   ├── facility-map.ts     ← geographic dot map
│   │   ├── grid-stress.ts      ← radial gauge dashboard
│   │   ├── household-equiv.ts  ← isotype pictogram
│   │   ├── energy-sankey.ts    ← Sankey flow diagram
│   │   ├── water-heatmap.ts    ← calendar heatmap
│   │   ├── tax-revenue.ts      ← diverging bar chart
│   │   ├── connection-queue.ts ← Gantt timeline
│   │   ├── county-compare.ts   ← small multiples
│   │   ├── carbon-bubbles.ts   ← emissions bubble chart
│   │   └── company-treemap.ts  ← operator footprint
│   ├── ui/
│   │   ├── tooltip.ts          ← hover info panels
│   │   ├── annotations.ts      ← callout labels
│   │   └── nav.ts              ← section navigation
│   ├── scroll/
│   │   ├── observer.ts         ← Intersection Observer triggers
│   │   └── transitions.ts      ← enter/exit animations
│   ├── types.ts                ← shared TypeScript interfaces
│   └── style.css               ← all styles
├── data/
│   ├── geo/
│   │   └── nova-counties.topojson
│   ├── demand.json             ← energy demand time series
│   ├── facilities.json         ← data center locations + specs
│   ├── energy-mix.json         ← generation by source
│   ├── water.json              ← monthly water consumption
│   ├── financial.json          ← tax revenue and costs
│   ├── queue.json              ← connection pipeline
│   └── companies.json          ← operator capacity breakdown
└── scripts/
    └── prepare-data.ts         ← data cleaning/transformation
```

---

## Narrative Structure (Scrollytelling)

The page is a single scrollable narrative with visualizations that animate into view as the reader progresses. Each section builds on the last.

### Section 1: "Welcome to Data Center Alley"
- Full-bleed aerial photo or satellite view of Ashburn
- Animated counter: facilities appearing one by one on the map
- Hook stat: "This zip code routes more internet traffic than anywhere on Earth"

### Section 2: "The Power Hungry Cloud"
- Demand timeline animates from 2015 to present
- Household equivalence builds up alongside it
- Key callout: "By 2024, data centers consumed 24% of all electricity sold in Virginia"

### Section 3: "Where Does the Power Come From?"
- Energy Sankey fades in
- Shows the heavy natural gas dependency
- Callout: corporate "100% renewable" pledges vs. actual grid reality

### Section 4: "The Grid Is Hitting Its Ceiling"
- Grid stress gauges fill up in real time
- Connection queue Gantt chart scrolls into view
- Annotation: Dominion paused connections in Loudoun, July 2025

### Section 5: "The Water Nobody Talks About"
- Calendar heatmap renders month by month
- Summer cells glow red
- Potomac flow line drops as data center usage spikes
- "12% of all consumptive water use in the basin — in summer, when there's the least to go around"

### Section 6: "Follow the Money"
- Tax revenue bars extend right (green, massive)
- Cost bars extend left (red, tiny)
- "Data centers generate $0.96 for every $0.04 they cost Loudoun County"
- But then: externalized costs appear as a separate layer

### Section 7: "Who's Using All This Power?"
- Company treemap zooms in
- AWS dominates (100+ facilities)
- Interactive: click to see individual campuses

### Section 8: "What Happens Next?"
- Projection timeline extends to 2035
- 47 GW pipeline visualized against current 22 GW generation
- Three scenarios: business as usual / accelerated renewables / demand moderation
- Final stat: "The cloud isn't weightless. It's right here, and it's growing."

---

## Design Principles

1. **Narrative first** — this is a story, not a dashboard. Every chart serves the argument.
2. **Comparisons make it real** — always translate MW into homes, gallons into swimming pools, tons into car-equivalents.
3. **Honest complexity** — data centers bring real economic benefits. Show the trade-offs, not a one-sided take.
4. **Progressive disclosure** — start simple, let users drill into detail on demand.
5. **Source everything** — every number links to a Dominion filing, JLARC report, ICPRB study, or county budget document.
6. **Accessible** — high contrast, screen-reader-friendly labels, keyboard-navigable charts.

---

## Color Palette

| Element | Color | Hex |
|---|---|---|
| Background | White / very light gray | `#f8fafc` |
| Primary text | Charcoal | `#1e293b` |
| Secondary text | Slate | `#64748b` |
| Data center demand | Amber/red | `#dc2626` |
| Other demand | Cool gray | `#94a3b8` |
| AWS | Orange | `#ff9900` |
| Microsoft | Blue | `#00a4ef` |
| Google | Multi | `#4285f4` |
| Meta | Blue | `#0668e1` |
| Natural gas | Warm red | `#ef4444` |
| Nuclear | Purple | `#8b5cf6` |
| Renewables | Green | `#22c55e` |
| Water stress (low) | Light blue | `#bfdbfe` |
| Water stress (high) | Deep red | `#991b1b` |
| Revenue (positive) | Green | `#16a34a` |
| Cost (negative) | Red | `#dc2626` |
| Grid safe zone | Green | `#22c55e` |
| Grid warning | Amber | `#f59e0b` |
| Grid critical | Red | `#ef4444` |

---

## Data Sources

| Source | What It Provides | URL |
|---|---|---|
| Dominion Energy IRP filings | Demand forecasts, generation capacity, capital plans | dominionenergy.com |
| JLARC (Joint Legislative Audit & Review Commission) | "Data Centers in Virginia" report (2024), comprehensive stats | jlarc.virginia.gov |
| Loudoun County Budget Office | FY2026 budget, data center tax revenue breakdowns | loudoun.gov |
| ICPRB (Interstate Commission on the Potomac River Basin) | Data center water use study, Potomac flow data | potomacriver.org |
| EIA (Energy Information Administration) | Virginia electricity generation by source | eia.gov |
| IEA (International Energy Agency) | Global data center energy context | iea.org |
| DC Byte / DatacenterHawk | Facility inventory, capacity data, market reports | dcbyte.com, datacenterhawk.com |
| Dgtl Infra | Operator-specific facility data (AWS, Microsoft, etc.) | dgtlinfra.com |
| VPM / Bay Journal | Investigative reporting on community and environmental impact | vpm.org, bayjournal.com |
| Natural Earth / US Census TIGER | Geographic boundaries for county maps | naturalearthdata.com, census.gov |

---

## Getting Started

```bash
# 1. Set up the project
npm create vite@latest nova-dc-energy -- --template vanilla-ts
cd nova-dc-energy
npm install d3 topojson-client d3-sankey
npm install -D @types/d3 @types/topojson-client

# 2. Download county boundaries
# Virginia county-level TopoJSON from US Census TIGER/Line
# Filter to: Loudoun (51107), Prince William (51153), Fairfax (51059)
# Save to data/geo/

# 3. Start dev server
npm run dev
# → http://localhost:5173

# 4. Begin with Section 1: render the facility map, then layer on the narrative
```

---

## Feature Roadmap

### Phase 1: Foundation + Facility Map (Week 1)
- [ ] Set up Vite + TypeScript + D3 project
- [ ] Load NOVA county TopoJSON boundaries
- [ ] Render base map centered on Loudoun/Prince William
- [ ] Plot data center locations sized by capacity
- [ ] Color-code by operator
- [ ] Tooltip on hover: facility name, capacity, operator, year
- [ ] Basic scrollytelling scaffold with section triggers

### Phase 2: Demand Timeline + Grid Stress (Week 2)
- [ ] Animated area chart: data center demand 2015–2035
- [ ] Household equivalence isotype chart
- [ ] Grid stress radial gauges
- [ ] Connection queue Gantt chart
- [ ] Link timeline scrubber to map (show facilities appearing over time)

### Phase 3: Energy + Water + Carbon (Week 3)
- [ ] Energy source Sankey diagram
- [ ] Water consumption calendar heatmap
- [ ] Carbon emissions bubble chart
- [ ] Seasonal Potomac flow overlay
- [ ] Animate transitions as user scrolls through each section

### Phase 4: Economics + Polish (Week 4)
- [ ] Tax revenue diverging bar chart
- [ ] Company treemap
- [ ] County comparison small multiples
- [ ] Full scrollytelling narrative with annotations
- [ ] Mobile-responsive layout
- [ ] Accessibility audit (ARIA labels, keyboard nav, high contrast)
- [ ] Source citation panel for every data point

---

## Deployment (Vercel)

The project is configured for one-click deployment to Vercel.

### Option 1: Deploy via Vercel Dashboard

1. **Push to GitHub** (if not already):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/nova-data-center-energy.git
   git push -u origin main
   ```

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com) and sign in
   - Click **Add New** → **Project**
   - Import your GitHub repository
   - Vercel auto-detects Vite; no config changes needed
   - Click **Deploy**

3. **Get your URL** — e.g. `https://nova-data-center-energy-xxx.vercel.app`

### Option 2: Deploy via Vercel CLI

```bash
npm i -g vercel
cd "NOVA Data Center Energy Usage"
vercel
```

Follow the prompts. Your live URL will be printed after deployment.

### Add to Portfolio

Once deployed, add the live URL to your portfolio project page (`nova-data-center-energy.md`):

```yaml
legacyUrl: https://your-vercel-url.vercel.app
# or in your Live Projects section
```
