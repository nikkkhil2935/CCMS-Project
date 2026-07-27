import json
import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, text
from datetime import datetime, timedelta
from pydantic import BaseModel
from typing import Optional

from app.database import get_db
from app.models.complaint import Complaint
from app.config import settings

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/summary")
async def get_analytics_summary(db: AsyncSession = Depends(get_db)):
    total_res = await db.execute(select(func.count(Complaint.id)))
    total_complaints = total_res.scalar() or 0

    critical_res = await db.execute(select(func.count(Complaint.id)).where(Complaint.severity == "critical"))
    critical_count = critical_res.scalar() or 0

    major_res = await db.execute(select(func.count(Complaint.id)).where(Complaint.severity == "major"))
    major_count = major_res.scalar() or 0

    minor_res = await db.execute(select(func.count(Complaint.id)).where(Complaint.severity == "minor"))
    minor_count = minor_res.scalar() or 0

    avg_comp_res = await db.execute(select(func.avg(Complaint.completeness_score)))
    avg_completeness = round(float(avg_comp_res.scalar() or 0), 1)

    open_res = await db.execute(select(func.count(Complaint.id)).where(Complaint.status.in_(["draft", "logged", "under_investigation"])))
    open_count = open_res.scalar() or 0

    return {
        "total_complaints": total_complaints,
        "by_severity": {
            "critical": critical_count,
            "major": major_count,
            "minor": minor_count
        },
        "avg_completeness": avg_completeness,
        "open_count": open_count
    }


@router.get("/dashboard")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    now = datetime.utcnow()
    thirty_days_ago = now - timedelta(days=30)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    # KPI: total this month
    month_total_res = await db.execute(
        select(func.count(Complaint.id)).where(Complaint.created_at >= month_start)
    )
    month_total = month_total_res.scalar() or 0

    # KPI: open complaints
    open_res = await db.execute(
        select(func.count(Complaint.id)).where(
            Complaint.status.in_(["draft", "logged", "under_investigation"])
        )
    )
    open_count = open_res.scalar() or 0

    # KPI: under investigation
    under_inv_res = await db.execute(
        select(func.count(Complaint.id)).where(Complaint.status == "under_investigation")
    )
    under_inv_count = under_inv_res.scalar() or 0

    # KPI: closed
    closed_res = await db.execute(
        select(func.count(Complaint.id)).where(Complaint.status == "closed")
    )
    closed_count = closed_res.scalar() or 0

    # KPI: regulatory flags
    reg_flag_res = await db.execute(
        select(func.count(Complaint.id)).where(Complaint.regulatory_flag == True)
    )
    reg_flag_count = reg_flag_res.scalar() or 0

    # KPI: total all time
    total_res = await db.execute(select(func.count(Complaint.id)))
    total_all = total_res.scalar() or 0

    # Severity chart: last 30 days grouped by day
    sev_res = await db.execute(
        select(
            Complaint.severity,
            func.date(Complaint.created_at).label("day"),
            func.count(Complaint.id).label("count")
        ).where(Complaint.created_at >= thirty_days_ago)
        .group_by(Complaint.severity, func.date(Complaint.created_at))
        .order_by(func.date(Complaint.created_at))
    )
    severity_rows = sev_res.all()

    # Build severity chart data by day
    severity_by_day: dict = {}
    for row in severity_rows:
        day_str = str(row.day)
        if day_str not in severity_by_day:
            severity_by_day[day_str] = {"day": day_str, "critical": 0, "major": 0, "minor": 0}
        if row.severity in ("critical", "major", "minor"):
            severity_by_day[day_str][row.severity] = row.count
    severity_chart = list(severity_by_day.values())

    # Category donut chart
    cat_res = await db.execute(
        select(Complaint.complaint_category, func.count(Complaint.id).label("count"))
        .where(Complaint.complaint_category.isnot(None))
        .group_by(Complaint.complaint_category)
        .order_by(func.count(Complaint.id).desc())
    )
    category_data = [
        {"name": row.complaint_category.replace("_", " ").title(), "value": row.count}
        for row in cat_res.all()
    ]

    # Weekly trend: last 12 weeks
    twelve_weeks_ago = now - timedelta(weeks=12)
    week_res = await db.execute(
        select(
            func.strftime("%Y-W%W", Complaint.created_at).label("week"),
            func.count(Complaint.id).label("count")
        ).where(Complaint.created_at >= twelve_weeks_ago)
        .group_by(func.strftime("%Y-W%W", Complaint.created_at))
        .order_by(func.strftime("%Y-W%W", Complaint.created_at))
    )
    weekly_trend = [{"week": row.week, "complaints": row.count} for row in week_res.all()]

    # Top 5 products by complaint volume
    prod_res = await db.execute(
        select(Complaint.product_name, func.count(Complaint.id).label("count"))
        .where(Complaint.product_name.isnot(None))
        .group_by(Complaint.product_name)
        .order_by(func.count(Complaint.id).desc())
        .limit(5)
    )
    top_products = [
        {"product": row.product_name, "count": row.count}
        for row in prod_res.all()
    ]

    # Recent 10 complaints
    recent_res = await db.execute(
        select(Complaint).order_by(Complaint.created_at.desc()).limit(10)
    )
    recent_complaints = []
    for c in recent_res.scalars().all():
        recent_complaints.append({
            "id": c.id,
            "complaint_number": c.complaint_number,
            "product_name": c.product_name,
            "batch_number": c.batch_number,
            "severity": c.severity,
            "status": c.status,
            "risk_score": c.risk_score,
            "regulatory_flag": c.regulatory_flag,
            "created_at": c.created_at.isoformat() if c.created_at else None,
        })

    return {
        "kpis": {
            "total_this_month": month_total,
            "total_all_time": total_all,
            "open": open_count,
            "under_investigation": under_inv_count,
            "closed": closed_count,
            "regulatory_flags": reg_flag_count,
        },
        "severity_chart": severity_chart,
        "category_chart": category_data,
        "weekly_trend": weekly_trend,
        "top_products": top_products,
        "recent_complaints": recent_complaints,
    }


