from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import users, friendships, analysis, suggestions
from app.dependencies import graph

app = FastAPI(
    title="SocialGraph API",
    description="Social Network Analysis - Data Structures Project",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(friendships.router)
app.include_router(analysis.router)
app.include_router(suggestions.router)

@app.get("/")
def root():
    return {
        "name": "SocialGraph API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "users": "/users",
            "friendships": "/friendships",
            "analysis": "/analysis",
            "suggestions": "/suggestions",
            "docs": "/docs",
            "health": "/health"
        }
    }

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "users_count": len(graph.users),
        "friendships_count": sum(len(friends) for friends in graph.friendships.values()) // 2
    }