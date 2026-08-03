from pydantic import BaseModel
from typing import Optional, List, Dict


# ==========================================================
# User Models
# ==========================================================

class UserCreate(BaseModel):
    username: str
    full_name: str
    community_id: int = 0


class UserUpdate(BaseModel):
    new_username: Optional[str] = None
    new_full_name: Optional[str] = None
    new_community_id: Optional[int] = None


class UserResponse(BaseModel):
    id: int
    username: str
    full_name: str
    community_id: int
    friends_count: int


# ==========================================================
# Friendship Models
# ==========================================================

class FriendshipCreate(BaseModel):
    user_a: int
    user_b: int


# ==========================================================
# Friend Suggestion
# ==========================================================

class FriendSuggestionResponse(BaseModel):
    user_id: int
    username: str
    mutual_count: int


# ==========================================================
# Distance Analysis
# ==========================================================

class DistanceResult(BaseModel):
    user_id: int
    username: str
    distance: Optional[int]


# ==========================================================
# Network Statistics
# ==========================================================

class NetworkStatsResponse(BaseModel):
    total_users: int
    total_friendships: int
    avg_friendships_per_user: float
    largest_group_size: int
    most_friends_user: List[int]


# ==========================================================
# Network Groups
# ==========================================================

class GroupResponse(BaseModel):
    id: int
    size: int
    members: List[Dict]