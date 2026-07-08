from fastapi import APIRouter, HTTPException, Query

from app.models import FriendshipCreate
from app.dependencies import graph

router = APIRouter(prefix="/friendships", tags=["Friendships"])

@router.post("/")
def add_friendship(data: FriendshipCreate):
    if not graph.add_friendship(data.user_a, data.user_b):
        raise HTTPException(400, "Invalid friendship")
    return {"ok": True, "message": f"Friendship between {data.user_a} and {data.user_b} added"}

@router.delete("/")
def remove_friendship(user_a: int = Query(...), user_b: int = Query(...)):
    if not graph.remove_friendship(user_a, user_b):
        raise HTTPException(400, "Friendship not found")
    return {"ok": True, "message": f"Friendship between {user_a} and {user_b} removed"}

@router.get("/check")
def check_friendship(user_a: int = Query(...), user_b: int = Query(...)):
    return {
        "user_a": user_a,
        "user_a_username": graph.users.get(user_a, {}).get("username"),
        "user_b": user_b,
        "user_b_username": graph.users.get(user_b, {}).get("username"),
        "connected": graph.are_connected(user_a, user_b)
    }

@router.get("/mutual")
def mutual_friends(user_a: int = Query(...), user_b: int = Query(...)):
    mutual = graph.mutual_friends(user_a, user_b)
    mutual_details = []
    for uid in mutual:
        if uid in graph.users:
            mutual_details.append({
                "id": uid,
                "username": graph.users[uid]["username"],
                "full_name": graph.users[uid]["full_name"]
            })
    return {
        "user_a": user_a,
        "user_b": user_b,
        "mutual_friends": mutual_details,
        "count": len(mutual_details)
    }
