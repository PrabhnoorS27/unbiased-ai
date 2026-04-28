from google.cloud import bigquery
from config.settings import get_settings
import datetime

settings = get_settings()
client = bigquery.Client(project=settings.google_cloud_project)
DATASET = settings.bigquery_dataset


def _table(name: str) -> str:
    return f"{settings.google_cloud_project}.{DATASET}.{name}"


def insert_bias_report(report: dict) -> None:
    rows = [{
        **report,
        "created_at": datetime.datetime.utcnow().isoformat(),
    }]
    errors = client.insert_rows_json(_table("bias_reports"), rows)
    if errors:
        raise RuntimeError(f"BigQuery insert errors: {errors}")


def insert_audit_log(record: dict) -> None:
    rows = [{**record, "created_at": datetime.datetime.utcnow().isoformat()}]
    errors = client.insert_rows_json(_table("audit_logs"), rows)
    if errors:
        raise RuntimeError(f"BigQuery insert errors: {errors}")


def insert_policy_decision(decision: dict) -> None:
    rows = [{**decision, "created_at": datetime.datetime.utcnow().isoformat()}]
    errors = client.insert_rows_json(_table("policy_decisions"), rows)
    if errors:
        raise RuntimeError(f"BigQuery insert errors: {errors}")


def insert_debate_session(session: dict) -> None:
    rows = [{**session, "created_at": datetime.datetime.utcnow().isoformat()}]
    errors = client.insert_rows_json(_table("debate_sessions"), rows)
    if errors:
        raise RuntimeError(f"BigQuery insert errors: {errors}")


def get_recent_bias_reports(limit: int = 20) -> list:
    query = f"""
        SELECT * FROM `{_table("bias_reports")}`
        ORDER BY created_at DESC
        LIMIT {limit}
    """
    return [dict(row) for row in client.query(query).result()]
