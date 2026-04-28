from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import bias_router, audit_router, debate_router, policy_router

app = FastAPI(
    title="Unbiased AI Toolkit API",
    description="Detect bias in news, audit logs, and AI decisions.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(bias_router.router, prefix="/api/bias", tags=["Bias"])
app.include_router(audit_router.router, prefix="/api/audit", tags=["Audit"])
app.include_router(debate_router.router, prefix="/api/debate", tags=["Debate"])
app.include_router(policy_router.router, prefix="/api/policy", tags=["Policy"])


@app.get("/")
def root():
    return {"status": "ok", "message": "Unbiased AI Toolkit API is running."}


@app.get("/health")
def health():
    return {"status": "healthy"}
