# Build Spec: Space Operations Watch Floor Dashboard Prototype (Single Webpage)

## Goal
Create a **prototype dashboard** for a **Space Operations Watch Floor**. It is a **single-page web app** with **dummy data**, built as **three separate files**:
- `index.html`
- `styles.css`
- `app.js`

No frameworks. Plain HTML/CSS/JS only. No build tools. Must run by opening `index.html` in a browser.

The dashboard is optimized for the **daily commander debrief** and **subsequent tasking**. It must present, in this order:
1) Space Weather  
2) System Status (space + ground)  
3) CCIR / SSR / RFI status  
4) Recent Events  
5) Current Ongoing Operations Support  

It must also provide a **one-click “Generate Morning Brief”** output based on what is on-screen.

---

## UX Requirements (High Level)
- Clean, modern, professional look suitable for a defense operations context.
- Fast scanability and clear prioritization.
- Use a **top banner** with overall posture and time.
- Use **cards** for each major section.
- Provide **status badges** (Nominal / Elevated / Severe, etc.) using consistent styling.
- Provide a **“Last Updated”** timestamp and a **Refresh** button that re-generates dummy data.

---

## Layout Requirements
### Header (sticky)
- Title: “Space Operations Watch Floor Dashboard”
- Current time (local)
- “Last Updated” timestamp
- Buttons:
  - `Refresh Data`
  - `Generate Morning Brief`

### Main Content (two-column grid on desktop, one-column on mobile)
Left column:
- Space Weather (card)
- System Status (card)
- CCIR / SSR / RFI Status (card)

Right column:
- Recent Events (card)
- Current Ongoing Operations Support (card)
- Morning Brief Output (card, collapsible or always visible)

---

## Data Model (Dummy Data)
Implement dummy data generation in `app.js` with a single state object, e.g.:
```js
const state = { spaceWeather: {...}, systems: {...}, requests: {...}, events: [...], opsSupport: {...} };

1) Space Weather (dummy data)

Fields:

overallStatus: one of Nominal | Elevated | Severe

flareActivity: e.g., Low | Moderate | High

geomagneticIndex: label + numeric (e.g., “Kp 4”)

impactAssessment: short sentence (e.g., “Minor comms degradation possible at high latitudes”)

horizon: short horizon string (e.g., “Next 24–72 hours: stable”)

2) System Status (dummy data)

Two subsections:

Space Segment (our satellites)
List 3–6 satellites with:

name (e.g., “SAPPHIRE”, “NEOSAT-1”, “SofS2 Demo”)

status: Nominal | Degraded | Out of Service

note (short)

lastContact (timestamp-like string)

Ground Segment (stations)
List 3–6 ground stations with:

name (e.g., “Abbotsford Antenna”, “Ottawa Uplink”, “Backup Site”)

status: Operational | Degraded | Down

note

3) CCIR / SSR / RFI Status (dummy data)

Display three small queues with counts and a table/list each:

CCIRs
Each item:

id (e.g., “CCIR-03”)

title

severity High | Medium | Low

status Active | Monitoring | Resolved

timeOpened

SSRs
Each item:

id (e.g., “SSR-118”)

requester (e.g., “CJOC”, “CFINTCOM”, “Allied Partner”)

category (e.g., “Conjunction Assessment”, “Re-entry”, “SDA Query”)

timeDue

feasibility Supported | Constrained | Not Supported

requiresCommanderDecision boolean

RFIs
Each item:

id

requester

topic

timeDue

status New | In Work | Sent

Include filtering toggles:

“Show time-sensitive only”

“Show items requiring commander decision”

4) Recent Events (dummy data)

Events since last brief:
Each event:

type Launch | Re-entry | Maneuver | Conjunction | Anomaly

title (short)

time (relative like “06:12”)

impact No Impact | Monitor | Action Required

summary sentence

Add sorting:

default sort = Action Required first, then Monitor, then No Impact

5) Current Ongoing Operations Support (dummy data)

Fields:

overallLoad: Normal | Elevated | Surge

activeSupportMissions: list of active operations being supported (3–6)

externalStakeholders: list (CJOC, CFJOC, USSPACECOM, etc.)

constraintsRisks: list of 2–5 bullet risks/constraints

focusToday: short “what we’re watching” line

Brief Generator Output

When “Generate Morning Brief” is clicked:

Produce a formatted briefing text in the Morning Brief card, using the same sequence:

Space Weather

System Status

CCIR/SSR/RFI status (highlights + decision asks)

Recent Events (top 5)

Ongoing Ops Support (load + constraints)

Include a “Copy to Clipboard” button.

Interaction Requirements

Refresh Data regenerates dummy data and updates all UI.

Clicking any row/item opens a detail modal showing all fields + a longer narrative (dummy).

Status badges should visually differ (CSS classes).

All content must be safe to run offline (no external dependencies).

Styling Requirements (styles.css)

Use CSS variables for theme (background, text, accent, danger, warning).

Use a modern font stack (system fonts).

Cards with subtle borders and spacing.

Tables/lists readable and consistent.

Responsive layout: two columns on wide screens, one column on narrow.

Provide visual hierarchy (H1/H2, small caps labels, badge chips).

File-by-File Requirements
index.html

Includes semantic structure: header, main, sections.

Links styles.css and app.js.

Containers with IDs for JS rendering:

space-weather

system-status

requests-status

recent-events

ops-support

morning-brief

Modal container (hidden by default).

styles.css

Implements layout/grid, cards, badges, tables, modal, buttons.

Must look professional and readable.

app.js

Contains:

Dummy data generator functions (random but plausible).

render() function to update DOM.

Modal open/close logic.

Brief generator logic.

Clipboard copy logic.

Auto-update current time in header every second.

lastUpdated set on refresh.

Acceptance Criteria

Opening index.html shows a complete dashboard with plausible dummy data.

Refresh updates data and “Last Updated”.

Generate Morning Brief creates a coherent brief and can be copied.

Modal works for items across all sections.

Responsive layout works on mobile width.

No console errors.

Deliverables

Provide final code for:

index.html

styles.css

app.js

All code must be complete and runnable offline.