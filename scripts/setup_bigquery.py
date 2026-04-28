"""
Setup BigQuery dataset and tables for Unbiased AI Toolkit.
Run once: python setup_bigquery.py
"""
import json
import os
from pathlib import Path
from dotenv import load_dotenv
from google.cloud import bigquery

load_dotenv(dotenv_path=Path(__file__).parent.parent / ".env")

PROJECT = os.environ["GOOGLE_CLOUD_PROJECT"]
DATASET = os.environ.get("BIGQUERY_DATASET", "unbiased_ai")
LOCATION = os.environ.get("BIGQUERY_LOCATION", "US")
SCHEMAS_DIR = Path(__file__).parent.parent / "bigquery" / "schemas"

client = bigquery.Client(project=PROJECT)

# Create dataset
dataset_id = f"{PROJECT}.{DATASET}"
dataset = bigquery.Dataset(dataset_id)
dataset.location = LOCATION
dataset = client.create_dataset(dataset, exists_ok=True)
print(f"✓ Dataset ready: {dataset_id}")

# Tables to create
TABLES = [
    "bias_reports",
    "audit_logs",
    "policy_decisions",
    "debate_sessions",
]

for table_name in TABLES:
    schema_file = SCHEMAS_DIR / f"{table_name}.json"
    if schema_file.exists():
        with open(schema_file) as f:
            schema_def = json.load(f)
        schema = [
            bigquery.SchemaField(
                col["name"], col["type"],
                mode=col.get("mode", "NULLABLE")
            )
            for col in schema_def
        ]
    else:
        # Minimal fallback schema
        schema = [
            bigquery.SchemaField("data", "STRING", mode="NULLABLE"),
            bigquery.SchemaField("created_at", "TIMESTAMP", mode="NULLABLE"),
        ]

    table_id = f"{PROJECT}.{DATASET}.{table_name}"
    table = bigquery.Table(table_id, schema=schema)
    table = client.create_table(table, exists_ok=True)
    print(f"✓ Table ready: {table_id}")

print("\n✅ BigQuery setup complete.")
