import uuid
from datetime import datetime
from typing import Optional, List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import desc, or_, and_
from app.models.complaint import Complaint, ComplaintHistory

async def generate_complaint_number(db: AsyncSession) -> str:
    year = datetime.utcnow().year
    stmt = select(Complaint).order_by(desc(Complaint.created_at)).limit(1)
    result = await db.execute(stmt)
    last_complaint = result.scalars().first()
    
    counter = 1
    if last_complaint and last_complaint.complaint_number:
        try:
            parts = last_complaint.complaint_number.split("-")
            if len(parts) == 3 and parts[1] == str(year):
                counter = int(parts[2]) + 1
        except Exception:
            pass
            
    return f"CC-{year}-{counter:04d}"

async def create_complaint(db: AsyncSession, complaint_data: Dict[str, Any], session_id: Optional[str] = None) -> Complaint:
    complaint_num = await generate_complaint_number(db)
    
    complaint = Complaint(
        id=str(uuid.uuid4()),
        complaint_number=complaint_num,
        session_id=session_id,
        status="draft",
        **{k: v for k, v in complaint_data.items() if hasattr(Complaint, k) and k not in ["id", "complaint_number"]}
    )
    db.add(complaint)
    
    # Log initial creation in history
    history = ComplaintHistory(
        id=str(uuid.uuid4()),
        complaint_id=complaint.id,
        changed_by="ai_agent",
        change_type="created",
        field_name="complaint_record",
        old_value=None,
        new_value=complaint_num,
        change_reason="Complaint created via AI agent"
    )
    db.add(history)
    
    await db.commit()
    return await get_complaint_by_id(db, complaint.id)

async def update_complaint(db: AsyncSession, complaint_id: str, updates: Dict[str, Any], changed_by: str = "ai_agent") -> Complaint:
    stmt = select(Complaint).options(selectinload(Complaint.history)).where(Complaint.id == complaint_id)
    res = await db.execute(stmt)
    complaint = res.scalars().first()
    
    if not complaint:
        raise ValueError(f"Complaint with ID {complaint_id} not found.")

    for field, new_val in updates.items():
        if hasattr(complaint, field) and field not in ["id", "complaint_number", "created_at"]:
            old_val = getattr(complaint, field)
            if str(old_val) != str(new_val):
                setattr(complaint, field, new_val)
                # Track in audit log
                history = ComplaintHistory(
                    id=str(uuid.uuid4()),
                    complaint_id=complaint.id,
                    changed_by=changed_by,
                    change_type="field_updated",
                    field_name=field,
                    old_value=str(old_val) if old_val is not None else None,
                    new_value=str(new_val) if new_val is not None else None,
                    change_reason=f"Updated field {field}"
                )
                db.add(history)

    complaint.updated_at = datetime.utcnow()
    await db.commit()
    return await get_complaint_by_id(db, complaint_id)

async def get_complaint_by_id(db: AsyncSession, complaint_id: str) -> Optional[Complaint]:
    stmt = select(Complaint).options(selectinload(Complaint.history)).where(Complaint.id == complaint_id)
    res = await db.execute(stmt)
    return res.scalars().first()

async def find_duplicate_complaints(db: AsyncSession, batch_number: Optional[str], product_name: Optional[str]) -> List[Complaint]:
    if not batch_number and not product_name:
        return []
        
    conditions = []
    if batch_number:
        conditions.append(Complaint.batch_number == batch_number)
    if product_name:
        conditions.append(Complaint.product_name.ilike(f"%{product_name}%"))

    stmt = select(Complaint).where(or_(*conditions)).order_by(desc(Complaint.created_at)).limit(5)
    res = await db.execute(stmt)
    return res.scalars().all()
