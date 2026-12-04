
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.chat import router as chat_router
from app.routes.dashboard import router as dashboard_router

from app.database.conversation_store import (
    initialize_conversation_database
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize persistent conversation storage
    initialize_conversation_database()

    yield

    # Application shutdown
    # No persistent connection needs closing here because
    # each SQLite operation manages its own connection.


app = FastAPI(
    title="InsightPilot AI",
    description="AI-powered Business Intelligence Agent",
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to InsightPilot AI!",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


app.include_router(chat_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")
