"""Seed database from the FinOps Excel file."""
import os
import sys
import pandas as pd
from datetime import datetime, date
import uuid

# Add backend dir to pythonpath
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database.connection import SessionLocal, engine, Base
from app.database import models

EXCEL_PATH = r"C:\Users\yasee\OneDrive\Documents\Downloads\Cloud_Finpos_Hackathon-main\Cloud_Finpos_Hackathon-main\FinOps_DE_Team_Complete (2).xlsx"

def reset_database():
    """Drop and recreate all tables."""
    print("Resetting database...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    print("Database reset complete.")

def parse_date(date_val):
    if pd.isna(date_val):
        return datetime.utcnow().date()
    if isinstance(date_val, datetime):
        return date_val.date()
    if isinstance(date_val, str):
        try:
            return datetime.fromisoformat(date_val).date()
        except:
            pass
    return datetime.utcnow().date()

def parse_float(val):
    try:
        return float(val) if not pd.isna(val) else 0.0
    except:
        return 0.0

def seed():
    db = SessionLocal()
    xls = pd.ExcelFile(EXCEL_PATH, engine="openpyxl")
    
    run_id = str(uuid.uuid4())
    run = models.IngestionRun(
        run_id=run_id,
        source_name="FinOps_DE_Team_Complete (2).xlsx",
        source_type="excel",
        source_reference=EXCEL_PATH,
        provider="All",
        status="completed",
        started_at=datetime.utcnow(),
        completed_at=datetime.utcnow()
    )
    db.add(run)
    db.commit()

    print("Seeding Raw Transactions...")
    df_raw = pd.read_excel(xls, sheet_name="📊 Raw Transactions", skiprows=3, header=None)
    records = []
    
    # Store dimensions to create them
    providers = set()
    teams = set()
    apps = set()
    envs = set()
    regions = set()
    resources = set()

    for _, row in df_raw.iterrows():
        try:
            record_id = str(row[0])
            if pd.isna(row[0]) or not str(row[0]).startswith(('REC-', 'TXN-')):
                continue
            
            usage_date = parse_date(row[1])
            provider = str(row[9])
            account_id = str(row[10])
            region = str(row[12])
            team_name = str(row[13])
            app_name = str(row[15])
            env = str(row[16])
            resource_name = str(row[17])
            resource_id = str(row[20])
            cost_amount = parse_float(row[33])
            usage_quantity = parse_float(row[39])

            providers.add(provider)
            teams.add(team_name)
            apps.add((app_name, team_name))
            envs.add(env)
            regions.add((region, provider))
            resources.add((resource_id, resource_name, provider, region, team_name, app_name, env))

            records.append(models.CloudCostRecord(
                run_id=run_id,
                source_name="excel",
                provider=provider,
                source_record_reference=record_id,
                account_id=account_id,
                usage_date=usage_date,
                service_name="Compute",  # Defaulting
                cost_amount=cost_amount,
                currency_code="USD",
                resource_id=resource_id,
                resource_name=resource_name,
                region=region,
                usage_quantity=usage_quantity,
                team_name=team_name,
                application_name=app_name,
                environment=env,
                deduplication_key=str(uuid.uuid4()),
                created_at=datetime.utcnow()
            ))
        except Exception as e:
            print(f"Error parsing row: {e}")

    db.bulk_save_objects(records)
    db.commit()

    print("Seeding Dimensions...")
    prov_map = {}
    for p in providers:
        obj = models.DimProvider(provider_code=p.upper(), provider_name=p)
        db.add(obj)
        db.commit()
        prov_map[p] = obj.id

    team_map = {}
    for t in teams:
        obj = models.DimTeam(team_code=t.upper().replace(" ", "_"), team_name=t)
        db.add(obj)
        db.commit()
        team_map[t] = obj.id

    app_map = {}
    for a, t in apps:
        obj = models.DimApplication(application_code=a.upper().replace(" ", "_"), application_name=a, team_id=team_map.get(t))
        db.add(obj)
        db.commit()
        app_map[a] = obj.id

    env_map = {}
    for e in envs:
        obj = models.DimEnvironment(environment_code=e.upper(), environment_name=e)
        db.add(obj)
        db.commit()
        env_map[e] = obj.id
        
    region_map = {}
    for r, p in regions:
        obj = models.DimRegion(region_code=r, region_name=r, provider_id=prov_map.get(p))
        db.add(obj)
        db.commit()
        region_map[r] = obj.id

    res_map = {}
    for rid, rname, p, r, t, a, e in resources:
        obj = models.DimResource(
            resource_identifier=rid,
            resource_name=rname,
            provider_id=prov_map.get(p),
            region_id=region_map.get(r),
            team_id=team_map.get(t),
            application_id=app_map.get(a),
            environment_id=env_map.get(e)
        )
        db.add(obj)
        db.commit()
        res_map[rid] = obj.id

    print("Seeding Aggregates (Daily and Monthly)...")
    # Generate daily/monthly aggregates from Raw Transactions
    df_raw['usage_date'] = pd.to_datetime(df_raw[1], errors='coerce')
    df_raw['cost_amount'] = pd.to_numeric(df_raw[33], errors='coerce').fillna(0)
    df_raw['provider'] = df_raw[9]
    df_raw['team_name'] = df_raw[13]
    df_raw['app_name'] = df_raw[15]
    
    # Daily
    daily = df_raw.groupby(['usage_date', 'team_name', 'app_name', 'provider'])['cost_amount'].sum().reset_index()
    daily_records = []
    for _, row in daily.iterrows():
        if pd.isna(row['usage_date']): continue
        daily_records.append(models.AggDailyCost(
            cost_date=row['usage_date'].date(),
            team_id=team_map.get(row['team_name']),
            application_id=app_map.get(row['app_name']),
            provider_id=prov_map.get(row['provider']),
            cost_usd=row['cost_amount']
        ))
    db.bulk_save_objects(daily_records)
    
    # Monthly
    df_raw['month_start'] = df_raw['usage_date'].dt.to_period('M').dt.to_timestamp()
    monthly = df_raw.groupby(['month_start', 'team_name', 'app_name', 'provider'])['cost_amount'].sum().reset_index()
    monthly_records = []
    for _, row in monthly.iterrows():
        if pd.isna(row['month_start']): continue
        monthly_records.append(models.AggMonthlyCost(
            month_start_date=row['month_start'].date(),
            team_id=team_map.get(row['team_name']),
            application_id=app_map.get(row['app_name']),
            provider_id=prov_map.get(row['provider']),
            cost_usd=row['cost_amount']
        ))
    db.bulk_save_objects(monthly_records)
    db.commit()

    print("Seeding Anomalies...")
    df_an = pd.read_excel(xls, sheet_name="⚠️ Anomaly Detection", skiprows=3, header=None)
    anomalies = []
    for _, row in df_an.iterrows():
        if pd.isna(row[0]) or not str(row[0]).startswith(('AN-', 'ANO-')): continue
        anomalies.append(models.Anomaly(
            anomaly_date=parse_date(row[5]),
            team_id=team_map.get(str(row[1])),
            application_id=app_map.get(str(row[2])),
            resource_id=res_map.get(str(row[3])),
            provider_id=prov_map.get(str(row[4])),
            anomaly_type=str(row[11]),
            severity=str(row[12]),
            baseline_cost_usd=parse_float(row[13]),
            actual_cost_usd=parse_float(row[14]),
            variance_pct=parse_float(row[16]),
            description=str(row[18])
        ))
    db.bulk_save_objects(anomalies)
    db.commit()

    print("Seeding Forecasts...")
    df_fc = pd.read_excel(xls, sheet_name="🔮 Forecasts", skiprows=3, header=None)
    forecasts = []
    for _, row in df_fc.iterrows():
        if pd.isna(row[0]) or not str(row[0]).startswith(('FC-', 'FCST-')): continue
        forecasts.append(models.ForecastCost(
            forecast_date=parse_date(row[4]),
            team_id=team_map.get(str(row[1])),
            provider_id=prov_map.get(str(row[3])),
            forecast_amount_usd=parse_float(row[10]),
            confidence_lower_bound_usd=parse_float(row[15]),
            confidence_upper_bound_usd=parse_float(row[16]),
            forecast_method=str(row[18])
        ))
    db.bulk_save_objects(forecasts)
    db.commit()

    print("Seeding Optimization Opportunities...")
    df_op = pd.read_excel(xls, sheet_name="💡 Optimization Center", skiprows=3, header=None)
    opts = []
    for _, row in df_op.iterrows():
        if pd.isna(row[0]) or not str(row[0]).startswith('OPP-'): continue
        opts.append(models.OptimizationOpportunity(
            opportunity_type=str(row[7]),
            team_id=team_map.get(str(row[1])),
            resource_id=res_map.get(str(row[3])),
            provider_id=prov_map.get(str(row[5])),
            current_monthly_cost_usd=parse_float(row[10]),
            estimated_savings_monthly_usd=parse_float(row[11]),
            recommendation=str(row[21]),
            status=str(row[9]),
            priority=50 if str(row[8]).lower() == 'medium' else (90 if str(row[8]).lower() == 'high' else 20)
        ))
    db.bulk_save_objects(opts)
    db.commit()
    
    print("Seeding Budgets from Overview sheet (mocked)...")
    db.add(models.BudgetTarget(
        month_start_date=date(2026, 6, 1),
        budget_amount_usd=400000.0,
    ))
    db.commit()

    db.close()
    print("Done seeding database!")

if __name__ == "__main__":
    reset_database()
    seed()
