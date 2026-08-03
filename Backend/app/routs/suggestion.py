from fastapi import APIRouter, HTTPException, status

from app.graph.dependencies import graph
from app.graph.models import (
    FriendSuggestionsResponse,
    FriendSuggestionResponse,
    ErrorResponse,
)

router = APIRouter(prefix="/suggestions", tags=["Suggestions"])


def to_suggestion_response(user_id: int, mutual_count: int = 0) -> FriendSuggestionResponse:
    user_data = graph.get_user(user_id)
    return FriendSuggestionResponse(
        username=user_data["username"],
        full_name=user_data["full_name"],
        mutual_friends_count=mutual_count,
    )


@router.get("/{username}", response_model=FriendSuggestionsResponse)
def get_friend_suggestions(username: str):
    from app.graph.algorithms.friend_suggestion import FriendSuggestion
    
    user_data = graph.get_user_by_username(username)
    
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{username}' not found"
        )
    
    data = graph.get_all_data()
    user_id = graph.get_user_id(username)
    
    fs = FriendSuggestion(data, user_id)
    suggestion_ids = fs.new_friends()
    
    suggestions = []
    my_friends = set(graph.get_friends(user_id))
    
    for sug_id in suggestion_ids:
        sug_friends = set(graph.get_friends(sug_id))
        mutual_count = len(my_friends & sug_friends)
        suggestions.append(to_suggestion_response(sug_id, mutual_count))
    
    suggestions.sort(key=lambda x: x.mutual_friends_count, reverse=True)
    
    return FriendSuggestionsResponse(
        username=username,
        suggestions=suggestions,
        total_suggestions=len(suggestions),
    )