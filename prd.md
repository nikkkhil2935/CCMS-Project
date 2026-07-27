\# Product Requirements Document

\# AIVOA – AI-Powered Customer Complaint Management System

\## Pharmaceutical QMS Module



\*\*Version:\*\* 1.0.0  

\*\*Author:\*\* Nikhil Mahendra Patil  

\*\*Assignment:\*\* AIVOA Round 1 – AI Product Engineer (Intern)  

\*\*Date:\*\* July 2026  

\*\*Status:\*\* Draft → Ready for Implementation



\---



\## Table of Contents



1\. \[Executive Summary](#1-executive-summary)

2\. \[Domain Research — Pharmaceutical QMS Context](#2-domain-research--pharmaceutical-qms-context)

3\. \[Product Vision \& Goals](#3-product-vision--goals)

4\. \[User Personas](#4-user-personas)

5\. \[System Architecture Overview](#5-system-architecture-overview)

6\. \[Technology Stack (Mandatory + Extended)](#6-technology-stack-mandatory--extended)

7\. \[Database Schema](#7-database-schema)

8\. \[Backend API Specification](#8-backend-api-specification)

9\. \[LangGraph AI Agent Design](#9-langgraph-ai-agent-design)

10\. \[Frontend Specification](#10-frontend-specification)

11\. \[UI/UX Design System](#11-uiux-design-system)

12\. \[Core Feature Specifications](#12-core-feature-specifications)

13\. \[Bonus AI Features](#13-bonus-ai-features)

14\. \[Data Models \& Interfaces](#14-data-models--interfaces)

15\. \[End-to-End Workflow](#15-end-to-end-workflow)

16\. \[Sample Data \& Demo Assets](#16-sample-data--demo-assets)

17\. \[Error Handling \& Edge Cases](#17-error-handling--edge-cases)

18\. \[Project Structure](#18-project-structure)

19\. \[Environment Configuration](#19-environment-configuration)

20\. \[Testing Strategy](#20-testing-strategy)

21\. \[Submission Checklist](#21-submission-checklist)



\---



\## 1. Executive Summary



AIVOA's Customer Complaint Management System (CCMS) is a pharmaceutical-grade AI co-pilot application that transforms how quality teams log, triage, and assess customer complaints. Instead of manual form entry, a conversational AI agent interprets natural-language prompts and uploaded documents (PDFs, emails, images), extracts structured complaint data, and simultaneously populates a regulation-aligned Log Complaint Form \*\*and\*\* an AI Risk Assessment panel — all in a single interaction.



The core interaction constraint (from the demo): \*\*the left form is never filled by the user directly.\*\* Every field update is driven by the AI assistant on the right. This is the primary differentiator from a standard CRUD application and the primary engineering challenge.



\---



\## 2. Domain Research — Pharmaceutical QMS Context



\### 2.1 What is a QMS in Pharma?



A Quality Management System (QMS) in pharmaceutical manufacturing is a structured framework of policies, processes, and procedures that ensures products consistently meet regulatory standards (FDA 21 CFR Part 211, EU GMP Annex 15, ICH Q10). For both Active Pharmaceutical Ingredient (API) and Finished Dosage Form (FDF) manufacturers, the QMS is not optional — it is a regulatory requirement for market authorization.



\### 2.2 The Customer Complaint Module



The Customer Complaint module is one of the most critical sections of a pharma QMS. Regulators (FDA, EMA) treat complaint handling as a direct indicator of a manufacturer's quality culture.



\*\*Regulatory Requirements:\*\*

\- FDA 21 CFR 211.198: Written procedures for complaint handling, investigation timelines, and reporting of potential drug product defects.

\- EU GMP Chapter 8: All complaints must be recorded with full product traceability (batch, strength, expiry).

\- ICH Q10: Complaints must trigger CAPA (Corrective and Preventive Action) workflows where applicable.



\*\*Standard Complaint Data Captured:\*\*

| Field | Regulatory Basis |

|---|---|

| Product Name (INN + dosage form) | Traceability |

| Product Strength / Grade | Batch traceability |

| Batch / Lot Number | Core regulatory requirement |

| Manufacturing Date | Shelf-life calculation |

| Expiry Date | Recall scope |

| Complaint Category | FDA classification guidance |

| Affected Quantity | Recall scope determination |

| Customer / Reporter Name | Regulatory chain of custody |

| Date Complaint Received | Investigation timeline clock |

| Severity Classification | Risk-based prioritization |

| Initial Assessment | QA decision support |



\### 2.3 Complaint Categories in Pharma



\- \*\*Critical:\*\* Sterility failure, wrong product/labeling, contamination — immediate escalation

\- \*\*Major:\*\* Physical defect (discoloration, particles), potency issues, packaging integrity failure

\- \*\*Minor:\*\* Cosmetic defects, label legibility, customer preference



\### 2.4 Why AI in CCMS?



Manual complaint entry is error-prone and slow. A QA officer receiving a complaint email or PDF must re-type information across multiple systems. AI extraction with risk pre-classification:

\- Reduces data entry errors

\- Accelerates time-to-investigation

\- Ensures consistency in severity scoring

\- Flags potential recall triggers automatically



\---



\## 3. Product Vision \& Goals



\### 3.1 Vision Statement



\*"Give every pharmaceutical QA team an AI co-pilot that converts any complaint input — a sentence, a PDF, an email — into a fully structured, risk-assessed complaint record in seconds."\*



\### 3.2 Product Goals



| Goal | Success Metric |

|---|---|

| Zero manual form entry by user | 100% of fields populated via AI |

| Accurate field extraction from natural language | ≥ 90% field accuracy on demo inputs |

| Document parsing (PDF/email) | Successful extraction from sample docs |

| Real-time form update | < 2s latency from AI response to form update |

| Risk assessment alongside extraction | Risk panel populated in every interaction |

| Complaint editability via natural language | Edit tool updates correct fields without losing others |



\### 3.3 Non-Goals (v1.0)



\- Full regulatory submission workflow

\- CAPA lifecycle management (beyond recommendation)

\- Multi-tenant organization management

\- Production-grade OCR (basic extraction is sufficient)

\- Email server integration (file upload is sufficient for demo)



\---



\## 4. User Personas



\### Primary: QA Officer / Complaint Handler

\- Receives complaints from customers, distributors, hospitals

\- Needs to log complaints quickly and accurately

\- Works under regulatory timelines (FDA requires investigation within 30 days)

\- Not necessarily technical — needs a natural-language interface



\### Secondary: QA Manager

\- Reviews logged complaints and AI risk assessments

\- Approves CAPA recommendations

\- Uses dashboard to monitor complaint trends



\---



\## 5. System Architecture Overview



```

┌─────────────────────────────────────────────────────────────────────┐

│                        FRONTEND (React + Redux)                     │

│                                                                     │

│  ┌──────────────────────────┐    ┌───────────────────────────────┐  │

│  │  Log Complaint Form      │    │  AIVOA Co-Pilot (AI Chat)     │  │

│  │  (Read-only to user)     │◄───│  Natural Language Interface   │  │

│  │                          │    │  File Upload (PDF/Email)      │  │

│  └──────────────────────────┘    └───────────────┬───────────────┘  │

└────────────────────────────────────────────────┬─┘──────────────────┘

&#x20;                                                │ REST / SSE

┌───────────────────────────────────────────────▼────────────────────┐

│                     BACKEND (FastAPI + Python)                      │

│                                                                     │

│  ┌─────────────────┐  ┌──────────────┐  ┌────────────────────────┐ │

│  │  /api/complaint │  │  /api/chat   │  │  /api/upload-document  │ │

│  │  CRUD Endpoints │  │  AI Chat     │  │  PDF/Email Parsing     │ │

│  └────────┬────────┘  └──────┬───────┘  └────────────┬───────────┘ │

│           │                  │                        │             │

│  ┌────────▼──────────────────▼────────────────────────▼───────────┐ │

│  │              LangGraph Agent Orchestrator                       │ │

│  │                                                                 │ │

│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │ │

│  │  │ Log Complaint│  │ Edit Complaint│  │ Document Extraction  │  │ │

│  │  │    Tool      │  │    Tool      │  │      Tool            │  │ │

│  │  └──────────────┘  └──────────────┘  └──────────────────────┘  │ │

│  │                                                                 │ │

│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │ │

│  │  │  Completeness│  │ Risk Classify│  │ Duplicate Detection  │  │ │

│  │  │   Checker    │  │    Tool      │  │       Tool           │  │ │

│  │  └──────────────┘  └──────────────┘  └──────────────────────┘  │ │

│  └─────────────────────────────────────┬───────────────────────────┘ │

│                                        │                             │

│  ┌─────────────────────────────────────▼──────────────────────────┐ │

│  │               Groq LLM (gemma2-9b-it / llama-3.3-70b)          │ │

│  └────────────────────────────────────────────────────────────────┘ │

└─────────────────────────────────────────────────────────────────────┘

&#x20;                                       │

┌───────────────────────────────────────▼────────────────────────────┐

│                   Database (PostgreSQL)                             │

│                                                                     │

│  complaints | complaint\_history | chat\_sessions | documents         │

└─────────────────────────────────────────────────────────────────────┘

```



\---



\## 6. Technology Stack (Mandatory + Extended)



\### 6.1 Mandatory Stack



| Layer | Technology | Version | Rationale |

|---|---|---|---|

| Frontend Framework | React | 18.x | Component-based UI, Redux compatible |

| State Management | Redux Toolkit | 2.x | Predictable state for form + chat sync |

| Backend Framework | FastAPI | 0.115.x | Async Python, OpenAPI auto-docs |

| AI Agent Framework | LangGraph | 0.2.x | Stateful multi-tool agent orchestration |

| Primary LLM | Groq `gemma2-9b-it` | latest | Fast inference, structured output |

| Fallback LLM | Groq `llama-3.3-70b-versatile` | latest | Complex reasoning tasks |

| Database | PostgreSQL | 16.x | Relational, ACID compliant |

| Font | Google Inter | Variable | Clean, pharmaceutical-appropriate |



\### 6.2 Extended Stack (Recommended Additions)



| Layer | Technology | Rationale |

|---|---|---|

| Frontend Routing | React Router v6 | SPA navigation |

| HTTP Client | Axios + React Query | API calls + caching |

| UI Components | shadcn/ui + Radix UI | Accessible, unstyled primitives |

| Styling | Tailwind CSS v3 | Utility-first, consistent theming |

| Form State | React Hook Form | Lightweight form management |

| File Upload | react-dropzone | Drag-and-drop PDF/email upload |

| PDF Parsing (Backend) | PyMuPDF (fitz) | Text extraction from PDFs |

| Email Parsing (Backend) | extract-msg / email (stdlib) | .msg / .eml file parsing |

| Database ORM | SQLAlchemy 2.0 (async) | Type-safe DB queries |

| DB Migrations | Alembic | Schema versioning |

| Streaming | Server-Sent Events (SSE) | Real-time AI response streaming |

| Environment | python-dotenv / pydantic-settings | Config management |

| Validation | Pydantic v2 | Data validation across API |

| CORS | FastAPI CORSMiddleware | Frontend-backend communication |

| API Docs | FastAPI Swagger UI | Auto-generated at `/docs` |

| Containerization | Docker + Docker Compose | One-command local setup |

| Package Manager (FE) | pnpm | Faster than npm |

| Linting | ESLint + Prettier (FE), Ruff (BE) | Code quality |



\---



\## 7. Database Schema



\### 7.1 PostgreSQL Tables



```sql

\-- ─────────────────────────────────────────────────

\-- TABLE: complaints

\-- Core complaint record, populated by AI

\-- ─────────────────────────────────────────────────

CREATE TABLE complaints (

&#x20;   id                    UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),

&#x20;   complaint\_number      VARCHAR(20) UNIQUE NOT NULL,  -- Auto-generated: CC-2026-0001



&#x20;   -- Product Identification

&#x20;   product\_name          VARCHAR(255),

&#x20;   product\_strength      VARCHAR(100),        -- e.g., "500 mg", "IP/BP grade"

&#x20;   product\_type          VARCHAR(50),         -- API | FDF

&#x20;   dosage\_form           VARCHAR(100),        -- Capsules | Tablets | Injection | API Powder



&#x20;   -- Batch Traceability (Regulatory Core)

&#x20;   batch\_number          VARCHAR(100),

&#x20;   manufacturing\_date    DATE,

&#x20;   expiry\_date           DATE,

&#x20;   affected\_quantity     VARCHAR(150),        -- e.g., "48 capsules", "50 kg 2 HDPE drums"



&#x20;   -- Complaint Details

&#x20;   complaint\_category    VARCHAR(50),         -- physical\_defect | potency | labeling | contamination | packaging | other

&#x20;   complaint\_description TEXT,

&#x20;   customer\_name         VARCHAR(255),

&#x20;   customer\_type         VARCHAR(100),        -- pharmacy | hospital | distributor | direct\_patient

&#x20;   date\_received         DATE DEFAULT CURRENT\_DATE,

&#x20;   reported\_by           VARCHAR(255),



&#x20;   -- AI Risk Assessment Fields

&#x20;   severity              VARCHAR(20),         -- critical | major | minor

&#x20;   risk\_score            INTEGER,             -- 1-100

&#x20;   recommended\_action    TEXT,

&#x20;   root\_cause\_hypothesis TEXT,

&#x20;   regulatory\_flag       BOOLEAN DEFAULT FALSE,

&#x20;   capa\_recommended      BOOLEAN DEFAULT FALSE,

&#x20;   capa\_suggestion       TEXT,

&#x20;   recall\_risk           VARCHAR(20),         -- high | medium | low | none

&#x20;   completeness\_score    INTEGER,             -- 0-100



&#x20;   -- Metadata

&#x20;   status                VARCHAR(30) DEFAULT 'draft',   -- draft | logged | under\_investigation | closed

&#x20;   source                VARCHAR(20) DEFAULT 'manual',  -- chat | document | manual

&#x20;   source\_document\_id    UUID REFERENCES documents(id),

&#x20;   session\_id            UUID REFERENCES chat\_sessions(id),

&#x20;   created\_at            TIMESTAMPTZ DEFAULT NOW(),

&#x20;   updated\_at            TIMESTAMPTZ DEFAULT NOW()

);



\-- ─────────────────────────────────────────────────

\-- TABLE: complaint\_history

\-- Audit trail for every field change (regulatory requirement)

\-- ─────────────────────────────────────────────────

CREATE TABLE complaint\_history (

&#x20;   id              UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),

&#x20;   complaint\_id    UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,

&#x20;   changed\_by      VARCHAR(50) DEFAULT 'ai\_agent',

&#x20;   change\_type     VARCHAR(30),    -- created | field\_updated | status\_changed

&#x20;   field\_name      VARCHAR(100),

&#x20;   old\_value       TEXT,

&#x20;   new\_value       TEXT,

&#x20;   change\_reason   TEXT,           -- Natural language prompt that triggered change

&#x20;   changed\_at      TIMESTAMPTZ DEFAULT NOW()

);



\-- ─────────────────────────────────────────────────

\-- TABLE: chat\_sessions

\-- Each co-pilot conversation is one session

\-- ─────────────────────────────────────────────────

CREATE TABLE chat\_sessions (

&#x20;   id              UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),

&#x20;   complaint\_id    UUID REFERENCES complaints(id),

&#x20;   messages        JSONB NOT NULL DEFAULT '\[]',   -- \[{role, content, timestamp, tool\_used}]

&#x20;   created\_at      TIMESTAMPTZ DEFAULT NOW(),

&#x20;   updated\_at      TIMESTAMPTZ DEFAULT NOW()

);



\-- ─────────────────────────────────────────────────

\-- TABLE: documents

\-- Uploaded PDFs and emails

\-- ─────────────────────────────────────────────────

CREATE TABLE documents (

&#x20;   id              UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),

&#x20;   filename        VARCHAR(255) NOT NULL,

&#x20;   file\_type       VARCHAR(20),    -- pdf | email | image

&#x20;   file\_path       VARCHAR(500),

&#x20;   extracted\_text  TEXT,

&#x20;   parsed\_fields   JSONB,          -- Raw extraction before AI structuring

&#x20;   uploaded\_at     TIMESTAMPTZ DEFAULT NOW()

);



\-- ─────────────────────────────────────────────────

\-- INDEXES

\-- ─────────────────────────────────────────────────

CREATE INDEX idx\_complaints\_batch       ON complaints(batch\_number);

CREATE INDEX idx\_complaints\_product     ON complaints(product\_name);

CREATE INDEX idx\_complaints\_status      ON complaints(status);

CREATE INDEX idx\_complaints\_severity    ON complaints(severity);

CREATE INDEX idx\_complaints\_created     ON complaints(created\_at DESC);

CREATE INDEX idx\_history\_complaint\_id   ON complaint\_history(complaint\_id);

```



\---



\## 8. Backend API Specification



\### Base URL: `http://localhost:8000/api/v1`



\### 8.1 Chat / AI Interaction Endpoints



\#### `POST /chat/message`

Primary endpoint. Accepts user message + session context, routes through LangGraph agent.



\*\*Request:\*\*

```json

{

&#x20; "session\_id": "uuid | null",

&#x20; "complaint\_id": "uuid | null",

&#x20; "message": "Apollo Pharmacy reported discolored capsules in amoxicillin 500 mg",

&#x20; "stream": true

}

```



\*\*Response (SSE stream):\*\*

```

data: {"type": "tool\_selected", "tool": "log\_complaint\_tool"}

data: {"type": "partial\_fields", "fields": {"product\_name": "Amoxicillin Capsules"}}

data: {"type": "complaint\_update", "complaint": {...full complaint object...}}

data: {"type": "risk\_assessment", "assessment": {...risk fields...}}

data: {"type": "done", "session\_id": "uuid", "complaint\_id": "uuid"}

```



\#### `POST /chat/upload-document`

Accepts PDF or email file, extracts text, runs through extraction agent.



\*\*Request:\*\* `multipart/form-data`

\- `file`: PDF / .eml / .msg file

\- `session\_id`: optional UUID

\- `complaint\_id`: optional UUID



\*\*Response:\*\* Same SSE stream as `/chat/message`



\### 8.2 Complaint CRUD Endpoints



\#### `GET /complaints`

```

Query params: page, limit, status, severity, product\_name, date\_from, date\_to

Response: { complaints: \[...], total: int, page: int }

```



\#### `GET /complaints/{complaint\_id}`

```

Response: Full complaint object with history array

```



\#### `PATCH /complaints/{complaint\_id}`

```

Body: Partial complaint fields (used by AI agent internally)

Response: Updated complaint object

```



\#### `POST /complaints/{complaint\_id}/finalize`

```

Changes status from 'draft' to 'logged'

Response: Finalized complaint with complaint\_number

```



\#### `GET /complaints/{complaint\_id}/history`

```

Response: Array of all field changes with timestamps

```



\### 8.3 Session Endpoints



\#### `POST /sessions`

```

Response: { session\_id: uuid }

```



\#### `GET /sessions/{session\_id}`

```

Response: { session\_id, complaint\_id, messages: \[...] }

```



\### 8.4 Analytics Endpoints (Bonus)



\#### `GET /analytics/summary`

```

Response: { total\_complaints, by\_severity, by\_category, avg\_completeness, open\_count }

```



\---



\## 9. LangGraph AI Agent Design



\### 9.1 Agent Philosophy



The LangGraph agent is a \*\*stateful, tool-calling agent\*\* that maintains complaint context across conversation turns. It does not start fresh on every message — it carries the current complaint state and conversation history forward.



\### 9.2 Agent State Schema



```python

from typing import TypedDict, Optional, List, Annotated

from langgraph.graph.message import add\_messages



class AgentState(TypedDict):

&#x20;   # Conversation

&#x20;   messages: Annotated\[List, add\_messages]

&#x20;   session\_id: str



&#x20;   # Current complaint being built/edited

&#x20;   complaint\_id: Optional\[str]

&#x20;   current\_complaint: Optional\[dict]  # All current field values



&#x20;   # Tool routing

&#x20;   tool\_selected: Optional\[str]

&#x20;   tool\_result: Optional\[dict]



&#x20;   # AI Assessment

&#x20;   risk\_assessment: Optional\[dict]



&#x20;   # Document context

&#x20;   extracted\_document\_text: Optional\[str]



&#x20;   # Control flow

&#x20;   next\_action: str  # "tools" | "respond" | "end"

```



\### 9.3 LangGraph Node Definitions



```

┌─────────────────────────────────────────────────────────────┐

│                     LangGraph Agent Graph                    │

│                                                             │

│   \[START]                                                   │

│      │                                                      │

│      ▼                                                      │

│   \[intent\_classifier\_node]                                  │

│   "Determine if this is: log | edit | document | query"     │

│      │                                                      │

│      ├──────────────────────────┬──────────────────┐        │

│      ▼                          ▼                  ▼        │

│  \[log\_complaint\_node]    \[edit\_complaint\_node]  \[doc\_node]  │

│  "Extract all fields     "Extract only changed  "Parse doc  │

│   from natural lang"      fields, preserve rest" text"      │

│      │                          │                  │        │

│      └──────────────────────────┴──────────────────┘        │

│                                 │                           │

│                                 ▼                           │

│                     \[risk\_assessment\_node]                  │

│                     "Classify severity, generate            │

│                      recommendations, check completeness"   │

│                                 │                           │

│                                 ▼                           │

│                     \[response\_formatter\_node]               │

│                     "Build structured JSON response         │

│                      + human-readable message"              │

│                                 │                           │

│                              \[END]                          │

└─────────────────────────────────────────────────────────────┘

```



\### 9.4 Tool Definitions



\#### Tool 1: `log\_complaint\_tool`



\*\*Trigger:\*\* New complaint being described in natural language, no existing complaint in session.



\*\*System Prompt to Groq:\*\*

```

You are a pharmaceutical QA data extraction specialist. Extract complaint data from the user message and return ONLY valid JSON matching this schema. If a field cannot be determined, return null.



Schema:

{

&#x20; "product\_name": string | null,

&#x20; "product\_strength": string | null,

&#x20; "product\_type": "API" | "FDF" | null,

&#x20; "dosage\_form": string | null,

&#x20; "batch\_number": string | null,

&#x20; "manufacturing\_date": "YYYY-MM-DD" | null,

&#x20; "expiry\_date": "YYYY-MM-DD" | null,

&#x20; "affected\_quantity": string | null,

&#x20; "complaint\_category": "physical\_defect" | "potency" | "labeling" | "contamination" | "packaging" | "other" | null,

&#x20; "complaint\_description": string | null,

&#x20; "customer\_name": string | null,

&#x20; "customer\_type": "pharmacy" | "hospital" | "distributor" | "direct\_patient" | null,

&#x20; "reported\_by": string | null

}



Context: This is a pharmaceutical customer complaint system. Common products include amoxicillin, metformin, paracetamol (FDF) and APIs like metformin HCl, atorvastatin calcium. Common defects: discoloration, particulate matter, broken tablets, label errors.

```



\*\*Model:\*\* `gemma2-9b-it` (fast, structured output)



\#### Tool 2: `edit\_complaint\_tool`



\*\*Trigger:\*\* Message references an existing complaint with corrections ("sorry, the batch number is...", "update the quantity to...", "the correct expiry is...")



\*\*System Prompt to Groq:\*\*

```

You are updating an existing pharmaceutical complaint record. The current complaint data is provided below.



Current complaint: {current\_complaint\_json}



The user wants to update some fields. Extract ONLY the fields that the user is explicitly changing. Do not re-extract or modify fields not mentioned by the user. Return ONLY valid JSON with the fields to update.



IMPORTANT: Preserve all existing fields not mentioned in the update.

```



\*\*Model:\*\* `gemma2-9b-it`



\#### Tool 3: `document\_extraction\_tool`



\*\*Trigger:\*\* File upload detected OR user mentions "document", "PDF", "email", "attached".



\*\*System Prompt to Groq:\*\*

```

You are analyzing extracted text from a pharmaceutical customer complaint document (PDF or email). Extract all available complaint information. The text may contain tables, letterheads, or structured email content.



Extracted document text:

\---

{extracted\_text}

\---



Return complaint data in the standard JSON schema. Be thorough — check for batch numbers in tables, product names in letterheads, quantities in body text.

```



\*\*Model:\*\* `llama-3.3-70b-versatile` (larger context, better at document understanding)



\#### Tool 4: `risk\_assessment\_tool` (runs after every extract/edit)



\*\*System Prompt to Groq:\*\*

```

You are a pharmaceutical QA risk assessment specialist with expertise in FDA 21 CFR Part 211 and EU GMP Chapter 8.



Given this complaint data, produce a risk assessment:



Complaint: {complaint\_json}



Return ONLY valid JSON:

{

&#x20; "severity": "critical" | "major" | "minor",

&#x20; "risk\_score": 1-100,

&#x20; "recommended\_action": "specific action string",

&#x20; "root\_cause\_hypothesis": "hypothesis string",

&#x20; "regulatory\_flag": true | false,

&#x20; "capa\_recommended": true | false,

&#x20; "capa\_suggestion": string | null,

&#x20; "recall\_risk": "high" | "medium" | "low" | "none",

&#x20; "completeness\_score": 0-100,

&#x20; "assessment\_summary": "2-3 sentence summary"

}



Severity guide:

\- CRITICAL: contamination, sterility failure, wrong drug, patient harm reported

\- MAJOR: significant physical defect affecting efficacy/safety (discoloration, particles, broken seal)

\- MINOR: cosmetic, labeling, packaging aesthetic issues



Regulatory flag = true if: batch recall may be required, serious adverse event mentioned, product affects pediatric/geriatric patients.

```



\*\*Model:\*\* `llama-3.3-70b-versatile` (complex reasoning)



\### 9.5 Intent Classification Logic



```python

INTENT\_CLASSIFICATION\_PROMPT = """

Classify the user's intent from their message. Current session context is provided.



Session has existing complaint: {has\_complaint}

User message: "{message}"

Has file upload: {has\_file}



Classify as exactly one of:

\- "log\_new": User is describing a new complaint for the first time

\- "edit\_existing": User is correcting or updating specific fields of an existing complaint

\- "document\_upload": User uploaded a file or is referencing a document

\- "query": User is asking a question, not logging/editing

\- "finalize": User wants to save/submit the complaint



Return only the classification string, nothing else.

"""

```



\---



\## 10. Frontend Specification



\### 10.1 Application Layout



```

┌─────────────────────────────────────────────────────────────────┐

│  HEADER: AIVOA Logo | "Customer Complaint Management" | Nav     │

├───────────────────────────────┬─────────────────────────────────┤

│                               │                                 │

│   LOG COMPLAINT FORM          │   AIVOA CO-PILOT                │

│   (Left Panel — 55% width)   │   (Right Panel — 45% width)    │

│                               │                                 │

│   \[Read-only to user]         │   \[Active user interaction]     │

│   Fields populate via AI      │   Chat input + file upload      │

│                               │                                 │

│   ┌─────────────────────┐     │   ┌─────────────────────────┐   │

│   │ COMPLAINT DETAILS   │     │   │ Chat History            │   │

│   │ · Product Name      │     │   │ (scrollable)            │   │

│   │ · Product Strength  │     │   ├─────────────────────────┤   │

│   │ · Batch Number      │     │   │ AI RISK ASSESSMENT      │   │

│   │ · Mfg Date          │     │   │ (live updating panel)   │   │

│   │ · Expiry Date       │     │   ├─────────────────────────┤   │

│   │ · Affected Qty      │     │   │ \[📎 Upload] \[Send ▶]    │   │

│   │ · Category          │     │   └─────────────────────────┘   │

│   │ · Customer Name     │     │                                 │

│   │ · Description       │     │                                 │

│   ├─────────────────────┤     │                                 │

│   │ STATUS INDICATORS   │     │                                 │

│   │ Completeness: 78%   │     │                                 │

│   │ \[Save Draft] \[Log]  │     │                                 │

│   └─────────────────────┘     │                                 │

└───────────────────────────────┴─────────────────────────────────┘

```



\### 10.2 Redux Store Structure



```typescript

// store/index.ts

interface RootState {

&#x20; complaint: ComplaintState;

&#x20; chat: ChatState;

&#x20; session: SessionState;

&#x20; ui: UIState;

}



interface ComplaintState {

&#x20; currentComplaint: Complaint | null;

&#x20; complaintId: string | null;

&#x20; status: 'idle' | 'loading' | 'updating' | 'saved' | 'error';

&#x20; updatedFields: string\[];   // Fields highlighted after AI update

&#x20; history: ComplaintHistory\[];

}



interface ChatState {

&#x20; sessionId: string | null;

&#x20; messages: ChatMessage\[];

&#x20; isStreaming: boolean;

&#x20; streamBuffer: string;

&#x20; error: string | null;

}



interface SessionState {

&#x20; sessionId: string | null;

&#x20; isInitialized: boolean;

}



interface UIState {

&#x20; highlightedFields: string\[];    // Fields flashing after update

&#x20; uploadProgress: number;

&#x20; isDocumentParsing: boolean;

&#x20; sidebarTab: 'chat' | 'assessment' | 'history';

}

```



\### 10.3 Key React Components



```

src/

├── components/

│   ├── layout/

│   │   ├── Header.tsx               # Top navigation bar

│   │   ├── SplitLayout.tsx          # Left/right panel container

│   │   └── ResizablePanels.tsx      # Optional: resizable panels

│   │

│   ├── complaint-form/

│   │   ├── ComplaintForm.tsx         # Main form container

│   │   ├── FormSection.tsx           # Collapsible section wrapper

│   │   ├── AIPopulatedField.tsx      # Field with AI highlight animation

│   │   ├── CompletenessBar.tsx       # Progress bar for completeness

│   │   └── FormActions.tsx           # Save Draft / Log Complaint buttons

│   │

│   ├── copilot/

│   │   ├── CopilotPanel.tsx          # Right panel container

│   │   ├── ChatHistory.tsx           # Scrollable message list

│   │   ├── ChatMessage.tsx           # Individual message bubble

│   │   ├── ChatInput.tsx             # Input bar with file upload

│   │   ├── FileUploadZone.tsx        # Drag-drop upload area

│   │   ├── ToolIndicator.tsx         # Shows which AI tool is active

│   │   └── StreamingIndicator.tsx    # Animated dots while AI processes

│   │

│   ├── risk-assessment/

│   │   ├── RiskAssessmentPanel.tsx   # AI co-pilot risk section

│   │   ├── SeverityBadge.tsx         # Critical / Major / Minor badge

│   │   ├── RiskScoreGauge.tsx        # Visual 0-100 risk score

│   │   ├── RecommendationCard.tsx    # Recommended action card

│   │   └── CAPACard.tsx              # CAPA recommendation display

│   │

│   └── shared/

│       ├── LoadingSpinner.tsx

│       ├── StatusBadge.tsx

│       └── Tooltip.tsx

│

├── store/

│   ├── index.ts

│   ├── complaintSlice.ts

│   ├── chatSlice.ts

│   ├── sessionSlice.ts

│   └── uiSlice.ts

│

├── hooks/

│   ├── useSSEStream.ts       # SSE streaming from backend

│   ├── useComplaintSync.ts   # Syncs AI response → Redux → Form

│   └── useFileUpload.ts      # File upload logic

│

├── services/

│   ├── api.ts                # Axios instance + interceptors

│   ├── chatService.ts        # Chat API calls

│   ├── complaintService.ts   # Complaint CRUD

│   └── documentService.ts    # File upload

│

└── types/

&#x20;   ├── complaint.ts

&#x20;   ├── chat.ts

&#x20;   └── api.ts

```



\### 10.4 Critical Frontend Interaction: Field Highlight on AI Update



When the AI updates fields, each updated field should:

1\. Flash with a subtle amber highlight for 2 seconds (smooth fade)

2\. Show a small "AI" badge next to the field label

3\. The form must be visually read-only (no cursor on input click, but fields look like form fields, not static text — to mirror the demo's QMS-style UI)



```typescript

// AIPopulatedField.tsx — key interaction

const AIPopulatedField = ({ label, value, fieldKey, isUpdated }) => {

&#x20; const \[isHighlighted, setIsHighlighted] = useState(false);



&#x20; useEffect(() => {

&#x20;   if (isUpdated) {

&#x20;     setIsHighlighted(true);

&#x20;     const timer = setTimeout(() => setIsHighlighted(false), 2500);

&#x20;     return () => clearTimeout(timer);

&#x20;   }

&#x20; }, \[isUpdated, value]);



&#x20; return (

&#x20;   <div className={`field-wrapper ${isHighlighted ? 'field-ai-updated' : ''}`}>

&#x20;     <label>{label} {isUpdated \&\& <AIBadge />}</label>

&#x20;     <div className="field-value">{value || '—'}</div>

&#x20;   </div>

&#x20; );

};

```



\---



\## 11. UI/UX Design System



\### 11.1 Design Direction



\*\*Theme:\*\* Clinical precision meets modern enterprise software. The aesthetic should communicate reliability and regulatory seriousness — not a consumer app. Think pharmaceutical laboratory equipment UI: high contrast, clear hierarchy, minimal decoration, data-forward.



\*\*Avoid:\*\* Purple gradients, playful illustrations, heavy drop shadows, rounded pill buttons. These feel like consumer SaaS, not pharma QMS.



\### 11.2 Color Palette



| Token | Hex | Usage |

|---|---|---|

| `--color-surface-base` | `#F7F8FA` | App background |

| `--color-surface-card` | `#FFFFFF` | Form panels, cards |

| `--color-surface-sidebar` | `#0F1923` | Co-pilot panel background |

| `--color-border` | `#E2E6EA` | Form field borders |

| `--color-border-strong` | `#BCC4CF` | Section dividers |

| `--color-text-primary` | `#111827` | Body text, labels |

| `--color-text-secondary` | `#4B5563` | Helper text, timestamps |

| `--color-text-muted` | `#9CA3AF` | Placeholder text |

| `--color-text-inverse` | `#F9FAFB` | Text on dark sidebar |

| `--color-accent-primary` | `#1A56DB` | Primary actions, links (AIVOA brand blue) |

| `--color-accent-hover` | `#1341A8` | Hover state on primary |

| `--color-ai-highlight` | `#FEF3C7` | Field highlight when AI updates |

| `--color-ai-badge` | `#2563EB` | AI badge on updated fields |

| `--color-severity-critical` | `#DC2626` | Critical severity |

| `--color-severity-major` | `#D97706` | Major severity |

| `--color-severity-minor` | `#059669` | Minor severity |

| `--color-success` | `#10B981` | Success states |

| `--color-warning` | `#F59E0B` | Warning states |

| `--color-error` | `#EF4444` | Error states |



\### 11.3 Typography



```css

/\* Font: Google Inter — variable weight \*/

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700\&display=swap');



\--font-family-base: 'Inter', system-ui, sans-serif;



/\* Type Scale \*/

\--text-xs:    11px / 1.5;   /\* Field metadata, timestamps \*/

\--text-sm:    13px / 1.5;   /\* Form labels, helper text \*/

\--text-base:  14px / 1.6;   /\* Body, field values \*/

\--text-md:    15px / 1.5;   /\* Section headers \*/

\--text-lg:    18px / 1.4;   /\* Panel titles \*/

\--text-xl:    22px / 1.3;   /\* Page titles \*/



/\* Weights \*/

\--font-regular:   400;

\--font-medium:    500;

\--font-semibold:  600;

\--font-bold:      700;

```



\### 11.4 Component Tokens



```css

/\* Spacing \*/

\--space-1: 4px;   --space-2: 8px;   --space-3: 12px;

\--space-4: 16px;  --space-5: 20px;  --space-6: 24px;

\--space-8: 32px;  --space-10: 40px;



/\* Border Radius \*/

\--radius-sm: 4px;   /\* Inputs, badges \*/

\--radius-md: 6px;   /\* Cards, panels \*/

\--radius-lg: 8px;   /\* Modals \*/



/\* Shadows \*/

\--shadow-card: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);

\--shadow-panel: 0 4px 12px rgba(0,0,0,0.10);



/\* Transitions \*/

\--transition-fast: 150ms ease;

\--transition-normal: 250ms ease;

\--transition-highlight: 2500ms ease;  /\* AI field highlight fade \*/

```



\### 11.5 Signature Design Element



The \*\*dark sidebar co-pilot panel\*\* (`#0F1923`) with light text creates a hard-edged left/right split between the "system of record" (white, clinical, form-like) and the "AI workspace" (dark, focused, terminal-adjacent). This contrast is the UI's single strongest visual statement — the AI co-pilot literally lives in a different visual space from the form it's filling.



The chat bubbles on the dark side use a subtle `#1E2A38` background for user messages and a `#0F1923` for AI responses, keeping everything in the same dark family with enough contrast for legibility.



\---



\## 12. Core Feature Specifications



\### 12.1 Feature: Log Complaint Tool



\*\*User Action:\*\* Types a natural language description of a complaint into the AI chat input and sends.



\*\*System Flow:\*\*

1\. Frontend sends message to `POST /api/v1/chat/message`

2\. Backend creates a new session (if none exists) and a blank complaint draft

3\. LangGraph `intent\_classifier\_node` → classifies as `log\_new`

4\. `log\_complaint\_node` → calls Groq `gemma2-9b-it` with extraction prompt

5\. AI returns structured JSON of extracted fields

6\. `risk\_assessment\_node` → calls Groq `llama-3.3-70b-versatile` for risk scoring

7\. Backend streams field updates via SSE:

&#x20;  - `type: "field\_update"` — one field at a time (creates a progressive fill animation)

&#x20;  - `type: "risk\_assessment"` — full risk panel data

&#x20;  - `type: "done"` — session complete

8\. Frontend Redux slices update → React re-renders form with highlighted fields



\*\*Example Input → Output:\*\*



Input: \*"Apollo Pharmacy reported discolored capsules in amoxicillin 500 mg"\*



Extracted:

```json

{

&#x20; "product\_name": "Amoxicillin Capsules",

&#x20; "product\_strength": "500 mg",

&#x20; "dosage\_form": "Capsules",

&#x20; "product\_type": "FDF",

&#x20; "customer\_name": "Apollo Pharmacy",

&#x20; "customer\_type": "pharmacy",

&#x20; "complaint\_category": "physical\_defect",

&#x20; "complaint\_description": "Discolored capsules reported by Apollo Pharmacy"

}

```



Risk Assessment:

```json

{

&#x20; "severity": "major",

&#x20; "risk\_score": 72,

&#x20; "recommended\_action": "Route to QA Investigation and issue replacement batch",

&#x20; "regulatory\_flag": false,

&#x20; "recall\_risk": "medium",

&#x20; "completeness\_score": 45

}

```



\*\*Missing Field Handling:\*\* Fields not determinable from input are left `null` and displayed as `—` in the form with a muted style.



\---



\### 12.2 Feature: Edit Complaint Tool



\*\*User Action:\*\* After a complaint exists in the session, the user types a correction.



\*\*Trigger signals (in user message):\*\*

\- "sorry, the batch number is..."

\- "correction: ..."

\- "update the \[field] to..."

\- "the actual \[field] is..."

\- "change \[field] to..."



\*\*System Flow:\*\*

1\. Frontend sends message with `complaint\_id` in body

2\. `intent\_classifier\_node` → `edit\_existing`

3\. `edit\_complaint\_node` → LLM is given current complaint + user message

4\. LLM returns ONLY the delta (changed fields)

5\. Backend patches complaint record, logs to `complaint\_history`

6\. `risk\_assessment\_node` runs again with updated data

7\. SSE streams only changed fields + updated risk



\*\*Critical Constraint:\*\* All unchanged fields must be preserved exactly. The LLM prompt must explicitly instruct: \*"Return ONLY the fields the user explicitly mentioned changing."\*



\*\*Example:\*\*



Input: \*"Sorry, the batch number is BMX24602 and the affected quantity is 48 capsules"\*



Patch:

```json

{

&#x20; "batch\_number": "BMX24602",

&#x20; "affected\_quantity": "48 capsules"

}

```



Only `batch\_number` and `affected\_quantity` fields highlight in the form.



\---



\### 12.3 Feature: Document Extraction Tool



\*\*User Action:\*\* Uploads a PDF or email file via the file upload button.



\*\*System Flow:\*\*

1\. File uploaded to `POST /api/v1/chat/upload-document`

2\. Backend extracts text:

&#x20;  - PDF: PyMuPDF (`fitz.open(filepath).get\_text()`)

&#x20;  - .eml: Python `email` stdlib

&#x20;  - .msg: `extract-msg` library

3\. Extracted text passed to `document\_extraction\_tool`

4\. Uses `llama-3.3-70b-versatile` (better at long-form extraction)

5\. Same field-by-field streaming as log tool

6\. After extraction, session carries both document context + complaint — further natural language edits work via `edit\_complaint\_tool`



\*\*Supported File Types:\*\*

\- `.pdf` — complaint letters, CoA documents, customer complaint forms

\- `.eml` / `.msg` — email-based complaints

\- `.jpg` / `.png` — complaint photos (basic OCR or description only)



\---



\## 13. Bonus AI Features



All bonus features are implemented as additional LangGraph tools that run as post-processing steps.



\### 13.1 Complaint Completeness Checker



\*\*What it does:\*\* Analyzes which regulatory-required fields are missing and returns a completeness score (0-100%) with specific missing field list.



\*\*Displayed in:\*\* Completeness progress bar on the form + completeness score in risk panel.



\*\*Required fields for 100%:\*\*

`product\_name`, `product\_strength`, `batch\_number`, `manufacturing\_date`, `expiry\_date`, `complaint\_category`, `complaint\_description`, `customer\_name`, `date\_received`, `affected\_quantity`



\*\*Scoring:\*\* Each required field = 10 points. Score shown as a color-coded progress bar.



\### 13.2 Root Cause Recommendation



\*\*What it does:\*\* Based on complaint category + product type + description, suggests probable root causes.



\*\*Example:\*\* Discolored amoxicillin capsules → \*"Probable root causes: 1) Storage temperature excursion during transit, 2) Packaging integrity failure allowing moisture ingress, 3) API degradation due to light exposure."\*



\*\*Displayed in:\*\* Risk assessment panel, collapsible "Root Cause Analysis" section.



\### 13.3 Duplicate Complaint Detection



\*\*What it does:\*\* On every new complaint log, queries PostgreSQL for complaints with the same `batch\_number` OR `product\_name` + similar `complaint\_category` within the past 90 days.



\*\*Alert:\*\* If duplicates found, show a warning banner: \*"⚠ 2 similar complaints found for batch BMX24602. View related complaints."\*



\*\*Implementation:\*\* SQL query + semantic similarity check via Groq embedding comparison (or basic keyword matching for v1).



\### 13.4 CAPA Recommendation



\*\*What it does:\*\* When severity is Major or Critical, the AI suggests a structured CAPA (Corrective and Preventive Action).



\*\*Output format:\*\*

```

Immediate Action: Issue replacement stock to Apollo Pharmacy

Corrective Action: Quarantine batch BMX24602, initiate batch review

Preventive Action: Review capsule filling temperature logs; implement humidity monitoring in packaging area

Regulatory Action: File deviation report per SOP-QA-012

```



\### 13.5 Complaint Summary



\*\*What it does:\*\* Generates a one-paragraph executive summary suitable for a QA Manager review email.



\*\*Trigger:\*\* User types "summarize this complaint" or clicks "Generate Summary" button.



\### 13.6 AI Risk Classification



\*\*What it does:\*\* Provides detailed multi-axis risk classification beyond basic severity:



```

Patient Safety Risk:    Medium

Regulatory Risk:        High (batch recall may be required)

Business Impact:        Medium

Urgency:                High (respond within 48 hours)

Investigation Required: Yes — QA Level 2

```



\---



\## 14. Data Models \& Interfaces



\### 14.1 TypeScript Types (Frontend)



```typescript

// types/complaint.ts



export interface Complaint {

&#x20; id: string;

&#x20; complaint\_number: string;



&#x20; // Product

&#x20; product\_name: string | null;

&#x20; product\_strength: string | null;

&#x20; product\_type: 'API' | 'FDF' | null;

&#x20; dosage\_form: string | null;



&#x20; // Batch

&#x20; batch\_number: string | null;

&#x20; manufacturing\_date: string | null;  // ISO date

&#x20; expiry\_date: string | null;

&#x20; affected\_quantity: string | null;



&#x20; // Complaint

&#x20; complaint\_category: ComplaintCategory | null;

&#x20; complaint\_description: string | null;

&#x20; customer\_name: string | null;

&#x20; customer\_type: CustomerType | null;

&#x20; date\_received: string;

&#x20; reported\_by: string | null;



&#x20; // Risk Assessment

&#x20; severity: 'critical' | 'major' | 'minor' | null;

&#x20; risk\_score: number | null;

&#x20; recommended\_action: string | null;

&#x20; root\_cause\_hypothesis: string | null;

&#x20; regulatory\_flag: boolean;

&#x20; capa\_recommended: boolean;

&#x20; capa\_suggestion: string | null;

&#x20; recall\_risk: 'high' | 'medium' | 'low' | 'none' | null;

&#x20; completeness\_score: number;



&#x20; status: 'draft' | 'logged' | 'under\_investigation' | 'closed';

&#x20; source: 'chat' | 'document' | 'manual';

&#x20; created\_at: string;

&#x20; updated\_at: string;

}



export type ComplaintCategory =

&#x20; | 'physical\_defect'

&#x20; | 'potency'

&#x20; | 'labeling'

&#x20; | 'contamination'

&#x20; | 'packaging'

&#x20; | 'other';



export type CustomerType =

&#x20; | 'pharmacy'

&#x20; | 'hospital'

&#x20; | 'distributor'

&#x20; | 'direct\_patient';



export interface ChatMessage {

&#x20; id: string;

&#x20; role: 'user' | 'assistant';

&#x20; content: string;

&#x20; timestamp: string;

&#x20; tool\_used?: string;

&#x20; fields\_updated?: string\[];

}



export interface RiskAssessment {

&#x20; severity: string | null;

&#x20; risk\_score: number | null;

&#x20; recommended\_action: string | null;

&#x20; root\_cause\_hypothesis: string | null;

&#x20; regulatory\_flag: boolean;

&#x20; capa\_recommended: boolean;

&#x20; capa\_suggestion: string | null;

&#x20; recall\_risk: string | null;

&#x20; completeness\_score: number;

&#x20; assessment\_summary: string | null;

}



export interface SSEEvent {

&#x20; type: 'tool\_selected' | 'field\_update' | 'risk\_assessment' | 'chat\_message' | 'done' | 'error';

&#x20; tool?: string;

&#x20; field?: string;

&#x20; value?: unknown;

&#x20; complaint?: Partial<Complaint>;

&#x20; assessment?: RiskAssessment;

&#x20; message?: string;

&#x20; session\_id?: string;

&#x20; complaint\_id?: string;

&#x20; error?: string;

}

```



\### 14.2 Python Pydantic Models (Backend)



```python

\# models/complaint.py



from pydantic import BaseModel, UUID4

from typing import Optional, Literal

from datetime import date, datetime

from enum import Enum



class ComplaintCategory(str, Enum):

&#x20;   physical\_defect = "physical\_defect"

&#x20;   potency = "potency"

&#x20;   labeling = "labeling"

&#x20;   contamination = "contamination"

&#x20;   packaging = "packaging"

&#x20;   other = "other"



class CustomerType(str, Enum):

&#x20;   pharmacy = "pharmacy"

&#x20;   hospital = "hospital"

&#x20;   distributor = "distributor"

&#x20;   direct\_patient = "direct\_patient"



class ComplaintBase(BaseModel):

&#x20;   product\_name: Optional\[str] = None

&#x20;   product\_strength: Optional\[str] = None

&#x20;   product\_type: Optional\[Literal\["API", "FDF"]] = None

&#x20;   dosage\_form: Optional\[str] = None

&#x20;   batch\_number: Optional\[str] = None

&#x20;   manufacturing\_date: Optional\[date] = None

&#x20;   expiry\_date: Optional\[date] = None

&#x20;   affected\_quantity: Optional\[str] = None

&#x20;   complaint\_category: Optional\[ComplaintCategory] = None

&#x20;   complaint\_description: Optional\[str] = None

&#x20;   customer\_name: Optional\[str] = None

&#x20;   customer\_type: Optional\[CustomerType] = None

&#x20;   date\_received: Optional\[date] = None

&#x20;   reported\_by: Optional\[str] = None



class RiskAssessment(BaseModel):

&#x20;   severity: Optional\[Literal\["critical", "major", "minor"]] = None

&#x20;   risk\_score: Optional\[int] = None

&#x20;   recommended\_action: Optional\[str] = None

&#x20;   root\_cause\_hypothesis: Optional\[str] = None

&#x20;   regulatory\_flag: bool = False

&#x20;   capa\_recommended: bool = False

&#x20;   capa\_suggestion: Optional\[str] = None

&#x20;   recall\_risk: Optional\[Literal\["high", "medium", "low", "none"]] = None

&#x20;   completeness\_score: int = 0

&#x20;   assessment\_summary: Optional\[str] = None



class ChatRequest(BaseModel):

&#x20;   session\_id: Optional\[str] = None

&#x20;   complaint\_id: Optional\[str] = None

&#x20;   message: str

&#x20;   stream: bool = True

```



\---



\## 15. End-to-End Workflow



\### Workflow A: Natural Language Log



```

USER                     FRONTEND                 BACKEND              LangGraph           Groq LLM

&#x20;│                          │                        │                     │                   │

&#x20;│ Types complaint prompt   │                        │                     │                   │

&#x20;├─────────────────────────►│                        │                     │                   │

&#x20;│                          │ POST /chat/message     │                     │                   │

&#x20;│                          ├───────────────────────►│                     │                   │

&#x20;│                          │                        │ invoke\_agent()      │                   │

&#x20;│                          │                        ├────────────────────►│                   │

&#x20;│                          │                        │                     │ classify intent   │

&#x20;│                          │                        │                     ├──────────────────►│

&#x20;│                          │                        │                     │◄── "log\_new" ─────┤

&#x20;│                          │                        │                     │ extract fields    │

&#x20;│                          │                        │                     ├──────────────────►│

&#x20;│                          │                        │                     │◄── JSON fields ───┤

&#x20;│                          │                        │                     │ assess risk       │

&#x20;│                          │                        │                     ├──────────────────►│

&#x20;│                          │                        │                     │◄── risk JSON ─────┤

&#x20;│                          │ SSE: field\_update×N    │                     │                   │

&#x20;│                          │◄───────────────────────┤                     │                   │

&#x20;│ Form fields highlight    │                        │                     │                   │

&#x20;│◄─────────────────────────┤                        │                     │                   │

&#x20;│                          │ SSE: risk\_assessment   │                     │                   │

&#x20;│                          │◄───────────────────────┤                     │                   │

&#x20;│ Risk panel updates       │                        │                     │                   │

&#x20;│◄─────────────────────────┤                        │                     │                   │

&#x20;│                          │ SSE: done              │                     │                   │

&#x20;│                          │◄───────────────────────┤                     │                   │

```



\### Workflow B: Edit Complaint



```

USER                     FRONTEND                 BACKEND              LangGraph

&#x20;│                          │                        │                     │

&#x20;│ "sorry, batch is X"      │                        │                     │

&#x20;├─────────────────────────►│                        │                     │

&#x20;│                          │ POST /chat/message     │                     │

&#x20;│                          │ {complaint\_id: "uuid"} │                     │

&#x20;│                          ├───────────────────────►│                     │

&#x20;│                          │                        │ invoke\_agent()      │

&#x20;│                          │                        ├────────────────────►│

&#x20;│                          │                        │                     │ classify → "edit\_existing"

&#x20;│                          │                        │                     │ extract delta fields only

&#x20;│                          │                        │                     │ PATCH complaint in DB

&#x20;│                          │                        │                     │ re-run risk assessment

&#x20;│                          │ SSE: only changed      │                     │

&#x20;│                          │ fields + risk update   │                     │

&#x20;│                          │◄───────────────────────┤                     │

&#x20;│ Only those fields        │                        │                     │

&#x20;│ highlight/update         │                        │                     │

&#x20;│◄─────────────────────────┤                        │                     │

```



\### Workflow C: Document Upload



```

USER uploads PDF ──► Frontend sends multipart/form-data

&#x20;                      │

&#x20;                      ▼

&#x20;                  Backend saves file

&#x20;                      │

&#x20;                      ▼

&#x20;                  PyMuPDF extracts text

&#x20;                      │

&#x20;                      ▼

&#x20;                  LangGraph document\_extraction\_tool

&#x20;                      │

&#x20;                      ▼

&#x20;                  llama-3.3-70b processes full text

&#x20;                      │

&#x20;                      ▼

&#x20;                  Fields extracted + streamed to frontend

&#x20;                      │

&#x20;                      ▼

&#x20;                  User can then edit via chat (Workflow B)

```



\---



\## 16. Sample Data \& Demo Assets



\### 16.1 Sample Complaint PDF Content



Create `demo/complaint\_pdf\_1.pdf` with this content (use any PDF generator):



```

═══════════════════════════════════════════════════════

&#x20;                CUSTOMER COMPLAINT REPORT

═══════════════════════════════════════════════════════



To: Quality Assurance Department

Company: PharmaCorp Manufacturing Pvt. Ltd.

Date: 15-July-2026



From: Sunrise Pharmaceuticals Ltd.

Contact: Mr. Rajesh Sharma, QA Manager

Tel: +91-22-4567-8900

Email: qa@sunrisepharma.com



─────────────────────────────────────────────────────

PRODUCT INFORMATION

─────────────────────────────────────────────────────

Product Name:      Metformin Hydrochloride API

Strength / Grade:  IP/BP

Batch / Lot No:    MFH260712A

Manufacturing Date: 12-July-2026

Expiry Date:       11-July-2028

Quantity Received: 200 kg (4 HDPE drums × 50 kg)



─────────────────────────────────────────────────────

COMPLAINT DESCRIPTION

─────────────────────────────────────────────────────

On receipt of the above batch, during incoming quality

inspection, our QC team observed the following:



1\. Unusual yellowish discoloration in approximately

&#x20;  25 kg of material from Drum No. 3

2\. Slight clumping noted — inconsistent with standard

&#x20;  IP/BP grade specifications

3\. Certificate of Analysis shows moisture NMT 0.5%;

&#x20;  however, visual inspection suggests possible

&#x20;  moisture ingress during storage or transit



Affected Quantity: Approximately 25 kg from Drum No. 3



─────────────────────────────────────────────────────

REQUESTED ACTION

─────────────────────────────────────────────────────

1\. Root cause investigation report

2\. Replacement of affected quantity (25 kg)

3\. Updated Certificate of Analysis



Reference Complaint No: SUN-CMP-2026-0714



Signed: Rajesh Sharma (QA Manager, Sunrise Pharma)

═══════════════════════════════════════════════════════

```



\### 16.2 Sample Natural Language Prompts (for demo)



\*\*Prompt 1 — FDF complaint:\*\*

> "Apollo Pharmacy reported discolored capsules in amoxicillin capsules 500 mg. They received the complaint from a patient. Batch number not available yet."



\*\*Prompt 2 — API complaint:\*\*

> "Cipla's QA team flagged a contamination issue with our atorvastatin calcium API, batch ATV251104B, manufactured November 2025. They found black particles in 10 kg of material from a 50 kg drum."



\*\*Prompt 3 — Edit (batch correction):\*\*

> "Sorry, the batch number is BMX24602 and the affected quantity is 48 capsules."



\*\*Prompt 4 — Labeling issue:\*\*

> "Fortis Hospital pharmacy reported that paracetamol tablets 500 mg, batch PCT260601, has the wrong expiry date printed — it shows 2024 instead of 2027. About 500 strips affected."



\### 16.3 Demo Script (for video walkthrough)



```

0:00  – Show the split-panel UI (form empty, chat empty)

0:20  – Type Prompt 1 → watch form populate field by field

0:45  – Risk panel fills automatically (severity: major)

1:00  – Type Prompt 3 (batch correction) → only those 2 fields update

1:20  – Risk panel refreshes with new data

1:40  – Upload complaint PDF (demo\_complaint\_1.pdf)

2:00  – Watch all fields extract from PDF, form populates

2:30  – Type edit prompt referencing the PDF complaint

3:00  – Click "Log Complaint" → complaint\_number assigned

3:15  – Show completeness checker (missing fields listed)

3:30  – Show CAPA recommendation card

3:45  – (Bonus) Show "Generate Summary" output

```



\---



\## 17. Error Handling \& Edge Cases



\### 17.1 LLM Extraction Failures



| Scenario | Handling |

|---|---|

| LLM returns invalid JSON | Backend retries once with stricter prompt; falls back to empty fields |

| LLM hallucinates batch number | Fields displayed with `\[AI-extracted]` badge; user can verify |

| Groq API rate limit | Queue with exponential backoff; show loading state in UI |

| Groq API down | Return error message in chat: "AI service temporarily unavailable" |



\### 17.2 Document Parsing Failures



| Scenario | Handling |

|---|---|

| Scanned/image PDF (no text layer) | Return: "PDF appears to be scanned. Please type the complaint details." |

| Corrupted file | Return: "Could not read file. Please try a different format." |

| File too large (> 10 MB) | Frontend rejects before upload: "File must be under 10 MB" |

| Unsupported file type | Frontend rejects: "Please upload PDF, .eml, or .msg files" |



\### 17.3 Session Edge Cases



| Scenario | Handling |

|---|---|

| User refreshes page | Session ID stored in localStorage; complaint re-fetched |

| Session expires | New session created; existing complaint preserved in DB |

| Multiple browser tabs | Last-write-wins on complaint; SSE only for current tab |



\### 17.4 Edit Without Existing Complaint



If user sends an "edit" message with no complaint in session, intent classifier should detect this and respond: \*"I don't have an active complaint to update. Please describe a complaint first and I'll log it."\*



\---



\## 18. Project Structure



```

aivoa-ccms/

├── README.md

├── docker-compose.yml

├── .env.example

│

├── backend/

│   ├── Dockerfile

│   ├── requirements.txt

│   ├── alembic/

│   │   ├── env.py

│   │   └── versions/

│   │       └── 001\_initial\_schema.py

│   └── app/

│       ├── main.py                    # FastAPI app entry

│       ├── config.py                  # Settings via pydantic-settings

│       ├── database.py                # Async SQLAlchemy engine

│       ├── models/

│       │   ├── complaint.py           # SQLAlchemy ORM models

│       │   └── session.py

│       ├── schemas/

│       │   ├── complaint.py           # Pydantic request/response

│       │   ├── chat.py

│       │   └── risk.py

│       ├── routers/

│       │   ├── chat.py                # /api/v1/chat/\*

│       │   ├── complaints.py          # /api/v1/complaints/\*

│       │   └── documents.py           # /api/v1/documents/\*

│       ├── agents/

│       │   ├── graph.py               # LangGraph graph definition

│       │   ├── state.py               # AgentState TypedDict

│       │   ├── nodes/

│       │   │   ├── intent\_classifier.py

│       │   │   ├── log\_complaint.py

│       │   │   ├── edit\_complaint.py

│       │   │   ├── document\_extractor.py

│       │   │   └── risk\_assessor.py

│       │   └── tools/

│       │       ├── groq\_client.py     # Groq API wrapper

│       │       └── document\_parser.py # PyMuPDF + email parsing

│       └── services/

│           ├── complaint\_service.py

│           ├── session\_service.py

│           └── streaming.py           # SSE event builder

│

├── frontend/

│   ├── Dockerfile

│   ├── package.json

│   ├── pnpm-lock.yaml

│   ├── vite.config.ts

│   ├── tailwind.config.ts

│   ├── tsconfig.json

│   ├── index.html

│   └── src/

│       ├── main.tsx

│       ├── App.tsx

│       ├── index.css                  # CSS variables + global styles

│       ├── components/

│       │   ├── layout/

│       │   ├── complaint-form/

│       │   ├── copilot/

│       │   ├── risk-assessment/

│       │   └── shared/

│       ├── store/

│       ├── hooks/

│       ├── services/

│       └── types/

│

└── demo/

&#x20;   ├── complaint\_pdf\_1.pdf            # Metformin HCl API complaint

&#x20;   ├── complaint\_pdf\_2.pdf            # Amoxicillin FDF complaint

&#x20;   ├── complaint\_email\_1.eml          # Email format complaint

&#x20;   └── sample\_prompts.md              # Demo prompts

```



\---



\## 19. Environment Configuration



\### `.env.example`



```bash

\# ─── Groq LLM ───────────────────────────────────────────

GROQ\_API\_KEY=your\_groq\_api\_key\_here

GROQ\_MODEL\_FAST=gemma2-9b-it

GROQ\_MODEL\_SMART=llama-3.3-70b-versatile



\# ─── Database ─────────────────────────────────────────────

POSTGRES\_USER=aivoa

POSTGRES\_PASSWORD=aivoa\_secure\_2026

POSTGRES\_DB=ccms\_db

POSTGRES\_HOST=localhost

POSTGRES\_PORT=5432

DATABASE\_URL=postgresql+asyncpg://aivoa:aivoa\_secure\_2026@localhost:5432/ccms\_db



\# ─── Application ──────────────────────────────────────────

APP\_ENV=development

BACKEND\_PORT=8000

FRONTEND\_PORT=5173

CORS\_ORIGINS=http://localhost:5173

SECRET\_KEY=your\_secret\_key\_here



\# ─── File Upload ──────────────────────────────────────────

UPLOAD\_DIR=./uploads

MAX\_FILE\_SIZE\_MB=10

```



\### `docker-compose.yml`



```yaml

version: '3.9'



services:

&#x20; postgres:

&#x20;   image: postgres:16-alpine

&#x20;   environment:

&#x20;     POSTGRES\_USER: aivoa

&#x20;     POSTGRES\_PASSWORD: aivoa\_secure\_2026

&#x20;     POSTGRES\_DB: ccms\_db

&#x20;   ports:

&#x20;     - "5432:5432"

&#x20;   volumes:

&#x20;     - postgres\_data:/var/lib/postgresql/data

&#x20;   healthcheck:

&#x20;     test: \["CMD-SHELL", "pg\_isready -U aivoa"]

&#x20;     interval: 5s

&#x20;     timeout: 5s

&#x20;     retries: 5



&#x20; backend:

&#x20;   build: ./backend

&#x20;   ports:

&#x20;     - "8000:8000"

&#x20;   environment:

&#x20;     - DATABASE\_URL=postgresql+asyncpg://aivoa:aivoa\_secure\_2026@postgres:5432/ccms\_db

&#x20;     - GROQ\_API\_KEY=${GROQ\_API\_KEY}

&#x20;   depends\_on:

&#x20;     postgres:

&#x20;       condition: service\_healthy

&#x20;   volumes:

&#x20;     - ./backend:/app

&#x20;     - uploads:/app/uploads



&#x20; frontend:

&#x20;   build: ./frontend

&#x20;   ports:

&#x20;     - "5173:5173"

&#x20;   environment:

&#x20;     - VITE\_API\_BASE\_URL=http://localhost:8000/api/v1

&#x20;   depends\_on:

&#x20;     - backend



volumes:

&#x20; postgres\_data:

&#x20; uploads:

```



\---



\## 20. Testing Strategy



\### 20.1 Backend Tests



```

tests/

├── test\_intent\_classifier.py      # Unit: intent classification accuracy

├── test\_log\_complaint\_tool.py     # Unit: field extraction from prompts

├── test\_edit\_complaint\_tool.py    # Unit: delta extraction (preserve unchanged)

├── test\_document\_extractor.py     # Integration: PDF/email parsing

├── test\_risk\_assessor.py          # Unit: risk scoring consistency

├── test\_chat\_endpoint.py          # Integration: full SSE stream

└── test\_complaint\_crud.py         # Integration: DB operations

```



\### 20.2 Critical Test Cases



| Test | Input | Expected |

|---|---|---|

| Edit preserves unchanged fields | Edit batch only | All other fields unchanged |

| No hallucination on minimal input | "Pharmacy reported bad tablets" | Only determinable fields filled |

| PDF extraction completeness | Demo PDF 1 | All 8+ fields extracted |

| Risk scoring range | Any complaint | risk\_score 1-100 always |

| Completeness calculation | 5/10 required fields | completeness\_score = 50 |



\### 20.3 Frontend Tests



\- Redux slice reducers (unit, Jest)

\- Field highlight animation (component, React Testing Library)

\- SSE event handling (integration)

\- File upload validation (unit)



\---



\## 21. Submission Checklist



\### Code

\- \[ ] GitHub repository is public with clean commit history

\- \[ ] README.md with setup instructions (clone → docker-compose up → working)

\- \[ ] `.env.example` present (no real API keys committed)

\- \[ ] All three mandatory AI tools implemented (log, edit, document)

\- \[ ] LangGraph agent with proper node/tool structure

\- \[ ] Groq `gemma2-9b-it` used for fast extraction

\- \[ ] Groq `llama-3.3-70b-versatile` used for risk assessment and document extraction

\- \[ ] Redux for state management (no useState for complaint/chat state)

\- \[ ] PostgreSQL with proper schema

\- \[ ] FastAPI backend with SSE streaming

\- \[ ] Sample complaint PDFs in `/demo` folder

\- \[ ] Font: Google Inter loaded correctly



\### Features

\- \[ ] Log complaint from natural language → populates form

\- \[ ] Edit complaint → only changed fields update, others preserved

\- \[ ] Document upload → extracts fields → populates form

\- \[ ] Further edits after document upload work correctly

\- \[ ] Risk assessment panel populates alongside form

\- \[ ] Field highlight animation on AI update

\- \[ ] Completeness score updates in real time

\- \[ ] At least 2 bonus features implemented



\### Demo Videos

\- \[ ] Video 1 (5-10 min): Working demo of all features

\- \[ ] Video 2 (5-10 min): Code walkthrough — frontend → Redux → API → LangGraph → Groq → SSE → form update

\- \[ ] Both videos submitted in the Google Form



\### Design

\- \[ ] Professional color palette (no generic purple gradients)

\- \[ ] Dark co-pilot sidebar, white form panel

\- \[ ] Google Inter font throughout

\- \[ ] Severity badges styled (Critical = red, Major = amber, Minor = green)

\- \[ ] Mobile-responsive (basic responsiveness)



\---



\## Appendix A: Pharmaceutical Glossary



| Term | Definition |

|---|---|

| API | Active Pharmaceutical Ingredient — the biologically active component |

| FDF | Finished Dosage Form — final product (tablets, capsules, injectables) |

| CoA | Certificate of Analysis — document certifying batch meets specifications |

| CAPA | Corrective and Preventive Action — systematic response to deviations |

| QA | Quality Assurance — department responsible for quality standards |

| Batch/Lot Number | Unique identifier for a production batch (key for traceability and recall) |

| IP/BP | Indian Pharmacopoeia / British Pharmacopoeia — quality grade standards |

| HDPE | High-Density Polyethylene — common container material for APIs |

| NMT | Not More Than — specification limit in pharmacopoeial tests |



\---



\## Appendix B: Groq Model Selection Guide



| Task | Model | Reason |

|---|---|---|

| Intent classification | `gemma2-9b-it` | Fast, accurate on short classification tasks |

| Field extraction (NL) | `gemma2-9b-it` | Structured JSON extraction, low latency |

| Field extraction (Document) | `llama-3.3-70b-versatile` | Longer context, better at dense document parsing |

| Risk assessment | `llama-3.3-70b-versatile` | Complex multi-factor reasoning |

| Root cause suggestion | `llama-3.3-70b-versatile` | Domain-specific reasoning depth |



\---



\*Document Version: 1.0.0 | AIVOA Round 1 Assignment | Nikhil Mahendra Patil\*

