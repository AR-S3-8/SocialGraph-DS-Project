from fastapi import APIRouter, HTTPException, status, Query

from app.graph.dependencies import graph
from app.graph.models import (
    FriendshipCreate,
    FriendshipDelete,
    FriendshipCheckResponse,
    MessageResponse,
    ErrorResponse,
)

router = APIRouter(prefix="/friendships", tags=["Friendships"])


@router.get("/check", response_model=FriendshipCheckResponse)
def check_friendship(
    user_a: str = Query(..., description="First username"),
    user_b: str = Query(..., description="Second username"),
):
    user_a_data = graph.get_user_by_username(user_a)
    user_b_data = graph.get_user_by_username(user_b)
    
    if not user_a_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{user_a}' not found"
        )
    
    if not user_b_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{user_b}' not found"
        )
    
    are_friends = graph.are_friends_by_username(user_a, user_b)
    
    return FriendshipCheckResponse(
        user_a=user_a,
        user_b=user_b,
        are_friends=are_friends,
    )


@router.post(
    "/",
    response_model=MessageResponse,
    status_code=status.HTTP_201_CREATED,
    responses={404: {"model": ErrorResponse}, 409: {"model": ErrorResponse}},
)
def create_friendship(friendship: FriendshipCreate):
    user_a_data = graph.get_user_by_username(friendship.username_a)
    user_b_data = graph.get_user_by_username(friendship.username_b)
    
    if not user_a_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{friendship.username_a}' not found"
        )
    
    if not user_b_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{friendship.username_b}' not found"
        )
    
    if friendship.username_a == friendship.username_b:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot add friendship with yourself"
        )
    
    if graph.are_friends_by_username(friendship.username_a, friendship.username_b):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Users '{friendship.username_a}' and '{friendship.username_b}' are already friends"
        )
    
    success = graph.add_friendship_by_username(
        friendship.username_a,
        friendship.username_b,
    )
    
    if success:
        return MessageResponse(
            message=f"Friendship between '{friendship.username_a}' and '{friendship.username_b}' created successfully",
            success=True,
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to create friendship",
        )


@router.delete(
    "/",
    response_model=MessageResponse,
    responses={404: {"model": ErrorResponse}},
)
def delete_friendship(friendship: FriendshipDelete):
    user_a_data = graph.get_user_by_username(friendship.username_a)
    user_b_data = graph.get_user_by_username(friendship.username_b)
    
    if not user_a_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{friendship.username_a}' not found"
        )
    
    if not user_b_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{friendship.username_b}' not found"
        )
    
    if not graph.are_friends_by_username(friendship.username_a, friendship.username_b):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Users '{friendship.username_a}' and '{friendship.username_b}' are not friends"
        )
    
    success = graph.remove_friendship_by_username(
        friendship.username_a,
        friendship.username_b,
    )
    
    if success:
        return MessageResponse(
            message=f"Friendship between '{friendship.username_a}' and '{friendship.username_b}' removed successfully",
            success=True,
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to remove friendship",
        )