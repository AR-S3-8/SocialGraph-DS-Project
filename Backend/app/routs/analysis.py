from fastapi import APIRouter, HTTPException, status, Query

from app.graph.dependencies import graph
from app.graph.models import (
    MutualFriendsResponse,
    FriendResponse,
    ShortestPathResponse,
    DistanceAnalysisResponse,
    GroupsResponse,
    GroupResponse,
    NetworkStatsResponse,
    ErrorResponse,
)

router = APIRouter(prefix="/analysis", tags=["Analysis"])


def to_friend_response(user_id: int) -> FriendResponse:
    user_data = graph.get_user(user_id)
    return FriendResponse(
        username=user_data["username"],
        full_name=user_data["full_name"],
    )


def ids_to_friend_responses(user_ids: list) -> list:
    result = []
    for uid in user_ids:
        if graph.get_user(uid):
            result.append(to_friend_response(uid))
    return result


@router.get("/mutual", response_model=MutualFriendsResponse)
def get_mutual_friends(
    user_a: str = Query(..., description="First username"),
    user_b: str = Query(..., description="Second username"),
):
    from app.graph.algorithms.mutual_friends import MutualFriends
    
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
    
    data = graph.get_all_data()
    mf = MutualFriends(data)
    
    id_a = graph.get_user_id(user_a)
    id_b = graph.get_user_id(user_b)
    
    mutual_ids = mf.mutual_friends(id_a, id_b)
    mutual_friends = ids_to_friend_responses(mutual_ids)
    
    return MutualFriendsResponse(
        user_a=user_a,
        user_b=user_b,
        mutual_friends=mutual_friends,
        count=len(mutual_friends),
    )


@router.get("/shortest-path", response_model=ShortestPathResponse)
def get_shortest_path(
    user_a: str = Query(..., description="First username"),
    user_b: str = Query(..., description="Second username"),
):
    from app.graph.algorithms.shortest_path import ShortestPath
    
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
    
    data = graph.get_all_data()
    
    id_a = graph.get_user_id(user_a)
    id_b = graph.get_user_id(user_b)
    
    sp = ShortestPath(data, id_a, id_b)
    path_ids = sp.bfs()
    
    if path_ids is None:
        return ShortestPathResponse(
            user_a=user_a,
            user_b=user_b,
            path=[],
            distance=None,
            connected=False,
        )
    
    path_friends = ids_to_friend_responses(path_ids)
    
    return ShortestPathResponse(
        user_a=user_a,
        user_b=user_b,
        path=path_friends,
        distance=len(path_friends) - 1,
        connected=True,
    )


@router.get("/distance/{username}", response_model=DistanceAnalysisResponse)
def get_distance_analysis(username: str):
    from app.graph.algorithms.distance_analysis import DistanceAnalysisMixin
    
    user_data = graph.get_user_by_username(username)
    
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{username}' not found"
        )
    
    class TempGraph(DistanceAnalysisMixin):
        pass
    
    temp = TempGraph()
    temp.users = graph.users
    temp.friendships = graph.friendships
    
    user_id = graph.get_user_id(username)
    distances = temp.distance_analysis(user_id)
    
    username_distances = {}
    reachable_count = 0
    
    for user_id, distance in distances.items():
        user_username = graph.id_to_username(user_id)
        if user_username:
            username_distances[user_username] = distance
            if distance is not None:
                reachable_count += 1
    
    return DistanceAnalysisResponse(
        username=username,
        distances=username_distances,
        reachable_count=reachable_count,
        total_users=len(graph.users),
    )


@router.get("/groups", response_model=GroupsResponse)
def get_network_groups():
    from app.graph.algorithms.group import Group
    
    data = graph.get_all_data()
    g = Group(data)
    groups = g.analyze_groups()
    
    result_groups = []
    for group in groups:
        member_ids = list(group["members"])
        member_friends = ids_to_friend_responses(member_ids)
        
        result_groups.append(
            GroupResponse(
                id=group["id"],
                size=group["size"],
                members=member_friends,
            )
        )
    
    return GroupsResponse(
        total_groups=len(result_groups),
        groups=result_groups,
    )


@router.get("/stats", response_model=NetworkStatsResponse)
def get_network_stats():
    from app.graph.algorithms.network_stats import GetNetworkStats
    
    data = graph.get_all_data()
    stats = GetNetworkStats(data)
    result = stats.get_network_stats()
    
    most_friends_user = None
    most_friends_count = 0
    
    if result.get("most_friends_user"):
        most_friends_user_id = result["most_friends_user"]
        if most_friends_user_id:
            most_friends_user = to_friend_response(most_friends_user_id)
            most_friends_count = len(graph.get_friends(most_friends_user_id))
    
    return NetworkStatsResponse(
        total_users=result["total_users"],
        total_friendships=result["total_friendships"],
        avg_friendships_per_user=result["avg_friendships_per_user"],
        largest_group_size=result["largest_group_size"],
        number_of_components=result.get("number_of_components", 0),
        most_friends_user=most_friends_user,
        most_friends_count=most_friends_count,
    )