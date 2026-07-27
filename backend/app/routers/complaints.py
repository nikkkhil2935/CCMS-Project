import io
import csv
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import desc, func

from app.database import get_db
from app.models.complaint import Complaint, ComplaintHistory
from app.schemas.complaint import ComplaintResponse, ComplaintUpdate, ComplaintHistorySchema
from app.services.complaint_service import get_complaint_by_id, update_complaint
from app.config import settings

router = APIRouter(prefix="/complaints", tags=["Complaints"])


@router.get("", response_model=List[ComplaintResponse])
async def list_complaints(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    severity: Optional[str] = None,
    product_name: Optional[str] = None,
    batch_number: Optional[str] = None,
    customer_name: Optional[str] = None,
    category: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    sort_by: Optional[str] = "created_at",
    sort_dir: Optional[str] = "desc",
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Complaint).options(selectinload(Complaint.history))
    if status:
        stmt = stmt.where(Complaint.status == status)
    if severity:
        stmt = stmt.where(Complaint.severity == severity)
    if product_name:
        stmt = stmt.where(Complaint.product_name.ilike(f"%{product_name}%"))
    if batch_number:
        stmt = stmt.where(Complaint.batch_number.ilike(f"%{batch_number}%"))
    if customer_name:
        stmt = stmt.where(Complaint.customer_name.ilike(f"%{customer_name}%"))
    if category:
        stmt = stmt.where(Complaint.complaint_category == category)
    if date_from:
        stmt = stmt.where(Complaint.created_at >= date_from)
    if date_to:
        stmt = stmt.where(Complaint.created_at <= date_to + " 23:59:59")

    # Sorting
    sort_col = getattr(Complaint, sort_by, Complaint.created_at)
    if sort_dir == "asc":
        stmt = stmt.order_by(sort_col.asc())
    else:
        stmt = stmt.order_by(sort_col.desc())

    offset = (page - 1) * limit
    stmt = stmt.offset(offset).limit(limit)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/count")
