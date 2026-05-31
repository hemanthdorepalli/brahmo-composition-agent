# BRAHMO Composition Agent
### Healthcare AI Context Assembly System

---

## What This Does

BRAHMO is an AI assistant for doctors in hospitals.
Before a doctor types anything, this system automatically
assembles relevant hospital knowledge into a structured
context string and injects it into the AI session.

The doctor selects a patient. The system fetches relevant
rules, protocols, and patient facts from the database,
compresses them to fit under a 4000 token limit, and
injects them into the AI before the doctor types anything.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI + Python 3.12 |
| Database | Supabase (PostgreSQL) |
| AI Chat | Groq (llama-3.3-70b-versatile) |
| Frontend | Next.js + Tailwind CSS + TypeScript |
| Token Counting | Character-based approximation |

---

## Project Structure
brahmo-composition-agent/
├── README.md
├── data_sources.md
├── .gitignore
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── composition/
│   │   ├── token_counter.py
│   │   ├── block_assembler.py
│   │   ├── compressor.py
│   │   ├── budget_fitter.py
│   │   └── context_builder.py
│   └── models/
│       └── candidate.py
└── frontend/
└── src/
└── app/
└── page.tsx

---

## Setup Instructions

### Prerequisites

- Python 3.11+
- Node.js v18+
- Git
- Supabase account (free)
- Groq API key (free)

---

### 1. Clone Repository

```bash
git clone https://github.com/hemanthdorepalli/brahmo-composition-agent.git
cd brahmo-composition-agent
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv


# Activate — Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

---

### 3. Environment Variables

```bash
cp .env.example .env
```


### 4. Supabase Database Setup

1. Go to supabase.com
2. Create project: "brahmo-composition"
3. Go to SQL Editor
4. Run schema SQL — creates all tables
5. Run seed SQL — loads 27 candidate nodes

Verify setup:
```sql
SELECT COUNT(*) FROM candidate_nodes; -- 27
SELECT COUNT(*) FROM users;           -- 2
SELECT COUNT(*) FROM patients;        -- 2
```

---

### 5. Run Backend

```bash
cd backend
uvicorn main:app --reload
```

- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

### 6. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:3000

---

## How It Works

Doctor selects doctor + patient in UI
↓
Click "Compose Context"
↓
POST /compose called
↓
27 nodes fetched from Supabase
↓
Initial compression assigned by distance:
Distance 0-1 → FULL
Distance 2   → COMPRESSED
Distance 3+  → CONSTRAINT_ONLY
CONSTRAINT   → always FULL
↓
Nodes sorted into 8 fixed blocks
↓
Token budget checked (3 sources):
System prompt + Context + User reserve
↓
Iterative compression if over budget:
Find lowest injection_weight non-CONSTRAINT node
Compress one level down
Recalculate total
Repeat until under budget
↓
Final context string assembled
↓
Frontend shows token bar, blocks, node cards
↓
Doctor types question → POST /chat
↓
Context injected as system prompt to Groq
↓
Streaming AI response returned

---

## 8-Block Structure

| Block | Label | Content | Compression |
|-------|-------|---------|-------------|
| 1 | Role Frame | Doctor + patient info | Auto-generated |
| 2 | Global Constraints | Zone 2 CONSTRAINTs | Always FULL |
| 3 | Recent Decisions | DECISION nodes | Distance-weighted |
| 4 | Active Constraints | Zone 1 CONSTRAINTs | Always FULL |
| 5 | Session Context | FACTs + ANTI_PATTERNs | Compressed/Omitted |
| 6 | Open Questions | Empty in v0.1 | — |
| 7 | Stale Flags | REVIEW_REQUIRED nodes | Only if exists |
| 8 | Session Boundaries | CAPTURE instruction | Auto-generated |

---

## Compression Levels

| Level | Tokens | When Used |
|-------|--------|-----------|
| FULL | ~150 tokens | Distance 0-1, all CONSTRAINTs |
| COMPRESSED | ~50 tokens | Distance 2 |
| CONSTRAINT_ONLY | ~20 tokens | Distance 3+ |
| OMIT | 0 tokens | When budget very tight |

CONSTRAINT nodes are NEVER compressed or omitted.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Health check |
| GET | /users | Get all users |
| GET | /patients | Get all patients |
| POST | /compose | Compose context |
| POST | /chat | Chat with AI |

---

## Demo Scenarios

**Scenario 1 — Budget 4000 (default)**
- All 27 nodes included
- 0 compression passes
- 6 constraints protected

**Scenario 2 — Budget 2000**
- 21 nodes omitted
- 39 compression passes
- 6 constraints still FULL — never touched

**Scenario 3 — Nurse Priya + Mrs. Padma**
- Different role context
- Different patient data injected

---

## Key Design Decisions

1. **3-source token counting** — system prompt +
   context + user reserve counted together

2. **CONSTRAINT protection** — safety rules can
   never be compressed or omitted regardless of
   token pressure

3. **Dual importance scoring** — retrieval weight
   (include in candidate set?) separate from
   injection weight (how much space?)

4. **Distance-weighted compression** — nodes
   closer to current patient get more token space

5. **Iterative budget fitting** — compression loop
   runs until total is under budget, always
   targeting lowest injection weight node first

---

## Candidate Node Types

| Type | Description | Protected? |
|------|-------------|-----------|
| CONSTRAINT | Safety rule — never break | YES — always FULL |
| DECISION | Hospital best practice | No |
| ANTI_PATTERN | Things never to do | No |
| FACT | Background information | No |

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| SUPABASE_URL | Supabase project URL | required |
| SUPABASE_KEY | Supabase anon key | required |
| TOKEN_BUDGET | Max token budget | 4000 |
| SYSTEM_PROMPT_RESERVE | System prompt reserve | 800 |
| USER_MESSAGE_RESERVE | User message reserve | 200 |
| GROQ_API_KEY | Groq API key | required |

---

## Submission

- Git Repository: github.com/yourusername/brahmo-composition-agent
- Demo Video: [Loom link]
- Assessment: Token Budget Compression — BRAHMO
- Submitted to: rohitha@astroum.ai
README

