**DocStream — AI-Powered Data Catalog & Governance Platform**
DocStream--is an enterprise metadata platform designed to centralize database discovery, governance, lineage, and AI-driven data exploration. Instead of requiring engineers and analysts to write raw SQL queries or connect directly to production databases to understand schemas, DocStream provides a searchable catalog, automated lineage, PII detection, and conversational AI interactions.

---

## Key Modules & Core Features

* **Database Crawler & Management:** Register production databases (PostgreSQL, MySQL, SQL Server) to automatically extract metadata, schemas, table metrics, and row counts.
* **Metadata Catalog:** Rich profiles for every dataset complete with owners, tags, row counts, PII flags, and quality scores.
* **AI-Powered Search & Natural Language Assistant:** Query metadata in plain English to find datasets, identify PII, locate unowned tables, or analyze schema dependencies.
* **Data Lineage:** Interactive visual mapping tracing upstream and downstream data flows across tables and executive dashboards.
* **Governance & PII Detection:** Automated scanning to detect sensitive columns (email, passwords, financial records) and track data ownership, retention, and stewardship policies.
* **Metadata Analytics & Observability:** Track overall database metrics, growth, PII distribution, and schema drift over time.
* **PDF Report Engine:** Generate compliance-ready audit reports, dataset profiles, and governance documentation.
* **REST APIs for AI Agents:** Expose structured metadata endpoints allowing external LLM agents to safely inspect database schemas without direct DB connection access.

---

## Tech Stack

### Frontend
* **Framework:** React.js (Vite)
* **Styling & UI:** Modern component architecture, interactive data tables, and lineage visualization

### Backend
* **Runtime/Server:** Node.js, Express.js
* **Authentication:** JWT-based user security
* **AI Integration:** LLM integration via REST endpoints for natural language schema querying

### Database
* **Primary Store:** PostgreSQL (Metadata store, migrations, and seed management)

---

## Project Architecture

docstream-datahub/
├── backend/            # Express REST API, services, and AI agent routes
│   └── src/
│       ├── middleware/  # JWT auth & validation
│       ├── routes/      # Data catalog, search, and lineage APIs
│       ├── services/    # DB crawler, PII scanner, and AI integrations
│       └── templates/   # PDF report generation templates
├── database/           # Database setup and migrations
│   ├── migrations/     # PostgreSQL schema migrations
│   └── seeds/          # Sample seed data for metadata testing
└── frontend/           # React single-page application
├── src/            # Components, UI views, and state management
└── index.html      # Vite entry point


---

## Quickstart & Local Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/RAMBIM003/docstream-datahub.git](https://github.com/RAMBIM003/docstream-datahub.git)
cd docstream-datahub
**2. Backend Setup**
Bash
cd backend
npm install
# Configure your environment variables (.env)
npm start
**3. Frontend Setup**
Bash
cd ../frontend
npm install
npm run dev
**4. Database Setup**
Execute migrations and seed data in the /database directory to initialize the PostgreSQL metadata tables.

**API & AI Integration**
DocStream exposes structured REST endpoints enabling AI agents to query metadata safely:

GET /api/search?q={term} — Search datasets, columns, and tags.
GET /api/dataset/:id — Retrieve table profiles, schema definitions, and ownership.
GET /api/lineage/:id — Fetch upstream/downstream dependency graphs.

GET /api/pii — Return all automatically detected sensitive columns.

POST /api/ask — Natural language interface for database metadata queries.
