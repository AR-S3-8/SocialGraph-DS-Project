from pydantic import BaseModel
from typing import Optional, List, Dict, Any


class UserCreate(BaseModel):
    username: str
    full_name: str
    community_id: Optional[int] = 0


class UserUpdate(BaseModel):
    new_username: Optional[str] = None
    full_name: Optional[str] = None
    community_id: Optional[int] = None


class FriendshipCreate(BaseModel):
    username_a: str
    username_b: str


class FriendshipDelete(BaseModel):
    username_a: str
    username_b: str


class UserResponse(BaseModel):
    username: str
    full_name: str
    friends_count: int


class FriendResponse(BaseModel):
    username: str
    full_name: str


class UserFriendsResponse(BaseModel):
    username: str
    friends: List[FriendResponse]
    total_friends: int


class FriendshipCheckResponse(BaseModel):
    user_a: str
    user_b: str
    are_friends: bool


class MutualFriendsResponse(BaseModel):
    user_a: str
    user_b: str
    mutual_friends: List[FriendResponse]
    count: int


class FriendSuggestionResponse(BaseModel):
    username: str
    full_name: str
    mutual_friends_count: int


class FriendSuggestionsResponse(BaseModel):
    username: str
    suggestions: List[FriendSuggestionResponse]
    total_suggestions: int


class ShortestPathResponse(BaseModel):
    user_a: str
    user_b: str
    path: List[FriendResponse]
    distance: Optional[int]
    connected: bool


class DistanceAnalysisResponse(BaseModel):
    username: str
    distances: Dict[str, Optional[int]]
    reachable_count: int
    total_users: int


class GroupResponse(BaseModel):
    id: int
    size: int
    members: List[FriendResponse]


class GroupsResponse(BaseModel):
    total_groups: int
    groups: List[GroupResponse]


class NetworkStatsResponse(BaseModel):
    total_users: int
    total_friendships: int
    avg_friendships_per_user: float
    largest_group_size: int
    number_of_components: int
    most_friends_user: Optional[FriendResponse]
    most_friends_count: int


class MessageResponse(BaseModel):
    message: str
    success: bool


class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None


class AllUsersResponse(BaseModel):
    users: List[FriendResponse]
    total: int