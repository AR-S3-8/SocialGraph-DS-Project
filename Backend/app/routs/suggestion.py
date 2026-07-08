from fastapi import APIRouter, HTTPException, Query

from app.dependencies import graph

router = APIRouter(prefix="/suggestions", tags=["Suggestions"])

@router.get("/friend-suggestions")
def friend_suggestions(
    user_id: int = Query(..., description="User ID"),
    limit: int = Query(5, ge=1, le=10, description="Number of suggestions")
):
    if user_id not in graph.users:
        raise HTTPException(404, f"User with id {user_id} not found")
    
    suggestions = graph.friend_suggestions(user_id, limit)
    suggestions_details = []
    for uid, mutual_count in suggestions:
        if uid in graph.users:
            suggestions_details.append({
                "user_id": uid,
                "username": graph.users[uid]["username"],
                "mutual_count": mutual_count
            })
    
    return {
        "user_id": user_id,
        "username": graph.users[user_id]["username"],
        "suggestions": suggestions_details
    }

@router.get("/network-groups")
def network_groups():
    components = graph.connected_components()
    groups = []
    for i, comp in enumerate(components):
        members = []
        for uid in comp:
            if uid in graph.users:
                members.append({
                    "id": uid,
                    "username": graph.users[uid]["username"]
                })
        groups.append({
            "id": i + 1,
            "size": len(comp),
            "members": members
        })
    
    return {
        "groups": groups,
        "count": len(groups)
    }
