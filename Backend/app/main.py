from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .dependencies import graph
from .routes import (
    users,
    friendships,
    analysis,
    suggestions,
)

app = FastAPI(
    title="SocialGraph API",
    description="Social Network Analysis - Data Structures Project",
    version="1.0.0",
)

# ==========================================================
# CORS
# ==========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================================
# Routers
# ==========================================================

app.include_router(users.router, tags=["Users"])
app.include_router(friendships.router, tags=["Friendships"])
app.include_router(analysis.router, tags=["Analysis"])
app.include_router(suggestions.router, tags=["Suggestions"])

# ==========================================================
# Root
# ==========================================================

@app.get("/")
def root():

    return {
        "name": "SocialGraph API",
        "version": "1.0.0",
        "status": "running",
        "documentation": "/docs",
        "endpoints": {
            "users": "/users",
            "friendships": "/friendships",
            "analysis": "/analysis",
            "suggestions": "/suggestions",
            "health": "/health",
        },
    }


# ==========================================================
# Health Check
# ==========================================================

@app.get("/health")
def health_check():

    return {
        "status": "ok",
        "users_count": len(graph.users),
        "friendships_count": graph.total_friendships(),
    }