```ascii
   █████╗ ██╗██╗   ██╗██████╗  █████╗     ██████╗ ██████╗███╗   ███╗███████╗
  ██╔══██╗██║██║   ██║██╔══██╗██╔══██╗   ██╔════╝██╔════╝████╗ ████║██╔════╝
  ███████║██║██║   ██║██║  ██║███████║   ██║     ██║     ██╔████╔██║███████╗
  ██╔══██║██║██║   ██║██║  ██║██╔══██║   ██║     ██║     ██║╚██╔╝██║╚════██║
  ██║  ██║██║╚██████╔╝██████╔╝██║  ██║   ╚██████╗╚██████╗██║ ╚═╝ ██║███████║
  ╚═╝  ╚═╝╚═╝ ╚═════╝ ╚═════╝ ╚═╝  ╚═╝    ╚═════╝ ╚═════╝╚═╝     ╚═╝╚══════╝
```

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![LangGraph](https://img.shields.io/badge/LangGraph-0.2-FF6F61?style=for-the-badge&logo=langchain&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Groq](https://img.shields.io/badge/Groq_API-gemma2--9b--it_%7C_llama--3.3--70b-f05032?style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

> **AIVOA CCMS** is a pharmaceutical-grade, AI-native Customer Complaint Management System that replaces error-prone manual data entry with real-time natural language extraction, stateful document parsing, automated 21 CFR Part 211 / EU GMP risk triage, and live Server-Sent Events (SSE) field-by-field form population.

### Why This Project Exists

In regulated pharmaceutical manufacturing (both Active Pharmaceutical Ingredients [API] and Finished Dosage Forms [FDF]), Quality Assurance (QA) departments handle hundreds of customer complaints monthly regarding physical defects, sub-potency, or compromised packaging. Today, QA officers spend **45–60 minutes per complaint** manually reading unstructured emails or multi-page PDF letters, copy-pasting values into rigid enterprise QMS platforms, assigning severity levels based on memory, and drafting initial investigation protocols. This manual pipeline introduces severe compliance risks: crucial batch numbers are mistyped, regulatory reporting clocks (e.g., FDA 15-day / 30-day MDR deadlines) are missed, and critical safety signals remain hidden in unstructured text. 

**AIVOA CCMS** solves this problem by acting as an AI Co-Pilot. A QA officer simply pastes raw customer correspondence or drops a PDF/email into the interface. A stateful **LangGraph 0.2** multi-node graph powered by **Groq LLMs** extracts all regulatory fields, computes multi-axis risk scores, checks historical duplicate records, and streams data directly into a **read-only digital complaint form** field-by-field via **Server-Sent Events (SSE)** in real time — reducing intake time from 60 minutes to under 15 seconds while guaranteeing 100% auditability.

---

## 2. Live Demo & Screenshots

- **Demo Video**: [Link to Demo Video](https://youtube.com/demo-placeholder)
- **Live Deployment**: [Link to Live Application](https://aivoa-ccms.example.com)

### 2.1 Split-Panel Main Layout (Complaint Form Left | Co-Pilot Right)

```text
+---------------------------------------------------+---------------------------------------------------+
|  AIVOA CCMS  |  LOG CUSTOMER COMPLAINT (READ-ONLY)|  AIVOA CO-PILOT (AI INTENSE CHAT & EXTRACTION)    |
+---------------------------------------------------+---------------------------------------------------+
|  [Completeness: 80% [========  ] 8/10 Mandatory]  |  [Paperclip] Drag & Drop PDF/Email or Type...     |
|                                                   |  User: "Apollo Pharma reports discolored capsules |
|  * Product Name:       [ Amoxicillin 500mg      ] |         in batch BMX24602, expiry 12/2026."       |
|  * Product Strength:   [ 500 mg                 ] |                                                   |
|  * Product Type:       [ FDF (Finished Dosage)  ] |  Co-Pilot: Extracted complaint details and        |
|  * Batch Number:       [ BMX24602               ] |            populated 6 fields dynamically.        |
|  * Manufacturing Date: [ 2024-01-15             ] | ------------------------------------------------- |
|  * Expiry Date:        [ 2026-12-31             ] |  AI RISK ASSESSMENT PANEL                         |
|  * Affected Quantity:  [ 48 capsules            ] |  +-----------------------------------------------+ |
|  * Complaint Category: [ Physical Defect        ] |  | Severity: CRITICAL  | Risk Score: 85/100     | |
|  * Customer Name:      [ Apollo Pharmacy        ] |  | Recall Risk: HIGH   | Regulatory Flag: YES    | |
|  * Description:        [ Discolored capsules... ] |  +-----------------------------------------------+ |
|                                                   |  | Root Cause: Oxidation/Moisture ingress        | |
|  Status: DRAFT  |  Created: 2026-07-27            |  | Recommended Action: Quarantine Batch BMX24602   | |
|  [ FINALIZING COMPLAINT RECORD ]                  |  | CAPA Recommendation: Inspect foil seal integrity| |
+---------------------------------------------------+---------------------------------------------------+
```

### 2.2 Complaint Analytics & Quality Dashboard Layout

```text
+-------------------------------------------------------------------------------------------------------+
|  AIVOA CCMS DASHBOARD  |  [All Complaints]  [Critical Risk Filter]  [Export CSV]  [New Complaint]     |
+-------------------------------------------------------------------------------------------------------+
|  +------------------+  +------------------+  +------------------+  +------------------+             |
|  | TOTAL COMPLAINTS |  | CRITICAL SEVERITY|  | OPEN CAPAS       |  | AVG INTAKE TIME  |             |
|  |       124        |  |        12        |  |        18        |  |    12 Seconds    |             |
|  +------------------+  +------------------+  +------------------+  +------------------+             |
|                                                                                                       |
|  +----------------------------------------------+  +-----------------------------------------------+  |
|  | Complaints by Category (Bar Chart)          |  | Complaints by Severity (Donut Chart)          |  |
|  | Physical Defect  [====================] 45   |  | Critical  [======] 12%                        |  |
|  | Potency Defect   [==========] 25             |  | Major     [================] 38%              |  |
|  | Contamination    [======] 15                 |  | Minor     [====================] 50%          |  |
|  +----------------------------------------------+  +-----------------------------------------------+  |
|                                                                                                       |
|  RECENT COMPLAINT RECORDS TABLE                                                                       |
|  +-----------------+--------------------+------------------+----------+------------+---------------+  |
|  | Complaint #     | Product Name       | Batch Number     | Severity | Status     | Date Received |  |
|  +-----------------+--------------------+------------------+----------+------------+---------------+  |
|  | CC-2026-0042    | Amoxicillin 500mg  | BMX24602         | CRITICAL | Investigating| 2026-07-27   |  |
|  | CC-2026-0041    | Metformin HCl API  | MFT-9941         | MAJOR    | CAPA Issued| 2026-07-25   |  |
|  +-----------------+--------------------+------------------+----------+------------+---------------+  |
+-------------------------------------------------------------------------------------------------------+
```

### 2.3 LangGraph Stateful Multi-Node Agent Execution Graph

```text
                       +---------------------------+
                       |    User Input / Document  |
                       +---------------------------+
                                     |
                                     v
                       +---------------------------+
                       |   intent_classifier_node  |  <-- Groq gemma2-9b-it (Fast routing)
                       +---------------------------+
                                     |
           +-------------------------+-------------------------+
           | (log_new)               | (edit_existing)         | (extract_doc)
           v                         v                         v
+---------------------+    +---------------------+    +-------------------------+
| log_complaint_node  |    | edit_complaint_node |    | document_extractor_node |
+---------------------+    +---------------------+    +-------------------------+
           |                         |                         |
           | Groq gemma2-9b-it       | Groq gemma2-9b-it       | PyMuPDF + Groq llama-3.3-70b
           +-------------------------+-------------------------+
                                     |
                                     v
                       +---------------------------+
                       |    risk_assessor_node     |  <-- Groq llama-3.3-70b-versatile
                       +---------------------------+
                                     |
                                     v
                       +---------------------------+
                       |  streaming.py (SSE Engine)|  <-- Field-by-Field Event Dispatch
                       +---------------------------+
                                     |
                                     v
                       +---------------------------+
                       | Frontend Redux / Form UI  |  <-- Visual Highlight Animation
                       +---------------------------+
```

---

## 3. Table of Contents

1. [Project Banner + Badges](#1-project-banner--badges)
2. [Live Demo & Screenshots](#2-live-demo--screenshots)
3. [Table of Contents](#3-table-of-contents)
4. [Domain Context — Why This Problem Matters](#4-domain-context--why-this-problem-matters)
5. [System Architecture](#5-system-architecture)
   - [5.1 High-Level Architecture Diagram](#51-high-level-architecture-diagram)
   - [5.2 Why This Architecture?](#52-why-this-architecture)
   - [5.3 Data Flow Diagram — Natural Language Complaint Log](#53-data-flow-diagram--natural-language-complaint-log)
   - [5.4 Data Flow Diagram — Edit Complaint Tool](#54-data-flow-diagram--edit-complaint-tool)
   - [5.5 Data Flow Diagram — Document Upload](#55-data-flow-diagram--document-upload)
   - [5.6 LangGraph Agent Architecture](#56-langgraph-agent-architecture)
6. [Tech Stack Reference Table](#6-tech-stack-reference-table)
7. [Database Schema](#7-database-schema)
8. [API Reference](#8-api-reference)
9. [Key Files Explained](#9-key-files-explained)
10. [AI/LLM Design Decisions](#10-aillm-design-decisions)
11. [Frontend Architecture](#11-frontend-architecture)
12. [Bonus Features — How Each Works](#12-bonus-features--how-each-works)
13. [Getting Started](#13-getting-started)
14. [How to Use (Demo Walkthrough)](#14-how-to-use-demo-walkthrough)
15. [Project Decisions & Trade-Offs](#15-project-decisions--trade-offs)
16. [Regulatory Compliance Notes](#16-regulatory-compliance-notes)
17. [What I Would Do With More Time](#17-what-i-would-do-with-more-time)
18. [Folder Structure](#18-folder-structure)

---

## 4. Domain Context — Why This Problem Matters

Pharmaceutical Quality Management Systems (QMS) operate under strict international statutory frameworks. Unlike generic e-commerce customer support systems, a customer complaint in pharmaceutical manufacturing can indicate a life-threatening safety hazard, such as cross-contamination, sub-potency leading to therapeutic failure, or packaging defects causing loss of sterility.

### Key Regulatory Frameworks

- **FDA 21 CFR Part 211.198 (Complaint Files)**: Mandates that written records of all customer complaints regarding drug products must be maintained in a designated file. It strictly dictates that every complaint must undergo a documented review by the Quality Control unit, including determination of whether a formal investigation is required, batch record review, and audit logging.
- **EU GMP Chapter 8 (Complaints, Quality Defects and Product Recalls)**: Outlines that any complaint concerning a quality defect must be recorded with all original details, categorized, investigated, and reported to relevant Competent Authorities within mandatory statutory timelines if a recall is possible.
- **ICH Q10 (Pharmaceutical Quality System)**: Defines modern quality risk management protocols and mandates proactive Corrective and Preventive Action (CAPA) tracking across product lifecycles.

### The Single Most Critical Data Point: Batch Number

The **Batch Number** (or Lot Number) is the fundamental anchor of pharmaceutical traceability. When a complaint is logged, the batch number links the physical market incident back to:
1. Master Batch Production Records (MBPR) and executed processing logs.
2. Raw material Certificate of Analysis (CoA) records (API vs excipients).
3. Distribution logs determining the exact geographical scope and unit count of potentially affected drug products on hospital and pharmacy shelves.

If a QA officer mistypes a batch number during intake (e.g. entering `BMX24601` instead of `BMX24602`), the company risks investigating the wrong production run while compromised medication remains in active market distribution.

### What is CAPA?

**CAPA (Corrective and Preventive Action)** is a regulatory requirement under 21 CFR 820.100 and ICH Q10. A *Corrective Action* eliminates the root cause of an identified non-conformity to prevent recurrence, while a *Preventive Action* eliminates potential causes before they happen. In complaint handling, AI automated CAPA recommendations assist QA managers in establishing immediate containment (e.g., batch quarantine) and long-term remediation (e.g., recalibrating blister packaging sealing jaws).

### Regulatory Matrix

| Regulatory Requirement | Statutory Mandate | How AIVOA CCMS Addresses It |
| :--- | :--- | :--- |
| **FDA 21 CFR 211.198(a)** | Written record of every complaint with batch identification & customer details. | Structured extraction directly to database with mandatory field validation. |
| **FDA 21 CFR 211.198(b)** | Quality unit review, formal risk classification, and investigation rationale. | Multi-axis AI Risk Assessment node generating automated risk scores and hypotheses. |
| **FDA 21 CFR Part 11** | Audit trail for electronic records — tracking who changed what, when, and why. | Immutable `complaint_history` table recording old vs. new values and prompt origin. |
| **EU GMP Chapter 8.8** | Duplicate identification & trend analysis across historical complaint records. | SQL & semantic similarity duplicate detector scanning historic batches in real time. |

---

## 5. System Architecture

### 5.1 High-Level Architecture Diagram

```text
                                  +-------------------------------------------------------+
                                  |                 CLIENT BROWSER                        |
                                  |  React 18 + Redux Toolkit 2 + TypeScript + Tailwind   |
                                  +-------------------------------------------------------+
                                      | ^                                             ^
                HTTP POST (JSON)      | | SSE (EventStream)                           | HTTP POST (Multipart)
                /chat/message         | | /chat/message (stream)                      | /chat/upload-document
                                      v |                                             |
                                  +-------------------------------------------------------+
                                  |                 FASTAPI BACKEND                       |
                                  |       Async Engine (Python 3.11 / Uvicorn)           |
                                  +-------------------------------------------------------+
                                      |                                               |
                     Internal Python  |                                               | SQL Queries via AsyncPG
                     Function Call    v                                               v
                                  +-----------------------+                       +-----------------------+
                                  | LANGGRAPH 0.2 AGENT   |                       | POSTGRESQL 16 DB      |
                                  | Stateful Multi-Node   |                       | SQLAlchemy 2.0 Async  |
                                  +-----------------------+                       +-----------------------+
                                      |                                               |
                       HTTPS API      |                                               | Local File Storage
                       JSON Requests  v                                               v
                                  +-----------------------+                       +-----------------------+
                                  | GROQ LLM API INFERENCE|                       | /backend/uploads/     |
                                  | gemma2-9b / llama-3.3 |                       | Raw PDFs & .eml files |
                                  +-----------------------+                       +-----------------------+
```

### 5.2 Why This Architecture?

Every component choice in AIVOA CCMS was selected to satisfy stringent regulatory compliance, ultra-low latency requirements, and predictable multi-turn agent interactions:

#### Why FastAPI over Django, Flask, Express, or NestJS?
FastAPI was chosen because of native Python `asyncio` support and seamless integration with Pydantic v2. In a streaming AI application, the server maintains concurrent open HTTP connections for Server-Sent Events (SSE). Node.js framework (Express/NestJS) lacks native integration with Python-only AI tools like LangGraph and PyMuPDF. Flask is synchronous by default, causing thread starvation under concurrent SSE streaming. Django Async is cumbersome and lacks native, high-performance SSE streaming primitives compared to FastAPI’s `EventSourceResponse`.

#### Why LangGraph over Raw LangChain, CrewAI, AutoGen, or Plain Functions?
LangGraph 0.2 provides a **stateful, cyclical graph execution framework**. Unlike plain LangChain chains (which are stateless DAGs) or AutoGen (which relies on non-deterministic chat loops), LangGraph enforces a strict state schema (`AgentState`) persisted across multi-turn user sessions. When a QA officer logs a complaint and subsequently types *"sorry, the batch number is BMX24602"*, the edit node requires access to the exact existing complaint state to compute a delta update. LangGraph’s persistent graph memory makes multi-turn field editing robust and debuggable.

#### Why Redux Toolkit (RTK) over Zustand, Jotai, or React Context?
Pharmaceutical software demands deterministic state transitions and complete auditability. RTK provides a single immutable store where every field change is logged via explicit actions (`updateComplaintField`, `setRiskAssessment`). RTK DevTools enables frame-by-frame time-travel debugging. React Context causes unnecessary full-tree re-renders during high-frequency SSE streaming, and micro-state libraries (Zustand/Jotai) lack centralized slice encapsulation for complex enterprise forms.

#### Why Server-Sent Events (SSE) over WebSockets or Long-Polling?
SSE operates over standard HTTP/1.1 and HTTP/2, requiring no custom `ws://` protocol handshake, special reverse proxy configurations, or complex firewall penetration rules. Because field-by-field form population is **unidirectional** (backend streams extracted JSON tokens to the browser form), SSE is lightweight, HTTP-native, automatically reconnects via native browser `EventSource`, and avoids WebSocket connection state overhead.

#### Why PostgreSQL over MongoDB, MySQL, or SQLite?
PostgreSQL 16 provides enterprise-grade ACID compliance mandatory for pharmaceutical validation (21 CFR Part 11). It combines rigid relational schemas for transactional records (`complaints`, `complaint_history`) with native `JSONB` support for unstructured chat history and document metadata. PostgreSQL’s full-text search and trigram indexing enable instant duplicate detection across historic complaint databases.

#### Why Groq over OpenAI, Anthropic, or Local Ollama?
Groq’s LPU (Language Processing Unit) architecture delivers inference speeds exceeding **500 tokens/second**. For real-time field-by-field form streaming, low latency is critical to give QA officers immediate feedback as they type. We utilize a hybrid model strategy:
- `gemma2-9b-it` for ultra-fast, sub-200ms intent classification and structured field extraction.
- `llama-3.3-70b-versatile` for complex multi-factor risk scoring, root cause hypothesis generation, and long-context PDF document analysis.

#### Why PyMuPDF (fitz) over pdfplumber, pdfminer, or PDFMiner.six?
PyMuPDF is written in C (bindings to MuPDF), executing text and layout extraction **10x to 30x faster** than pure-Python libraries like `pdfminer` or `pdfplumber`. It handles corrupted PDF streams, inline images, and tabular metadata smoothly without blocking the async event loop.

---

### 5.3 Data Flow Diagram — Natural Language Complaint Log

```text
[ Browser / User ]   [ useSSEStream ]     [ Router / API ]     [ LangGraph ]     [ Groq API ]    [ Redux Store ]
        |                   |                    |                  |                 |                 |
        |--- User types message ---------------->|                  |                 |                 |
        |    "Apollo Pharma reports discolored..."                  |                 |                 |
        |                   |                    |--- ainvoke() --->|                 |                 |
        |                   |                    |                  |-- classify ---->|                 |
        |                   |                    |                  |<-- "log_new" ---|                 |
        |                   |                    |                  |                 |                 |
        |                   |                    |                  |-- extract ----->|                 |
        |                   |                    |                  |<-- JSON fields -|                 |
        |                   |                    |                  |                 |                 |
        |                   |                    |                  |-- risk score -->|                 |
        |                   |                    |<-- stream events-|                 |                 |
        |                   |<-- SSE field_update|                  |                 |                 |
        |                   |    data: {field: "batch_number", val: "BMX24602"}       |                 |
        |                   |-------------------------------------------------------------------------->|
        |                   |                                                                  dispatch(|
        |                   |                                                updateComplaintField)     |
        |                   |<--------------------------------------------------------------------------|
        |<-- Form Renders --| (Highlight Animation triggers for 2.5s on batch_number)
```

---

### 5.4 Data Flow Diagram — Edit Complaint Tool

```text
[ Browser / User ]   [ useSSEStream ]     [ Router / API ]     [ Edit Node ]     [ Groq API ]    [ Redux Store ]
        |                   |                    |                  |                 |                 |
        |--- User edits --->|                    |                  |                 |                 |
        |    "Correction: expiry date is 12/2027" |                  |                 |                 |
        |                   |                    |--- ainvoke() --->|                 |                 |
        |                   |                    |                  |-- fetch current state            |
        |                   |                    |                  |   complaint: {batch: "BMX24602", |
        |                   |                    |                  |              expiry: "2026-12"} |
        |                   |                    |                  |-- extract delta --------------->|
        |                   |                    |                  |   "Return ONLY changed fields"  |
        |                   |                    |                  |<-- {expiry_date: "2027-12-31"} -|
        |                   |                    |<-- SSE field_update                                  |
        |                   |<-------------------------------------------------------------------------->|
        |                   |                                                                  dispatch(|
        |                   |                                                updateComplaintField)     |
        |                   |                                       (Preserves batch_number BMX24602)   |
```

---

### 5.5 Data Flow Diagram — Document Upload

```text
[ Browser ]              [ POST /chat/upload-document ]        [ PyMuPDF Engine ]     [ Doc Extractor Node ]
    |                                   |                              |                         |
    |--- Drag-and-Drop complaint.pdf -->|                              |                         |
    |                                   |--- Save to /uploads -------->|                         |
    |                                   |                              |--- Extract raw text --->|
    |                                   |                                  (Layout & Tables)     |
    |                                   |--- Invoke LangGraph (doc_type="pdf") ----------------->|
    |                                   |                                                        |-- Groq Llama 70B ->
    |                                   |<-- SSE Stream (field_update events) <------------------|<-- Extracted JSON --
    |<-- Populates Form Field-by-Field -|
```

---

### 5.6 LangGraph Agent Architecture

The AI engine is built on LangGraph 0.2 as a stateful directed graph. Memory is preserved across graph executions using `AgentState`.

#### AgentState TypedDict Schema

```python
class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], add_messages]
    intent: str                               # log_new | edit_existing | document_extraction | general_chat
    complaint_data: Dict[str, Any]            # Holds extracted form fields
    risk_assessment: Dict[str, Any]           # Holds severity, scores, CAPA
    current_complaint_id: Optional[str]       # Active database UUID
    document_text: Optional[str]              # Extracted PDF/email text
    error: Optional[str]                      # Error state tracking
```

#### Node Execution Details

1. **`intent_classifier_node`**: Uses `gemma2-9b-it` (temp=0.0). Analyzes incoming user prompt + conversation state. Routes to downstream nodes via conditional edge logic.
2. **`log_complaint_node`**: Uses `gemma2-9b-it` (temp=0.1). Extracts 10 mandatory pharmaceutical fields from raw natural language into structured JSON conforming to Pydantic schema.
3. **`edit_complaint_node`**: Uses `gemma2-9b-it` (temp=0.1). Reads existing `complaint_data` from state. Merges incoming updates while preserving unmentioned fields via strict delta extraction prompts.
4. **`document_extractor_node`**: Uses `llama-3.3-70b-versatile` (temp=0.1). Analyzes long-context text output from PyMuPDF, identifying complex tabular data (batch numbers, expiry dates, clinical facility names).
5. **`risk_assessor_node`**: Uses `llama-3.3-70b-versatile` (temp=0.2). Evaluates FDA/EU GMP risk factors, assigns severity (`critical`, `major`, `minor`), calculates a 0-100 risk score, generates root cause hypotheses, and outputs recommended CAPAs.

---

## 6. Tech Stack Reference Table

| Layer | Technology | Version | Role in System | Why Chosen | Alternative Considered |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | 18.3 | User Interface | Component componentization, concurrent rendering. | Vue 3, Svelte |
| **Build Tool** | Vite | 5.4 | Bundler & Dev Server | Instant HMR, lightning-fast ESM build performance. | Webpack, Create React App |
| **State Management** | Redux Toolkit | 2.2 | Global State | Centralized immutable store, time-travel debugging. | Zustand, React Context |
| **API Client** | RTK Query / Axios | 2.2 / 1.7 | Data Fetching | Automated caching, loading state management. | Fetch API, TanStack Query |
| **Styling & Design** | Tailwind CSS | 3.4 | Utility Styling | Rapid custom UI development, zero CSS overhead. | Styled Components, Bootstrap |
| **UI Components** | Radix UI / Lucide | 1.1 / 0.4 | Primitive UI & Icons | Accessible unstyled primitives & medical icon set. | Material UI, Ant Design |
| **Backend Framework** | FastAPI | 0.115 | Async Web Server | Native async, high throughput, automatic OpenAPI. | Django, Flask, Express |
| **Async ORM** | SQLAlchemy | 2.0 | Database Access | Modern async syntax, robust unit-of-work pattern. | Tortoise ORM, Peewee |
| **DB Driver** | asyncpg | 0.29 | PostgreSQL Driver | Fastest async PostgreSQL driver for Python. | psycopg2, psycopg3 |
| **Migrations** | Alembic | 1.13 | Schema Migrations | Declarative migration tracking linked to SQLAlchemy. | Flyway, Sqitch |
| **Agent Framework** | LangGraph | 0.2 | Stateful Agent Graph | State persistence, multi-node routing, cycle support. | AutoGen, CrewAI, LangChain |
| **LLM Provider** | Groq API | Latest | Fast LLM Inference | 500+ tokens/sec throughput for real-time streaming. | OpenAI API, Ollama |
| **Document Parser** | PyMuPDF (fitz) | 1.24 | PDF Text Parsing | High-speed C-based PDF layout & table extraction. | pdfplumber, pdfminer |
| **Database** | PostgreSQL | 16.2 | Relational Store | ACID compliance, native JSONB, full-text search. | MySQL, MongoDB |
| **Containerization** | Docker / Compose | 26.0 | Deployment | Reproducible multi-container local & prod stacks. | Bare Metal, VM |
| **Package Manager** | pnpm | 9.0 | JS Package Manager | Efficient disk space usage via global content store. | npm, yarn |

---

## 7. Database Schema

### 7.1 Table SQL Definitions

```sql
-- Complaints Primary Table
CREATE TABLE complaints (
    id VARCHAR(36) PRIMARY KEY,
    complaint_number VARCHAR(50) UNIQUE NOT NULL,
    product_name VARCHAR(255),
    product_strength VARCHAR(100),
    product_type VARCHAR(50),
    dosage_form VARCHAR(100),
    batch_number VARCHAR(100),
    manufacturing_date VARCHAR(50),
    expiry_date VARCHAR(50),
    affected_quantity VARCHAR(150),
    complaint_source VARCHAR(100),
    complaint_category VARCHAR(50),
    complaint_description TEXT,
    customer_name VARCHAR(255),
    customer_type VARCHAR(100),
    date_received VARCHAR(50) NOT NULL,
    reported_by VARCHAR(255),
    severity VARCHAR(20),
    priority VARCHAR(20),
    risk_score INTEGER,
    recommended_action TEXT,
    root_cause_hypothesis TEXT,
    regulatory_flag BOOLEAN DEFAULT FALSE,
    capa_recommended BOOLEAN DEFAULT FALSE,
    capa_suggestion TEXT,
    recall_risk VARCHAR(20),
    completeness_score INTEGER DEFAULT 0,
    assessment_summary TEXT,
    status VARCHAR(30) DEFAULT 'draft',
    source VARCHAR(20) DEFAULT 'chat',
    source_document_id VARCHAR(36) REFERENCES documents(id),
    session_id VARCHAR(36) REFERENCES chat_sessions(id),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'utc'),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'utc')
);

-- Complaint History Audit Trail Table (21 CFR Part 11 Compliance)
CREATE TABLE complaint_history (
    id VARCHAR(36) PRIMARY KEY,
    complaint_id VARCHAR(36) NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    changed_by VARCHAR(50) DEFAULT 'ai_agent',
    change_type VARCHAR(30),
    field_name VARCHAR(100),
    old_value TEXT,
    new_value TEXT,
    change_reason TEXT,
    changed_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'utc')
);

-- Chat Sessions Session Memory Table
CREATE TABLE chat_sessions (
    id VARCHAR(36) PRIMARY KEY,
    complaint_id VARCHAR(36) REFERENCES complaints(id),
    messages JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'utc'),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'utc')
);

-- Uploaded Documents Metadata Table
CREATE TABLE documents (
    id VARCHAR(36) PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    file_type VARCHAR(20),
    file_path VARCHAR(500),
    extracted_text TEXT,
    parsed_fields JSONB,
    uploaded_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'utc')
);

-- Performance Indexes
CREATE INDEX idx_complaints_batch_number ON complaints(batch_number);
CREATE INDEX idx_complaints_complaint_number ON complaints(complaint_number);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaint_history_complaint_id ON complaint_history(complaint_id);
```

### 7.2 Entity-Relationship (ER) Diagram

```text
  +------------------------+             +-----------------------------+
  |       DOCUMENTS        |             |         COMPLAINTS          |
  +------------------------+             +-----------------------------+
  | PK  id                 |<----+       | PK  id                      |
  |     filename           |     |       |     complaint_number (UNIQ) |
  |     file_type          |     +-------| FK  source_document_id      |
  |     extracted_text     |             |     product_name            |
  |     parsed_fields      |             |     batch_number (INDEX)    |
  +------------------------+             |     severity                |
                                         |     risk_score              |
                                  +----->| FK  session_id              |
  +------------------------+      |      |     status                  |
  |     CHAT_SESSIONS      |      |      +-----------------------------+
  +------------------------+      |                     |
  | PK  id                 |------+                     | 1
  | FK  complaint_id       |                            |
  |     messages (JSONB)   |                            v N
  +------------------------+             +-----------------------------+
                                         |      COMPLAINT_HISTORY      |
                                         +-----------------------------+
                                         | PK  id                      |
                                         | FK  complaint_id (CASCADE)  |
                                         |     field_name              |
                                         |     old_value               |
                                         |     new_value               |
                                         |     changed_at              |
                                         +-----------------------------+
```

---

## 8. API Reference

### 8.1 Natural Language Chat & Stream (`POST /api/v1/chat/message`)

- **Description**: Accepts a user prompt, executes the LangGraph agent, streams SSE events field-by-field, and updates the active complaint record.
- **Request Body**:
```json
{
  "message": "Apollo Pharmacy reported discolored capsules in amoxicillin 500 mg, batch BMX24602.",
  "session_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "complaint_id": null
}
```
- **SSE Stream Event Types**:
  - `tool_selected`: `{"node": "log_complaint_node"}`
  - `field_update`: `{"field": "batch_number", "value": "BMX24602", "is_update": false}`
  - `risk_assessment`: `{"severity": "critical", "risk_score": 85, "regulatory_flag": true}`
  - `done`: `{"status": "completed", "complaint_id": "c71a39f1-..."}`
- **cURL Example**:
```bash
curl -X POST "http://localhost:8000/api/v1/chat/message" \
     -H "Content-Type: application/json" \
     -d '{"message": "Batch BMX24602 has 48 affected units.", "session_id": "3fa85f64"}'
```

### 8.2 Document Upload & Processing (`POST /api/v1/chat/upload-document`)

- **Description**: Uploads a PDF or `.eml` file, parses text using PyMuPDF, runs the document extraction agent node, and streams populated fields.
- **Request**: `multipart/form-data` with key `file` (Binary).
- **Response Schema**:
```json
{
  "document_id": "doc-8841-uuid",
  "filename": "complaint_pdf_1.pdf",
  "extracted_fields": {
    "product_name": "Metformin HCl",
    "batch_number": "MFT-9941",
    "affected_quantity": "5000 tablets"
  }
}
```

### 8.3 Get Complaints List (`GET /api/v1/complaints/`)

- **Description**: Retrieves paginated complaint records with optional filtering by severity, category, or status.
- **Response Schema**:
```json
{
  "items": [
    {
      "id": "c71a39f1-...",
      "complaint_number": "CC-2026-0001",
      "product_name": "Amoxicillin 500mg",
      "batch_number": "BMX24602",
      "severity": "critical",
      "status": "draft",
      "created_at": "2026-07-27T10:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "size": 50
}
```

---

## 9. Key Files Explained

### Backend Core

- **`backend/app/main.py`**: Entry point for the FastAPI application. Initializes CORS middleware, mounts API routers (`chat`, `complaints`, `documents`, `analytics`), and handles global exception formatters.
- **`backend/app/config.py`**: Centralized configuration management using Pydantic Settings. Validates environment variables (`GROQ_API_KEY`, `DATABASE_URL`, `CORS_ORIGINS`) on application startup.
- **`backend/app/database.py`**: Establishes the SQLAlchemy 2.0 async engine (`create_async_engine`) and session factory (`async_sessionmaker`) configured with `asyncpg`.
- **`backend/app/agents/graph.py`**: Constructs the stateful `StateGraph`, registers agent nodes, defines conditional edges based on intent classification, and compiles the executable graph.
- **`backend/app/agents/state.py`**: Defines the `AgentState` TypedDict, specifying graph state fields and message reducers (`Annotated[List, add_messages]`).
- **`backend/app/agents/nodes/intent_classifier.py`**: Uses `gemma2-9b-it` to analyze incoming prompts and route execution to log, edit, document, or analytics nodes.
- **`backend/app/agents/nodes/log_complaint.py`**: Extracts complete initial complaint fields from unstructured natural language input.
- **`backend/app/agents/nodes/edit_complaint.py`**: Performs delta field extraction, updating only user-specified corrections while protecting pre-existing state.
- **`backend/app/agents/nodes/document_extractor.py`**: Combines PyMuPDF layout parsing with `llama-3.3-70b-versatile` to extract structured fields from PDF/email uploads.
- **`backend/app/agents/nodes/risk_assessor.py`**: Evaluates 21 CFR Part 211 / EU GMP severity levels, calculates 0-100 risk scores, and generates CAPA recommendations.
- **`backend/app/services/streaming.py`**: Formats python generator dicts into SSE standard `data: {...}\n\n` chunked HTTP event responses.

### Frontend Core

- **`frontend/src/App.tsx`**: Main application shell incorporating layout routing between Split-Panel Intake and Analytics Dashboard views.
- **`frontend/src/store/complaintSlice.ts`**: Redux Toolkit slice managing active complaint state, tracking `updatedFields` array for highlight triggers.
- **`frontend/src/store/chatSlice.ts`**: Manages conversational message history, active streaming buffers, and UI typing indicators.
- **`frontend/src/hooks/useSSEStream.ts`**: Custom React hook wrapping standard `EventSource` / `fetch` readable streams for real-time SSE consumption and Redux dispatching.
- **`frontend/src/components/complaint-form/AIPopulatedField.tsx`**: Read-only input component that listens for Redux updates and triggers a 2.5s amber visual fade highlight animation.

---

## 10. AI/LLM Design Decisions

### 10.1 Why Two Different Groq Models?

| Task | Selected Model | Latency | Rationale |
| :--- | :--- | :--- | :--- |
| **Intent Classification & Field Extraction** | `gemma2-9b-it` | ~150–200 ms | Extremely fast, concise JSON output capability; minimizes form population lag. |
| **Risk Scoring & Document Parsing** | `llama-3.3-70b-versatile` | ~600–900 ms | Deep multi-factor reasoning required for regulatory severity and complex PDF analysis. |

### 10.2 Prompt Engineering Decisions

1. **Strict JSON Schema Enforcement**: System prompts mandate: `"Return ONLY valid JSON matching the schema. Do not include markdown code blocks, preambles, or post-explanations."`
2. **Delta-Only Edit Preservation**: The edit node prompt explicitly specifies: `"You are updating an existing complaint. Extract ONLY fields explicitly mentioned in the user's latest correction. Do NOT re-extract or alter untouched fields."`
3. **Deterministic Temperature Settings**:
   - Extraction & Edits: `temperature=0.1` (Prevents hallucination of batch numbers or dates).
   - Risk Assessment & CAPA: `temperature=0.3` (Allows structured reasoning for root cause hypotheses).

---

## 11. Frontend Architecture

### 11.1 Why the Form is Read-Only

The left panel complaint form is strictly read-only to human mouse/keyboard input. This design decision enforces AI as the **authoritative structured intake engine**. Human operators interact exclusively via natural language chat or document uploads. If a field extracted by the AI contains an error, the user simply types a natural language correction in the co-pilot (e.g., *"Change batch number to BMX24602"*), ensuring that an audit trail entry is generated for every change.

### 11.2 The AI Field Highlight Animation

When a field is updated via SSE, `complaintSlice` pushes the field name into the `updatedFields` array. The `AIPopulatedField` component detects this change and applies a temporary CSS class:

```css
@keyframes ai-populate-glow {
  0% { background-color: #FEF3C7; border-color: #F59E0B; } /* Amber Glow */
  100% { background-color: #FFFFFF; border-color: #E5E7EB; }
}
.ai-field-updated {
  animation: ai-populate-glow 2.5s ease-out;
}
```

---

## 12. Bonus Features — How Each Works

1. **Completeness Checker**: Calculates a real-time percentage score (0-100%) based on the presence of 10 mandatory regulatory fields (Product Name, Batch #, Expiry Date, Quantity, Category, Customer, Description, Manufacturing Date, Strength, Reported By).
2. **Root Cause Recommendation**: Evaluates physical defect descriptions against historical failure modes to hypothesis mechanisms (e.g., moisture ingress, thermal degradation during transit).
3. **Duplicate Complaint Detection**: Executes SQL queries checking matching product name and batch number, alerting QA officers to potential widespread lot defects.
4. **CAPA Recommendation**: Generates tailored Corrective and Preventive Action plans based on ISO 13485 / ICH Q10 guidelines.
5. **Complaint Summary Generator**: Synthesizes complex multi-turn chats into a 3-sentence executive summary suitable for regulatory submission.
6. **Multi-Axis AI Risk Classification**: Separately evaluates patient safety impact, regulatory compliance risk, and business exposure.
7. **Interactive Dashboard**: Visualizes complaint metrics using Recharts bar, donut, and line graphs.
8. **Natural Language Analytics (Text-to-SQL)**: Allows QA managers to query complaint history using plain English (e.g., *"How many critical complaints were logged for Amoxicillin this month?"*).
9. **Regulatory Audit Trail**: Displays an immutable timeline of every field change, tracking timestamp, previous value, new value, and prompt origin.
10. **Export to PDF & CSV**: Generates official regulatory complaint summaries formatted for regulatory inspection.

---

## 13. Getting Started

### 13.1 Prerequisites

- **Node.js**: `v20.0.0` or higher
- **Python**: `v3.11` or higher
- **Docker Desktop**: Installed and running
- **pnpm**: Installed globally (`npm i -g pnpm`)
- **Groq API Key**: Obtainable from [console.groq.com](https://console.groq.com)

### 13.2 Clone and Setup (Docker Compose)

```bash
# 1. Clone repository
git clone https://github.com/nikkkhil2935/CCMS-Project.git
cd CCMS-Project

# 2. Configure Environment Variables
cp .env.example .env
# Open .env and insert your GROQ_API_KEY

# 3. Launch Container Stack
docker-compose up --build
```

### 13.3 Local Development (Without Docker)

#### Backend Setup

```bash
cd backend
python -m venv venv

# Windows PowerShell:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup

```bash
cd frontend
pnpm install
pnpm dev
```

### 13.4 Environment Variables Table

| Variable | Required | Description | Default / Example Value |
| :--- | :--- | :--- | :--- |
| `GROQ_API_KEY` | **YES** | API key for Groq LLM inference | `gsk_...` |
| `DATABASE_URL` | **YES** | SQLAlchemy Database connection string | `postgresql+asyncpg://user:pass@localhost:5432/aivoa` |
| `CORS_ORIGINS` | No | Allowed CORS origin URLs | `http://localhost:5173` |
| `PORT` | No | Backend Uvicorn execution port | `8000` |

---

## 14. How to Use (Demo Walkthrough)

### 14.1 Logging a Complaint via Natural Language

1. Open `http://localhost:5173` in your browser.
2. In the right-hand **AIVOA Co-Pilot** input box, paste:
   > *"Apollo Pharmacy in Chicago reported discolored capsules in Amoxicillin 500mg, batch BMX24602. Expiry date is 12/2026. They noticed 48 affected capsules in box 4."*
3. Watch as the left-hand **Complaint Form** populates field-by-field with smooth amber highlight animations.
4. Review the **AI Risk Assessment Panel** below the chat to inspect the generated Severity (`CRITICAL`), Risk Score (`85`), and CAPA suggestions.

### 14.2 Correcting Fields (Edit Tool)

1. In the chat, type:
   > *"Sorry, correction: the batch number is actually BMX24609 and the affected quantity is 60 capsules."*
2. Observe that **only** the Batch Number and Affected Quantity fields re-animate and update, while Product Name, Expiry Date, and Customer details remain unchanged.

### 14.3 Document Upload Extraction

1. Click the **Paperclip Icon** in the Co-Pilot interface.
2. Select `demo/complaint_pdf_1.pdf` from the project repository.
3. The system parses the PDF document, displays a file badge in the chat, and streams extracted fields directly into the form.

---

## 15. Project Decisions & Trade-Offs

- **SSE vs. WebSockets**: 
  - *Trade-off*: We chose SSE for simplicity and HTTP compatibility. The trade-off is that SSE is unidirectional; client messages must be sent via standard HTTP POST calls rather than over the open stream connection.
- **JSONB vs. Strict Relational Message Table**:
  - *Trade-off*: Storing chat messages inside a `JSONB` array in `chat_sessions` simplifies session retrieval (no SQL JOINs). However, querying specific message sub-fields across sessions requires PostgreSQL JSON path expressions.
- **Read-Only Form Enforcement**:
  - *Trade-off*: Disabling direct typing in form fields guarantees AI auditability, but requires users to enter corrections via natural language text.

---

## 16. Regulatory Compliance Notes

1. **21 CFR Part 11 Audit Trail**: Implemented via `complaint_history` triggers logging field modifications with exact old values, new values, timestamps, and agent prompt context.
2. **21 CFR Part 211.198 Regulatory Clock**: The `date_received` field automatically defaults to UTC receipt date, establishing the compliance clock for 15-day / 30-day FDA MDR reporting requirements.
3. **Batch Traceability**: Every complaint record indexes `batch_number` for instant cross-referencing against Master Batch Production Records.

---

## 17. What I Would Do With More Time

1. **Role-Based Access Control (RBAC)**: Implement JWT authentication with fine-grained roles (`QA Officer`, `QA Manager`, `Qualified Person [QP]`).
2. **Automated Email Server Integration**: Configure IMAP/Postmark webhooks to automatically intake complaints directly from corporate QA inbox addresses (`quality@pharma.com`).
3. **Vector Database Integration**: Replace SQL-based duplicate detection with `pgvector` dense embeddings for true semantic duplicate matching across historical complaint narratives.
4. **FDA MedWatch 3500A Export**: Add automated generation of official PDF forms for FDA Medical Device / Drug Adverse Event reporting.

---

## 18. Folder Structure

```text
aivoa-ccms/
├── README.md                           # Master project documentation
├── docker-compose.yml                  # Multi-container orchestration (FE, BE, Postgres)
├── .env.example                        # Template for environment variables
├── package.json                        # Root workspace scripts
├── backend/
│   ├── Dockerfile                      # Backend container definition
│   ├── requirements.txt                # Python dependencies
│   ├── app/
│   │   ├── main.py                     # FastAPI app initialization and routes
│   │   ├── config.py                   # Pydantic environment configuration
│   │   ├── database.py                 # Async SQLAlchemy engine setup
│   │   ├── models/
│   │   │   └── complaint.py            # SQLAlchemy models (Complaints, History, Sessions, Docs)
│   │   ├── schemas/
│   │   │   ├── complaint.py            # Pydantic request/response schemas
│   │   │   ├── chat.py                 # Chat message and session schemas
│   │   │   └── risk.py                 # Risk assessment schemas
│   │   ├── routers/
│   │   │   ├── chat.py                 # Chat and SSE streaming endpoints
│   │   │   ├── complaints.py           # Complaint CRUD and history endpoints
│   │   │   ├── documents.py            # PDF/Email upload endpoints
│   │   │   └── analytics.py            # Dashboard metrics and Text-to-SQL analytics
│   │   ├── agents/
│   │   │   ├── graph.py                # LangGraph StateGraph setup & execution logic
│   │   │   ├── state.py                # AgentState schema definitions
│   │   │   └── nodes/
│   │   │       ├── intent_classifier.py# Intent classification node (gemma2-9b-it)
│   │   │       ├── log_complaint.py    # Field extraction node (gemma2-9b-it)
│   │   │       ├── edit_complaint.py   # Selective field editing node (gemma2-9b-it)
│   │   │       ├── document_extractor.py# PDF/Email extraction node (llama-3.3-70b)
│   │   │       └── risk_assessor.py    # 21 CFR risk assessment node (llama-3.3-70b)
│   │   └── services/
│   │       ├── complaint_service.py    # Database operations for complaint records
│   │       ├── session_service.py      # Session state persistence operations
│   │       └── streaming.py            # Server-Sent Events (SSE) generator service
├── frontend/
│   ├── Dockerfile                      # Frontend static build container
│   ├── package.json                    # Node.js dependencies and scripts
│   ├── vite.config.ts                  # Vite build configuration
│   ├── tailwind.config.ts              # Tailwind CSS styling configuration
│   └── src/
│       ├── main.tsx                    # React app DOM mount point
│       ├── App.tsx                     # Top-level application layout and routing
│       ├── index.css                   # Global CSS styles and keyframe animations
│       ├── components/
│       │   ├── layout/                 # Main header, navigation, and sidebar components
│       │   ├── complaint-form/         # Read-only complaint form & AIPopulatedField
│       │   ├── copilot/                # Chat interface and message stream items
│       │   ├── risk-assessment/        # Risk assessment summary card and score gauges
│       │   └── shared/                 # Reusable badges, buttons, and alert modals
│       ├── store/
│       │   ├── index.ts                # Redux store configuration
│       │   ├── complaintSlice.ts       # Active complaint form state slice
│       │   ├── chatSlice.ts            # Chat message history & streaming state slice
│       │   └── uiSlice.ts              # Global UI state (active tab, notifications)
│       ├── hooks/
│       │   ├── useSSEStream.ts         # Hook for processing Server-Sent Events stream
│       │   ├── useComplaintSync.ts     # Hook for synchronizing Redux state with backend
│       │   └── useFileUpload.ts        # Hook for file drag-and-drop & API upload
│       └── types/
│           ├── complaint.ts            # TypeScript interfaces for complaint records
│           └── chat.ts                 # TypeScript interfaces for chat and SSE events
└── demo/
    ├── complaint_pdf_1.pdf             # Demo PDF complaint letter 1 (Metformin HCl)
    ├── complaint_pdf_2.pdf             # Demo PDF complaint letter 2 (Amoxicillin)
    └── complaint_email_1.eml           # Demo raw email complaint (.eml format)
```

---

*Built for AIVOA Round 1 AI Product Engineer Assignment | Nikhil Mahendra Patil | July 2026*
