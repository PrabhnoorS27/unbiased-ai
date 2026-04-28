import firebase_admin
from firebase_admin import credentials, db, storage
from config.settings import get_settings
import uuid

settings = get_settings()

if not firebase_admin._apps:
    try:
        if settings.google_application_credentials:
            cred = credentials.Certificate(settings.google_application_credentials)
            firebase_admin.initialize_app(cred, {
                "databaseURL": settings.firebase_database_url,
                "storageBucket": settings.firebase_storage_bucket,
            })
    except Exception as e:
        print(f"Firebase init skipped: {e}")


def push_news_item(item: dict) -> str:
    try:
        ref = db.reference("/news_feed")
        new_ref = ref.push(item)
        return new_ref.key
    except Exception:
        return "firebase_unavailable"


def get_news_feed(limit: int = 50) -> list:
    try:
        ref = db.reference("/news_feed")
        data = ref.order_by_key().limit_to_last(limit).get()
        if not data:
            return []
        return list(data.values())
    except Exception:
        return []


def upload_audit_file(file_bytes: bytes, filename: str, content_type: str) -> str:
    try:
        bucket = storage.bucket()
        blob_name = f"audit_uploads/{uuid.uuid4()}_{filename}"
        blob = bucket.blob(blob_name)
        blob.upload_from_string(file_bytes, content_type=content_type)
        return blob_name
    except Exception:
        return f"local_only_{filename}"