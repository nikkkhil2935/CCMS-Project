# AIVOA CCMS — Sample Demonstration Prompts

Use these exact sample prompts to demonstrate the capabilities of the AIVOA AI Co-Pilot:

---

### Prompt 1: Natural Language Complaint Log (FDF Product)
> "Apollo Pharmacy reported discolored capsules in amoxicillin capsules 500 mg. They received the complaint from a patient. Batch number not available yet."

**Expected Behavior:**
- Form fills `product_name="Amoxicillin Capsules"`, `product_strength="500 mg"`, `dosage_form="Capsules"`, `customer_name="Apollo Pharmacy"`, `complaint_category="physical_defect"`.
- Each updated field highlights with an amber glow and AI badge.
- AI Risk Assessment panel updates: Severity = Major, Risk Score = 70+, Completeness Score = 40-50%.

---

### Prompt 2: Selective Field Correction (Edit Tool)
> "Sorry, the batch number is BMX24602 and the affected quantity is 48 capsules."

**Expected Behavior:**
- LangGraph intent classifier triggers `edit_complaint_tool`.
- ONLY `batch_number` and `affected_quantity` fields flash yellow and update on the form.
- All existing fields (`product_name`, `customer_name`, etc.) remain completely unchanged.
- Risk Assessment recalculates with updated batch traceability.

---

### Prompt 3: Natural Language Complaint Log (API Product)
> "Cipla's QA team flagged a contamination issue with our atorvastatin calcium API, batch ATV251104B, manufactured November 2025. They found black particles in 10 kg of material from a 50 kg drum."

**Expected Behavior:**
- Form populates API specific fields (`product_name="Atorvastatin Calcium API"`, `product_type="API"`, `complaint_category="contamination"`).
- AI Risk Assessment flags `regulatory_flag=True` and severity as `Critical` due to particulate contamination.

---

### Prompt 4: Document Upload (PDF / Email)
1. Click the file attachment icon 📎 or drag `demo/complaint_pdf_1.pdf` into the Co-Pilot panel.
2. Watch `document_extraction_tool` parse text using PyMuPDF and Groq `llama-3.3-70b-versatile`.
3. All fields (Batch `MFH260712A`, Customer `Sunrise Pharmaceuticals`, Quantity `25 kg from Drum No. 3`, Dates) populate simultaneously.

---

### Prompt 5: Query & Executive Summary
> "Summarize this complaint for QA Manager review."

**Expected Behavior:**
- Co-Pilot generates a 1-paragraph executive summary suitable for email distribution.
