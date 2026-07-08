from fastapi import APIRouter, HTTPException
from typing import List

from app.models import UserCreate, UserUpdate
from app.dependencies import graph

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/")
def get_all_users():
    return graph.get_all_users()

@router.get("/{user_id}")
def get_user(user_id: int):
    user = graph.get_user(user_id)
    if not user:
        raise HTTPException(404, f"User with id {user_id} not found")
    return {"id": user_id, **user}

@router.post("/")
def add_user(user: UserCreate):
    if not graph.add_user(user.username, user.full_name, user.community_id):
        raise HTTPException(400, f"User '{user.username}' already exists")
    return {"ok": True, "message": f"User '{user.username}' added successfully"}

@router.put("/{user_id}")
def update_user(user_id: int, update: UserUpdate):
    if not graph.edit_user(user_id, update.new_username, update.full_name, update.community_id):
        raise HTTPException(404, f"User with id {user_id} not found or new username already exists")
    return {"ok": True, "message": f"User {user_id} updated successfully"}

@router.delete("/{user_id}")
def delete_user(user_id: int):
    if not graph.delete_user(user_id):
        raise HTTPException(404, f"User with id {user_id} not found")
    return {"ok": True, "message": f"User {user_id} deleted successfully"}

@router.get("/{user_id}/friends")
def get_friends(user_id: int):
    if user_id not in graph.users:
        raise HTTPException(404, f"User with id {user_id} not found")
    
    friends = graph.get_friends_with_details(user_id)
    return {
        "user_id": user_id,
        "username": graph.users[user_id]["username"],
        "friends": friends,
        "count": len(friends)
    }