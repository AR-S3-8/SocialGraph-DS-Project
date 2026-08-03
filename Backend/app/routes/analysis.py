from fastapi import APIRouter, HTTPException, Query

from ..dependencies import graph

router = APIRouter(
    prefix="/analysis",
    tags=["Analysis"],
)


@router.get("/stats")
def network_stats():

    return graph.get_network_stats()


@router.get("/shortest-path")
def shortest_path(
    start: int = Query(..., description="Source user ID"),
    target: int = Query(..., description="Target user ID"),
):

    if not graph.user_exists(start):
        raise HTTPException(
            status_code=404,
            detail=f"User with id {start} not found.",
        )

    if not graph.user_exists(target):
        raise HTTPException(
            status_code=404,
            detail=f"User with id {target} not found.",
        )

    path = graph.shortest_path(start, target)

    if path is None:
        raise HTTPException(
            status_code=404,
            detail=f"No path found between {start} and {target}.",
        )

    path_details = []

    for user_id in path:

        user = graph.get_user(user_id)

        if user is None:
            continue

        path_details.append(
            {
                "id": user_id,
                "username": user["username"],
            }
        )

    return {
        "start": start,
        "target": target,
        "path": path_details,
        "length": len(path) - 1,
    }


@router.get("/distance")
def distance_analysis(
    user_id: int = Query(..., description="Source user ID"),
):

    if not graph.user_exists(user_id):
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_id} not found.",
        )

    distances = graph.distance_analysis(user_id)

    distance_list = []

    for uid, distance in distances.items():

        user = graph.get_user(uid)

        if user is None:
            continue

        distance_list.append(
            {
                "user_id": uid,
                "username": user["username"],
                "distance": distance,
            }
        )

    distance_list.sort(
        key=lambda item: (
            float("inf")
            if item["distance"] is None
            else item["distance"]
        )
    )

    return {
        "source": user_id,
        "source_username": graph.get_user(user_id)["username"],
        "distances": distance_list,
    }


@router.get("/most-connected")
def most_connected():

    stats = graph.get_network_stats()

    users = []

    for user_id in stats["most_friends_user"]:

        user = graph.get_user(user_id)

        if user is None:
            continue

        users.append(
            {
                "id": user_id,
                "username": user["username"],
                "full_name": user["full_name"],
                "friends_count": graph._get_friends_count(user_id),
            }
        )

    return {
        "count": len(users),
        "users": users,
    }

@router.get("/groups")
def network_groups():

    groups = graph.connected_components()

    result = []

    for index, group in enumerate(groups, start=1):

        members = []

        for user_id in group:

            user = graph.get_user(user_id)

            if user is None:
                continue

            members.append(
                {
                    "id": user_id,
                    "username": user["username"],
                    "full_name": user["full_name"],
                }
            )

        result.append(
            {
                "group_id": index,
                "size": len(members),
                "members": members,
            }
        )

    return {
        "groups_count": len(result),
        "groups": result,
    }


@router.get("/largest-group")
def largest_group():

    groups = graph.connected_components()

    if not groups:
        return {
            "size": 0,
            "members": [],
        }

    largest = max(groups, key=len)

    members = []

    for user_id in largest:

        user = graph.get_user(user_id)

        if user is None:
            continue

        members.append(
            {
                "id": user_id,
                "username": user["username"],
                "full_name": user["full_name"],
            }
        )

    return {
        "size": len(members),
        "members": members,
    }