from fastapi import APIRouter, HTTPException, Query

from ..dependencies import graph

router = APIRouter(
    prefix="/suggestions",
    tags=["Suggestions"],
)


@router.get("/friend-suggestions")
def friend_suggestions(
    user_id: int = Query(..., description="User ID"),
):

    if not graph.user_exists(user_id):
        raise HTTPException(
            status_code=404,
            detail=f"User with id {user_id} not found.",
        )

    suggestions = graph.friend_suggestions(user_id)

    suggestion_list = []

    for suggested_user_id in suggestions:

        user = graph.get_user(suggested_user_id)

        if user is None:
            continue

        suggestion_list.append(
            {
                "id": suggested_user_id,
                "username": user["username"],
                "full_name": user["full_name"],
            }
        )

    return {
        "user_id": user_id,
        "username": graph.get_user(user_id)["username"],
        "count": len(suggestion_list),
        "suggestions": suggestion_list,
    }


@router.get("/network-groups")
def network_groups():

    components = graph.connected_components()

    groups = []

    for index, component in enumerate(components):

        members = []

        for user_id in component:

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

        groups.append(
            {
                "id": index + 1,
                "size": len(component),
                "members": members,
            }
        )

    return {
        "count": len(groups),
        "groups": groups,
    }