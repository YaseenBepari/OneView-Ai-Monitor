import os
import shutil
import pandas as pd
import numpy as np
import smtplib
from email.message import EmailMessage
from fastapi import APIRouter, UploadFile, File, HTTPException, Request, Form
from app.schemas.upload import UploadResponse
from app.schemas.base import BaseResponse, success_response
from app.schemas.cost import (
    UploadDashboardData, PieSlice, CostMatrixRow,
    TimeSeriesPoint, BreakdownItem, TrendPoint,
)

router = APIRouter(tags=["upload"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "onika")
ALLOWED_EXTENSIONS = ('.csv', '.xlsx', '.xls')

# Color palettes
PROVIDER_COLORS = {"AWS": "#f59e0b", "Azure": "#3b82f6", "GCP": "#34a853", "Oracle": "#e11d48", "IBM": "#8b5cf6"}
CATEGORY_COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"]
DEPT_COLORS = ["#7c3aed", "#14b8a6", "#ec4899", "#3b82f6", "#f59e0b", "#ef4444", "#06b6d4", "#84cc16"]
TEAM_COLORS = ["#7c3aed", "#14b8a6", "#ec4899", "#3b82f6", "#f59e0b", "#ef4444", "#06b6d4", "#84cc16"]


@router.post("", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(ALLOWED_EXTENSIONS):
        raise HTTPException(status_code=400, detail="Only CSV and Excel (.xlsx, .xls) files are accepted")

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return UploadResponse(success=True, rows_inserted=0, message=f"File {file.filename} saved successfully")


def _read_file(path: str) -> pd.DataFrame:
    """Read a CSV or Excel file into a DataFrame."""
    if path.lower().endswith(('.xlsx', '.xls')):
        return pd.read_excel(path, engine='openpyxl')
    return pd.read_csv(path)


def _safe_sum(series: pd.Series) -> float:
    return round(float(series.sum()), 2)


def _build_pie(df: pd.DataFrame, group_col: str, value_col: str, colors: list | dict) -> list[PieSlice]:
    """Build pie chart slices grouped by a column."""
    grouped = df.groupby(group_col)[value_col].sum().sort_values(ascending=False)
    total = grouped.sum() or 1
    slices = []
    for i, (name, val) in enumerate(grouped.items()):
        if isinstance(colors, dict):
            color = colors.get(str(name), CATEGORY_COLORS[i % len(CATEGORY_COLORS)])
        else:
            color = colors[i % len(colors)]
        slices.append(PieSlice(
            name=str(name),
            value=round(float(val), 2),
            color=color,
            pct=round(float(val) / float(total) * 100, 1),
        ))
    return slices


def _build_cost_matrix(df: pd.DataFrame, group_col: str, col_map: dict) -> list[CostMatrixRow]:
    """Build cost matrix rows grouped by a column."""
    agg_cols = {}
    for field, src_col in col_map.items():
        if src_col in df.columns:
            agg_cols[field] = (src_col, 'sum')

    if not agg_cols:
        return []

    grouped = df.groupby(group_col).agg(**agg_cols).reset_index()
    grouped = grouped.sort_values(list(agg_cols.keys())[0] if agg_cols else group_col, ascending=False)

    rows = []
    for _, row in grouped.iterrows():
        rows.append(CostMatrixRow(
            label=str(row[group_col]),
            raw_cost=round(float(row.get('raw_cost', 0)), 2),
            discount=round(float(row.get('discount', 0)), 2),
            actual_spend=round(float(row.get('actual_spend', 0)), 2),
            tax=round(float(row.get('tax', 0)), 2),
            total_cost=round(float(row.get('total_cost', 0)), 2),
            budget=round(float(row.get('budget', 0)), 2),
            variance=round(float(row.get('variance', 0)), 2),
        ))
    return rows


@router.post("/process", response_model=BaseResponse[UploadDashboardData])
async def process_uploads(request: Request):
    """Parse all files in onika/ and return rich dashboard data."""
    if not os.path.exists(UPLOAD_DIR):
        raise HTTPException(status_code=400, detail="No files found to process")

    files = [f for f in os.listdir(UPLOAD_DIR) if f.lower().endswith(ALLOWED_EXTENSIONS)]
    if not files:
        raise HTTPException(status_code=400, detail="No supported files found in upload directory")

    # Read and concatenate all files
    frames = []
    for filename in files:
        try:
            file_path = os.path.join(UPLOAD_DIR, filename)
            df = _read_file(file_path)
            frames.append(df)
        except Exception as e:
            raise HTTPException(status_code=422, detail=f"Error reading {filename}: {str(e)}")

    df = pd.concat(frames, ignore_index=True)

    # --- Auto-detect column mapping ---
    cols = {c.lower().strip(): c for c in df.columns}

    def find_col(*candidates: str) -> str | None:
        for c in candidates:
            cl = c.lower().strip()
            if cl in cols:
                return cols[cl]
        return None

    col_provider = find_col('cloud provider', 'provider', 'cloud_provider')
    col_service = find_col('service name', 'service_name', 'service')
    col_category = find_col('cost category', 'cost_category', 'category')
    col_department = find_col('department', 'dept')
    col_team = find_col('team', 'team_name')
    col_date = find_col('date', 'usage_date')
    col_month = find_col('month')
    col_raw_cost = find_col('raw cost ($)', 'raw cost', 'raw_cost', 'cost_amount')
    col_discount = find_col('discount ($)', 'discount')
    col_actual_spend = find_col('actual spend ($)', 'actual spend', 'actual_spend')
    col_tax = find_col('tax ($)', 'tax')
    col_total_cost = find_col('total cost ($)', 'total cost', 'total_cost')
    col_budget = find_col('budget ($)', 'budget')
    col_budget_var = find_col('budget variance ($)', 'budget variance', 'budget_variance')

    # --- Dynamic Fallback for Any Dataset ---
    cat_cols = [c for c in df.columns if df[c].dtype == 'object' or df[c].dtype.name == 'category']
    used_cats = {col_provider, col_service, col_category, col_department, col_team, col_date, col_month}
    avail_cats = [c for c in cat_cols if c not in used_cats]

    def get_cat_fallback():
        if avail_cats:
            return avail_cats.pop(0)
        elif cat_cols:
            return cat_cols[0]
        return None

    if not col_provider: col_provider = get_cat_fallback()
    if not col_category: col_category = get_cat_fallback()
    if not col_department: col_department = get_cat_fallback()
    if not col_service: col_service = get_cat_fallback()
    if not col_team: col_team = get_cat_fallback()

    if not col_date and not col_month:
        date_candidates = [c for c in df.columns if 'date' in c.lower() or 'time' in c.lower() or 'month' in c.lower()]
        if date_candidates:
            col_date = date_candidates[0]

    # Determine numeric columns for cost if none found
    num_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]
    used_nums = {col_raw_cost, col_discount, col_actual_spend, col_tax, col_total_cost, col_budget, col_budget_var}
    avail_nums = [c for c in num_cols if c not in used_nums]

    # Determine the primary cost column
    cost_col = col_total_cost or col_actual_spend or col_raw_cost
    if not cost_col and avail_nums:
        cost_candidates = [c for c in avail_nums if any(k in c.lower() for k in ['cost', 'spend', 'amount', 'total', 'price'])]
        if cost_candidates:
            cost_col = cost_candidates[-1]
            avail_nums.remove(cost_col)
        else:
            cost_col = avail_nums.pop()
        col_total_cost = cost_col  # Map it so it appears in the matrix

    if not cost_col:
        raise HTTPException(status_code=422, detail="Cannot find any numeric cost column in the dataset")

    # Fill NaN in numeric cols with 0
    numeric_cols = [c for c in [col_raw_cost, col_discount, col_actual_spend, col_tax, col_total_cost, col_budget, col_budget_var] if c]
    for c in numeric_cols:
        df[c] = pd.to_numeric(df[c], errors='coerce').fillna(0)

    # Parse dates
    if col_date:
        df[col_date] = pd.to_datetime(df[col_date], errors='coerce')
        df['_date'] = df[col_date]
    elif col_month:
        df['_date'] = pd.to_datetime(df[col_month], format='%Y-%m', errors='coerce')
    else:
        df['_date'] = pd.NaT

    # --- Summary metrics ---
    total_records = len(df)
    total_cost = _safe_sum(df[cost_col])
    total_budget = _safe_sum(df[col_budget]) if col_budget else 0
    budget_variance = _safe_sum(df[col_budget_var]) if col_budget_var else round(total_budget - total_cost, 2)
    avg_cost = round(total_cost / total_records, 2) if total_records > 0 else 0

    # --- Cost column mapping for matrix ---
    matrix_col_map = {}
    if col_raw_cost: matrix_col_map['raw_cost'] = col_raw_cost
    if col_discount: matrix_col_map['discount'] = col_discount
    if col_actual_spend: matrix_col_map['actual_spend'] = col_actual_spend
    if col_tax: matrix_col_map['tax'] = col_tax
    if col_total_cost: matrix_col_map['total_cost'] = col_total_cost
    if col_budget: matrix_col_map['budget'] = col_budget
    if col_budget_var: matrix_col_map['variance'] = col_budget_var

    # --- Pie Charts ---
    provider_pie = _build_pie(df, col_provider, cost_col, PROVIDER_COLORS) if col_provider else []
    category_pie = _build_pie(df, col_category, cost_col, CATEGORY_COLORS) if col_category else []
    department_pie = _build_pie(df, col_department, cost_col, DEPT_COLORS) if col_department else []

    # --- Cost Matrix ---
    cost_matrix_provider = _build_cost_matrix(df, col_provider, matrix_col_map) if col_provider else []
    cost_matrix_dept = _build_cost_matrix(df, col_department, matrix_col_map) if col_department else []
    cost_matrix_service = _build_cost_matrix(df, col_service, matrix_col_map) if col_service else []

    # --- Time-series breakdowns ---
    daily_trend = []
    monthly_trend = []
    yearly_trend = []

    valid_dates = df[df['_date'].notna()]
    if len(valid_dates) > 0:
        # Daily
        daily = valid_dates.groupby(valid_dates['_date'].dt.date)[cost_col].sum().sort_index()
        daily_trend = [TimeSeriesPoint(label=str(d), total_cost=round(float(v), 2)) for d, v in daily.items()]

        # Monthly
        valid_dates = valid_dates.copy()
        valid_dates['_ym'] = valid_dates['_date'].dt.to_period('M')
        monthly = valid_dates.groupby('_ym')[cost_col].sum().sort_index()
        monthly_trend = [TimeSeriesPoint(label=str(m), total_cost=round(float(v), 2)) for m, v in monthly.items()]

        # Yearly
        valid_dates['_y'] = valid_dates['_date'].dt.year
        yearly = valid_dates.groupby('_y')[cost_col].sum().sort_index()
        yearly_trend = [TimeSeriesPoint(label=str(int(y)), total_cost=round(float(v), 2)) for y, v in yearly.items()]

    # --- Provider breakdown (BreakdownItem for overview compatibility) ---
    provider_breakdown = []
    if col_provider:
        prov_grouped = df.groupby(col_provider)[cost_col].sum().sort_values(ascending=False)
        for i, (name, val) in enumerate(prov_grouped.items()):
            provider_breakdown.append(BreakdownItem(
                name=str(name), value=round(float(val), 2), change=0,
                color=PROVIDER_COLORS.get(str(name), CATEGORY_COLORS[i % len(CATEGORY_COLORS)]),
            ))

    # --- Team breakdown ---
    team_breakdown = []
    if col_team:
        team_grouped = df.groupby(col_team)[cost_col].sum().sort_values(ascending=False).head(10)
        for i, (name, val) in enumerate(team_grouped.items()):
            team_breakdown.append(BreakdownItem(
                name=str(name), value=round(float(val), 2), change=0,
                color=TEAM_COLORS[i % len(TEAM_COLORS)],
            ))

    # --- Monthly trend chart (TrendPoint for overview compatibility) ---
    monthly_trend_chart = []
    if len(monthly_trend) > 0:
        for i, pt in enumerate(monthly_trend):
            prev = monthly_trend[i - 1].total_cost if i > 0 else None
            monthly_trend_chart.append(TrendPoint(
                label=pt.label, cost=pt.total_cost, previous=prev,
            ))

    data = UploadDashboardData(
        total_records=total_records,
        total_cost=total_cost,
        total_budget=total_budget,
        budget_variance=budget_variance,
        avg_cost_per_record=avg_cost,
        provider_pie=provider_pie,
        category_pie=category_pie,
        department_pie=department_pie,
        cost_matrix_by_provider=cost_matrix_provider,
        cost_matrix_by_department=cost_matrix_dept,
        cost_matrix_by_service=cost_matrix_service,
        daily_trend=daily_trend,
        monthly_trend=monthly_trend,
        yearly_trend=yearly_trend,
        provider_breakdown=provider_breakdown,
        team_breakdown=team_breakdown,
        monthly_trend_chart=monthly_trend_chart,
    )
    return success_response(data, request)


@router.post("/send-report")
async def send_report(email: str = Form(...), file: UploadFile = File(...)):
    """Send the generated dashboard PDF to the given email using SMTP."""
    try:
        pdf_content = await file.read()
        
        msg = EmailMessage()
        msg['Subject'] = 'FinOps Intelligence Dashboard Report'
        msg['From'] = 'yaseenbepari2002@gmail.com'
        msg['To'] = email
        msg.set_content("Please find your generated FinOps Dashboard Report attached as a PDF.")
        
        msg.add_attachment(pdf_content, maintype='application', subtype='pdf', filename='FinOps_Report.pdf')
        
        with smtplib.SMTP('smtp.gmail.com', 587) as server:
            server.starttls()
            server.login('yaseenbepari2002@gmail.com', 'xngu cuzc xabj giqi')
            server.send_message(msg)
            
        return {"success": True, "message": f"Report successfully sent to {email}"}
    except Exception as e:
        print(f"Error sending email: {e}")
        raise HTTPException(status_code=500, detail=str(e))
