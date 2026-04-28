#!/bin/bash
set -e

# Load env
source ../.env 2>/dev/null || true

PROJECT="${GOOGLE_CLOUD_PROJECT:?Set GOOGLE_CLOUD_PROJECT in .env}"
REGION="${CLOUD_RUN_REGION:-us-central1}"
SERVICE_NAME="unbiased-ai-backend"
IMAGE="gcr.io/$PROJECT/$SERVICE_NAME"

echo "🔨 Building Docker image..."
cd ../backend
gcloud builds submit --tag "$IMAGE" .

echo "🚀 Deploying to Cloud Run..."
gcloud run deploy "$SERVICE_NAME" \
  --image "$IMAGE" \
  --platform managed \
  --region "$REGION" \
  --allow-unauthenticated \
  --set-env-vars "GOOGLE_CLOUD_PROJECT=$PROJECT,BIGQUERY_DATASET=${BIGQUERY_DATASET:-unbiased_ai},FIREBASE_DATABASE_URL=$FIREBASE_DATABASE_URL,FIREBASE_STORAGE_BUCKET=$FIREBASE_STORAGE_BUCKET" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest"

echo "✅ Backend deployed."
gcloud run services describe "$SERVICE_NAME" --region "$REGION" --format "value(status.url)"
