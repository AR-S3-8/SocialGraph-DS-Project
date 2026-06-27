from pydantic import BaseModel
from typing import Optional, List, Dict, Any, Tuple

class UserCreate(BaseModel):
    username: str
    full_name: str
    community_id: int = 0

class UserUpdate(BaseModel):
    new_username: Optional[str] = None
    full_name: Optional[str] = None
    community_id: Optional[int] = None

class UserResponse(BaseModel):
    id: int
    username: str
    full_name: str
    community_id: int
    friends_count: int

class FriendshipCreate(BaseModel):
    user_a: int
    user_b: int

class FriendSuggestion(BaseModel):
    user_id: int
    username: str
    mutual_count: int

class DistanceResult(BaseModel):
    user_id: int
    username: str
    distance: Optional[int]

class NetworkStats(BaseModel):
    total_users: int
    total_friendships: int
    avg_friendships_per_user: float
    largest_group_size: int
    most_friends_user: Optional[Dict]

class GroupResponse(BaseModel):
    id: int
    size: int
    members: List[Dict]