async def count_complaints(
    status: Optional[str] = None,
    severity: Optional[str] = None,
    product_name: Optional[str] = None,
    batch_number: Optional[str] = None,
    customer_name: Optional[str] = None,
    category: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(func.count(Complaint.id))
    if status:
        stmt = stmt.where(Complaint.status == status)
    if severity:
        stmt = stmt.where(Complaint.severity == severity)
    if product_name:
        stmt = stmt.where(Complaint.product_name.ilike(f"%{product_name}%"))
    if batch_number:
        stmt = stmt.where(Complaint.batch_number.ilike(f"%{batch_number}%"))
    if customer_name:
        stmt = stmt.where(Complaint.customer_name.ilike(f"%{customer_name}%"))
    if category:
        stmt = stmt.where(Complaint.complaint_category == category)
    if date_from:
        stmt = stmt.where(Complaint.created_at >= date_from)
    if date_to:
        stmt = stmt.where(Complaint.created_at <= date_to + " 23:59:59")
    res = await db.execute(stmt)
    return {"count": res.scalar() or 0}


@router.get("/export-csv")
async def export_complaints_csv(
    status: Optional[str] = None,
    severity: Optional[str] = None,
    product_name: Optional[str] = None,
    batch_number: Optional[str] = None,
    category: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Complaint)
    if status:
        stmt = stmt.where(Complaint.status == status)
    if severity:
        stmt = stmt.where(Complaint.severity == severity)
    if product_name:
        stmt = stmt.where(Complaint.product_name.ilike(f"%{product_name}%"))
    if batch_number:
        stmt = stmt.where(Complaint.batch_number.ilike(f"%{batch_number}%"))
    if category:
        stmt = stmt.where(Complaint.complaint_category == category)
    if date_from:
        stmt = stmt.where(Complaint.created_at >= date_from)
    if date_to:
        stmt = stmt.where(Complaint.created_at <= date_to + " 23:59:59")
    stmt = stmt.order_by(desc(Complaint.created_at))
    result = await db.execute(stmt)
    complaints = result.scalars().all()

    output = io.StringIO()
    writer = csv.writer(output)
    headers = [
        "complaint_number", "product_name", "batch_number", "complaint_category",
        "severity", "status", "risk_score", "regulatory_flag", "capa_recommended",
        "customer_name", "date_received", "created_at", "complaint_description"
    ]
    writer.writerow(headers)
    for c in complaints:
        writer.writerow([
            c.complaint_number, c.product_name, c.batch_number, c.complaint_category,
            c.severity, c.status, c.risk_score, c.regulatory_flag, c.capa_recommended,
            c.customer_name, c.date_received,
            c.created_at.isoformat() if c.created_at else "",
            c.complaint_description
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=complaints_export.csv"}
    )


@router.get("/{complaint_id}", response_model=ComplaintResponse)
async def get_complaint(
    complaint_id: str,
    db: AsyncSession = Depends(get_db)
):
    complaint = await get_complaint_by_id(db, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint


@router.patch("/{complaint_id}", response_model=ComplaintResponse)
async def patch_complaint(
    complaint_id: str,
    updates: ComplaintUpdate,
    db: AsyncSession = Depends(get_db)
):
    update_dict = updates.model_dump(exclude_unset=True)
    try:
        updated = await update_complaint(db, complaint_id, update_dict, changed_by="user_api")
        return updated
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.patch("/{complaint_id}/status")
async def advance_status(
    complaint_id: str,
    payload: dict,
    db: AsyncSession = Depends(get_db)
):
    new_status = payload.get("status")
    valid_statuses = ["draft", "logged", "under_investigation", "capa_issued", "closed"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    try:
        updated = await update_complaint(
            db, complaint_id, {"status": new_status}, changed_by="qa_officer"
        )
        return {"status": "ok", "new_status": new_status, "complaint_number": updated.complaint_number}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{complaint_id}/finalize", response_model=ComplaintResponse)
async def finalize_complaint(
    complaint_id: str,
    db: AsyncSession = Depends(get_db)
):
    complaint = await get_complaint_by_id(db, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    updated = await update_complaint(db, complaint_id, {"status": "logged"}, changed_by="user_qa_manager")
    return updated


@router.get("/{complaint_id}/history", response_model=List[ComplaintHistorySchema])
async def get_complaint_history(
    complaint_id: str,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(ComplaintHistory).where(
        ComplaintHistory.complaint_id == complaint_id
    ).order_by(ComplaintHistory.changed_at.asc())
    res = await db.execute(stmt)
    return res.scalars().all()


@router.post("/{complaint_id}/export-pdf")
async def export_complaint_pdf(
    complaint_id: str,
    db: AsyncSession = Depends(get_db)
):
    complaint = await get_complaint_by_id(db, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    from reportlab.lib.pagesizes import A4
    from reportlab.lib import colors
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
    from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
    from datetime import datetime as dt

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=15*mm, bottomMargin=15*mm,
                            leftMargin=20*mm, rightMargin=20*mm)
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle('Title', parent=styles['Heading1'], fontSize=16,
                                  textColor=colors.HexColor('#1A56DB'), spaceAfter=4)
    subtitle_style = ParagraphStyle('Subtitle', parent=styles['Normal'], fontSize=9,
                                     textColor=colors.HexColor('#6B7280'), spaceAfter=12)
    section_style = ParagraphStyle('Section', parent=styles['Heading2'], fontSize=11,
                                    textColor=colors.HexColor('#111827'), spaceAfter=6,
                                    spaceBefore=12, borderPad=4)
    body_style = ParagraphStyle('Body', parent=styles['Normal'], fontSize=9,
                                 textColor=colors.HexColor('#374151'), leading=14)
    label_style = ParagraphStyle('Label', parent=styles['Normal'], fontSize=8,
                                  textColor=colors.HexColor('#9CA3AF'), spaceBefore=0)

    sev_color = {"critical": "#DC2626", "major": "#D97706", "minor": "#059669"}.get(complaint.severity or "", "#6B7280")

    story = []
    # Header
    story.append(Paragraph("AIVOA Pharmaceutical QMS", subtitle_style))
    story.append(Paragraph(f"Customer Complaint Report — {complaint.complaint_number}", title_style))
    story.append(Paragraph(f"Generated: {dt.utcnow().strftime('%Y-%m-%d %H:%M UTC')} | Status: {(complaint.status or 'draft').upper()} | 21 CFR Part 211.198 Compliant", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E5E7EB')))
    story.append(Spacer(1, 6))

    def field_table(rows):
        data = [[Paragraph(f"<b>{k}</b>", label_style), Paragraph(str(v) if v else "—", body_style)] for k, v in rows]
        t = Table(data, colWidths=[55*mm, 110*mm])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#F9FAFB')),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#6B7280')),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('ROWBACKGROUNDS', (0, 0), (-1, -1), [colors.white, colors.HexColor('#F9FAFB')]),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
            ('PADDING', (0, 0), (-1, -1), 5),
        ]))
        return t

    story.append(Paragraph("1. PRODUCT & BATCH IDENTIFICATION", section_style))
    story.append(field_table([
        ("Product Name", complaint.product_name),
        ("Product Strength", complaint.product_strength),
        ("Dosage Form", complaint.dosage_form),
        ("Batch / Lot Number", complaint.batch_number),
        ("Manufacturing Date", complaint.manufacturing_date),
        ("Expiry Date", complaint.expiry_date),
        ("Affected Quantity", complaint.affected_quantity),
    ]))
    story.append(Spacer(1, 8))

    story.append(Paragraph("2. COMPLAINT DETAILS", section_style))
    story.append(field_table([
        ("Complaint Number", complaint.complaint_number),
        ("Date Received", complaint.date_received),
        ("Category", (complaint.complaint_category or "").replace("_", " ").title()),
        ("Source", complaint.complaint_source),
        ("Customer Name", complaint.customer_name),
        ("Customer Type", complaint.customer_type),
        ("Reported By", complaint.reported_by),
    ]))
    story.append(Spacer(1, 4))
    if complaint.complaint_description:
        story.append(Paragraph("<b>Description:</b>", label_style))
        story.append(Paragraph(complaint.complaint_description, body_style))
    story.append(Spacer(1, 8))

    story.append(Paragraph("3. AI RISK ASSESSMENT", section_style))
    story.append(field_table([
        ("Severity", (complaint.severity or "").upper()),
        ("Priority", complaint.priority),
        ("Risk Score", f"{complaint.risk_score}/100" if complaint.risk_score else "—"),
        ("Recall Risk", (complaint.recall_risk or "").upper()),
        ("Regulatory Flag", "YES ⚠" if complaint.regulatory_flag else "No"),
        ("CAPA Recommended", "YES" if complaint.capa_recommended else "No"),
    ]))
    if complaint.assessment_summary:
        story.append(Spacer(1, 4))
        story.append(Paragraph("<b>Assessment Summary:</b>", label_style))
        story.append(Paragraph(complaint.assessment_summary, body_style))
    if complaint.root_cause_hypothesis:
        story.append(Spacer(1, 4))
        story.append(Paragraph("<b>Root Cause Hypothesis:</b>", label_style))
        story.append(Paragraph(complaint.root_cause_hypothesis, body_style))
    if complaint.capa_recommended and complaint.capa_suggestion:
        story.append(Spacer(1, 4))
        story.append(Paragraph("<b>CAPA Suggestion:</b>", label_style))
        story.append(Paragraph(complaint.capa_suggestion, body_style))
    story.append(Spacer(1, 8))

    # Audit trail
    if complaint.history:
        story.append(Paragraph("4. AUDIT TRAIL", section_style))
        audit_data = [["Timestamp", "Changed By", "Field", "Old Value", "New Value"]]
        for h in sorted(complaint.history, key=lambda x: x.changed_at):
            audit_data.append([
                h.changed_at.strftime("%Y-%m-%d %H:%M") if h.changed_at else "—",
                h.changed_by or "—",
                h.field_name or "—",
                (h.old_value or "—")[:40],
                (h.new_value or "—")[:40],
            ])
        at = Table(audit_data, colWidths=[32*mm, 25*mm, 30*mm, 38*mm, 40*mm])
        at.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1A56DB')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTSIZE', (0, 0), (-1, -1), 7.5),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#EFF6FF')]),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
            ('PADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(at)

    doc.build(story)
    buffer.seek(0)
    return Response(
        content=buffer.read(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=complaint_{complaint.complaint_number}.pdf"}
    )


@router.post("/{complaint_id}/email-summary")
async def generate_email_summary(
    complaint_id: str,
    db: AsyncSession = Depends(get_db)
):
    complaint = await get_complaint_by_id(db, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    from groq import Groq
    client = Groq(api_key=settings.GROQ_API_KEY)

    prompt = f"""You are a pharmaceutical QA professional. Write a professional, concise customer response email for this complaint.

Complaint #{complaint.complaint_number}
Product: {complaint.product_name or 'Unknown'} | Batch: {complaint.batch_number or 'Unknown'}
Category: {(complaint.complaint_category or '').replace('_', ' ')} | Severity: {complaint.severity or 'Unknown'}
Description: {complaint.complaint_description or 'No description'}
Recommended Action: {complaint.recommended_action or 'Under review'}
CAPA: {complaint.capa_suggestion if complaint.capa_recommended else 'None planned'}

Write a professional email acknowledging the complaint, summarizing our findings, and explaining next steps.
Format: Subject line on first line, then blank line, then email body. Keep it under 200 words."""

    response = client.chat.completions.create(
        model=settings.GROQ_MODEL_FAST,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=400,
        temperature=0.3
    )
    email_text = response.choices[0].message.content.strip()
    return {"email_draft": email_text, "complaint_number": complaint.complaint_number}
