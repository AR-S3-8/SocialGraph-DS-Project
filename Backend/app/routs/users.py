from fastapi import APIRouter, HTTPException, status
from typing import List

from app.graph.dependencies import graph
from app.graph.models import (
    UserCreate,
    UserUpdate,
    UserResponse,
    FriendResponse,
    UserFriendsResponse,
    AllUsersResponse,
    MessageResponse,
    ErrorResponse,
)

router = APIRouter(prefix="/users", tags=["Users"])


def user_to_friend_response(user_id: int) -> FriendResponse:
    user_data = graph.get_user(user_id)
    return FriendResponse(
        username=user_data["username"],
        full_name=user_data["full_name"],
    )


@router.get("/", response_model=AllUsersResponse)
def get_all_users():
    users = graph.get_all_users()
    result = []
    for user_id, user_data in users.items():
        result.append(
            FriendResponse(
                username=user_data["username"],
                full_name=user_data["full_name"],
            )
        )
    return AllUsersResponse(users=result, total=len(result))


@router.get("/{username}", response_model=UserResponse)
def get_user_by_username(username: str):
    user_data = graph.get_user_by_username(username)
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{username}' not found"
        )
    
    user_id = graph.get_user_id(username)
    return UserResponse(
        username=user_data["username"],
        full_name=user_data["full_name"],
        friends_count=graph.get_friends_count(user_id),
    )


@router.get("/{username}/friends", response_model=UserFriendsResponse)
def get_user_friends(username: str):
    user_data = graph.get_user_by_username(username)
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{username}' not found"
        )
    
    user_id = graph.get_user_id(username)
    friends_ids = graph.get_friends(user_id)
    
    friends = []
    for friend_id in friends_ids:
        friend_data = graph.get_user(friend_id)
        if friend_data:
            friends.append(
                FriendResponse(
                    username=friend_data["username"],
                    full_name=friend_data["full_name"],
                )
            )
    
    return UserFriendsResponse(
        username=username,
        friends=friends,
        total_friends=len(friends),
    )


@router.post(
    "/",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    responses={400: {"model": ErrorResponse}, 409: {"model": ErrorResponse}},
)
def create_user(user: UserCreate):
    try:
        user_id = graph.add_user(
            username=user.username,
            full_name=user.full_name,
            community_id=user.community_id,
        )
        user_data = graph.get_user(user_id)
        
        return UserResponse(
            username=user_data["username"],
            full_name=user_data["full_name"],
            friends_count=0,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e),
        )


@router.put(
    "/{username}",
    response_model=MessageResponse,
    responses={404: {"model": ErrorResponse}, 409: {"model": ErrorResponse}},
)
def update_user(username: str, user_update: UserUpdate):
    user_data = graph.get_user_by_username(username)
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{username}' not found"
        )
    
    try:
        user_id = graph.get_user_id(username)
        success = graph.update_user(
            user_id=user_id,
            username=user_update.new_username,
            full_name=user_update.full_name,
            community_id=user_update.community_id,
        )
        
        if success:
            return MessageResponse(
                message=f"User '{username}' updated successfully",
                success=True,
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to update user",
            )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e),
        )


@router.delete(
    "/{username}",
    response_model=MessageResponse,
    responses={404: {"model": ErrorResponse}},
)
def delete_user(username: str):
    user_data = graph.get_user_by_username(username)
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{username}' not found"
        )
    
    success = graph.delete_user_by_username(username)
    
    if success:
        return MessageResponse(
            message=f"User '{username}' deleted successfully",
            success=True,
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to delete user",
        )