from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import connect_db, close_db
from app.routes import transactions, summary


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(
    title="UPI Expense Tracker API",
    description="Backend API for Auto UPI Expense Tracker mobile app",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS for mobile app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(
    transactions.router,
    prefix="/api/transactions",
    tags=["transactions"],
)
app.include_router(
    summary.router,
    prefix="/api",
    tags=["summary"],
)


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "UPI Expense Tracker API"}