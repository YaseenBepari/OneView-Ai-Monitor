import pandas as pd
from datetime import datetime
from fastapi import HTTPException, status
from app.repositories.upload_repository import UploadRepository

REQUIRED_COLUMNS = {
    'provider', 'account_id', 'usage_date', 'service_name',
    'cost_amount', 'currency_code', 'team_name'
}

class UploadService:
    def __init__(self, repository: UploadRepository):
        self.repository = repository

    def process_upload(self, file_path: str) -> dict:
        # Validate file presence
        if not file_path:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No file path provided"
            )

        # Read file with pandas (auto-detect CSV or Excel)
        try:
            if file_path.lower().endswith(('.xlsx', '.xls')):
                df = pd.read_excel(file_path, engine='openpyxl')
            else:
                df = pd.read_csv(file_path)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file: {str(e)}"
            )

        # Validate columns
        missing_cols = REQUIRED_COLUMNS - set(df.columns)
        if missing_cols:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Missing required columns: {missing_cols}"
            )

        # Convert and validate data
        try:
            df['usage_date'] = pd.to_datetime(df['usage_date']).dt.date
            df['cost_amount'] = pd.to_numeric(df['cost_amount'])
            records = df.fillna('').to_dict('records')
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Data conversion failed: {str(e)}"
            )

        # Insert records
        try:
            count = self.repository.bulk_insert(records)
            return {
                "success": True,
                "rows_inserted": count,
                "message": "Data imported successfully"
            }
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Database error: {str(e)}"
            )