from fastapi import APIRouter, HTTPException, Query

from ..models import FriendshipCreate
from ..dependencies import graph

router = APIRouter(
    prefix="/friendships",
    tags=["Friendships"],
)


@router.get("/")
def get_all_friendships():

    friendships = []

    for user_a, friends in graph.friendships.items():
        for user_b in friends:
            if user_a < user_b:
                friendships.append(
                    {
                        "user_a": user_a,
                        "user_b": user_b,
                    }
                )

    friendships.sort(
        key=lambda friendship: (
            friendship["user_a"],
            friendship["user_b"],
        )
    )

    return {
        "count": len(friendships),
        "friendships": friendships,
    }


@router.post("/")
def add_friendship(data: FriendshipCreate):

    if not graph.add_friendship(data.user_a, data.user_b):
        raise HTTPException(
            status_code=400,
            detail="Invalid friendship.",
        )

    return {
        "ok": True,
        "message": f"Friendship between {data.user_a} and {data.user_b} added successfully.",
    }


@router.delete("/")
def remove_friendship(
    user_a: int = Query(...),
    user_b: int = Query(...),
):

    if not graph.remove_friendship(user_a, user_b):
        raise HTTPException(
            status_code=400,
            detail="Friendship not found.",
        )

    return {
        "ok": True,
        "message": f"Friendship between {user_a} and {user_b} removed successfully.",
    }


@router.get("/check")
def check_friendship(
    user_a: int = Query(...),
    user_b: int = Query(...),
):

    first_user = graph.get_user(user_a)
    second_user = graph.get_user(user_b)

    if first_user is None:
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_a} not found.",
        )

    if second_user is None:
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_b} not found.",
        )

    return {
        "user_a": user_a,
        "user_a_username": first_user["username"],
        "user_b": user_b,
        "user_b_username": second_user["username"],
        "connected": graph.are_connected(user_a, user_b),
    }


@router.get("/mutual")
def mutual_friends(
    user_a: int = Query(...),
    user_b: int = Query(...),
):

    if not graph.user_exists(user_a):
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_a} not found.",
        )

    if not graph.user_exists(user_b):
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_b} not found.",
        )

    mutual = graph.mutual_friends(user_a, user_b)

    mutual_details = []

    for friend_id in mutual:

        friend = graph.get_user(friend_id)

        if friend is None:
            continue

        mutual_details.append(
            {
                "id": friend_id,
                "username": friend["username"],
                "full_name": friend["full_name"],
            }
        )

    return {
        "user_a": user_a,
        "user_b": user_b,
        "mutual_friends": mutual_details,
        "count": len(mutual_details),
    }