@router.get("/duplicates")
async def get_duplicate_groups(db: AsyncSession = Depends(get_db)):
    """Find batches with 2+ complaints — potential duplicates."""
    res = await db.execute(
        select(
            Complaint.batch_number,
            func.count(Complaint.id).label("count"),
            func.group_concat(Complaint.id).label("ids"),
            func.group_concat(Complaint.complaint_number).label("numbers"),
            func.group_concat(Complaint.product_name).label("products"),
        )
        .where(Complaint.batch_number.isnot(None))
        .group_by(Complaint.batch_number)
        .having(func.count(Complaint.id) >= 2)
        .order_by(func.count(Complaint.id).desc())
        .limit(10)
    )
    rows = res.all()
    groups = []
    for row in rows:
        ids = row.ids.split(",") if row.ids else []
        numbers = row.numbers.split(",") if row.numbers else []
        products_list = row.products.split(",") if row.products else []
        groups.append({
            "batch_number": row.batch_number,
            "count": row.count,
            "complaints": [
                {"id": ids[i], "number": numbers[i] if i < len(numbers) else "", "product": products_list[i] if i < len(products_list) else ""}
                for i in range(len(ids))
            ]
        })
    return {"duplicate_groups": groups}


class NLQueryRequest(BaseModel):
    question: str


@router.post("/nl-query")
async def natural_language_query(req: NLQueryRequest, db: AsyncSession = Depends(get_db)):
    """Convert natural language question to SQL and return results."""
    from groq import Groq

    schema_desc = """
    Table: complaints
    Columns: id (text), complaint_number (text), product_name (text), product_strength (text),
    product_type (text), dosage_form (text), batch_number (text), manufacturing_date (text),
    expiry_date (text), affected_quantity (text), complaint_source (text), complaint_category (text),
    complaint_description (text), customer_name (text), customer_type (text), date_received (text),
    reported_by (text), severity (text: critical|major|minor), priority (text),
    risk_score (integer 1-100), recommended_action (text), root_cause_hypothesis (text),
    regulatory_flag (boolean), capa_recommended (boolean), capa_suggestion (text),
    recall_risk (text: high|medium|low|none), completeness_score (integer),
    assessment_summary (text), status (text: draft|logged|under_investigation|capa_issued|closed),
    source (text), created_at (datetime), updated_at (datetime)
    """

    client = Groq(api_key=settings.GROQ_API_KEY)
    prompt = f"""You are a SQL expert. Given this SQLite schema:
{schema_desc}

Convert this user question to a valid SQLite SELECT query. Return ONLY the SQL query, nothing else.
Do NOT use LIMIT unless the user asks for a specific count.
Safety: Only SELECT queries allowed — never UPDATE/DELETE/DROP.

User question: {req.question}

SQL:"""

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL_FAST,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=300,
            temperature=0
        )
        sql_raw = response.choices[0].message.content.strip()
        # Clean up any markdown code fences
        sql = re.sub(r"```sql|```", "", sql_raw).strip()

        # Safety check — only allow SELECT
        if not sql.lower().startswith("select"):
            raise HTTPException(status_code=400, detail="Only SELECT queries are allowed.")

        result = await db.execute(text(sql))
        rows = result.fetchall()
        keys = list(result.keys()) if rows else []
        data = [dict(zip(keys, row)) for row in rows]

        return {
            "question": req.question,
            "sql": sql,
            "columns": keys,
            "rows": data,
            "count": len(data)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Query failed: {str(e)}")
