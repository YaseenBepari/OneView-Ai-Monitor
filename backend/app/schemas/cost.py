"""Cost-related response DTOs."""

from typing import Optional

from pydantic import BaseModel


class TrendPoint(BaseModel):
    """Single point on a cost trend chart."""
    label: str
    cost: float
    previous: Optional[float] = None
    usage: Optional[float] = None


class BreakdownItem(BaseModel):
    """Single item in a cost breakdown."""
    name: str
    value: float
    change: float = 0.0
    color: str = "#3b82f6"
    pct: Optional[float] = None


class OverviewData(BaseModel):
    """Executive overview dashboard data."""
    current_month_cost: float
    previous_month_cost: float
    variance_pct: float
    forecast_cost: float
    budget_total: float
    budget_used_pct: float
    budget_remaining: float
    potential_savings: float
    opportunity_count: int
    monthly_trend: list[TrendPoint]
    provider_breakdown: list[BreakdownItem]
    team_breakdown: list[BreakdownItem]
    daily_burn_rate: float
    data_quality_score: float = 95.2


class FilterMetadata(BaseModel):
    """Available filter values."""
    teams: list[dict]
    providers: list[dict]
    services: list[dict]
    environments: list[dict]
    regions: list[dict]
    applications: list[dict]
    date_range: dict


class PieSlice(BaseModel):
    """Single slice for a pie chart."""
    name: str
    value: float
    color: str = "#3b82f6"
    pct: float = 0.0


class CostMatrixRow(BaseModel):
    """One row of the spend / total cost matrix."""
    label: str
    raw_cost: float = 0.0
    discount: float = 0.0
    actual_spend: float = 0.0
    tax: float = 0.0
    total_cost: float = 0.0
    budget: float = 0.0
    variance: float = 0.0


class TimeSeriesPoint(BaseModel):
    """Single point in a time-series breakdown."""
    label: str
    total_cost: float = 0.0


class UploadDashboardData(BaseModel):
    """Full dashboard data generated from uploaded datasets."""
    # Summary metrics
    total_records: int
    total_cost: float
    total_budget: float
    budget_variance: float
    avg_cost_per_record: float

    # Pie charts
    provider_pie: list[PieSlice]
    category_pie: list[PieSlice]
    department_pie: list[PieSlice]

    # Cost matrix
    cost_matrix_by_provider: list[CostMatrixRow]
    cost_matrix_by_department: list[CostMatrixRow]
    cost_matrix_by_service: list[CostMatrixRow]

    # Time-series breakdowns
    daily_trend: list[TimeSeriesPoint]
    monthly_trend: list[TimeSeriesPoint]
    yearly_trend: list[TimeSeriesPoint]

    # Existing overview-compatible data
    provider_breakdown: list[BreakdownItem]
    team_breakdown: list[BreakdownItem]
    monthly_trend_chart: list[TrendPoint]
