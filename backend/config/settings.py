from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    
    google_cloud_project: str = ""
    google_application_credentials: str = ""

    
    gemini_api_key: str = ""

    
    bigquery_dataset: str = "unbiased_ai"
    bigquery_location: str = "US"

    firebase_database_url: str = ""
    firebase_storage_bucket: str = ""

    cloud_run_backend_url: str = ""
    cloud_run_region: str = "us-central1"

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()




