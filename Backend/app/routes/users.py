from fastapi import APIRouter, HTTPException

from ..models import UserCreate, UserUpdate
from ..dependencies import graph

router = APIRouter(
    prefix="/users",
    tags=["Users"],
)


@router.get("/")
def get_all_users():

    return graph.get_all_users()


@router.get("/{user_id}")
def get_user(user_id: int):

    user = graph.get_user(user_id)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_id} not found",
        )

    return {
        "id": user_id,
        **user,
    }


@router.post("/")
def add_user(user: UserCreate):

    success = graph.add_user(
        username=user.username,
        full_name=user.full_name,
        community_id=user.community_id,
    )

    if not success:
        raise HTTPException(
            status_code=400,
            detail=f"Username '{user.username}' already exists",
        )

    return {
        "ok": True,
        "message": "User added successfully",
    }


@router.put("/{user_id}")
def update_user(
    user_id: int,
    update: UserUpdate,
):

    success = graph.edit_user(
        user_id=user_id,
        new_username=update.new_username,
        new_full_name=update.new_full_name,
        new_community_id=update.new_community_id,
    )

    if not success:
        raise HTTPException(
            status_code=404,
            detail="User not found or username already exists",
        )

    return {
        "ok": True,
        "message": "User updated successfully",
    }


@router.delete("/{user_id}")
def delete_user(user_id: int):

    if not graph.delete_user(user_id):
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_id} not found",
        )

    return {
        "ok": True,
        "message": "User deleted successfully",
    }


@router.get("/{user_id}/friends")
def get_friends(user_id: int):

    user = graph.get_user(user_id)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_id} not found",
        )

    friends = graph.get_friends_with_details(user_id)

    return {
        "user_id": user_id,
        "username": user["username"],
        "friends": friends,
        "count": len(friends),
    }