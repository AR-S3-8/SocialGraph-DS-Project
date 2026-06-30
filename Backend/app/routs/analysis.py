from fastapi import APIRouter, HTTPException, Query

from app.dependencies import graph

router = APIRouter(prefix="/analysis", tags=["Analysis"])

@router.get("/stats")
def network_stats():
    return graph.get_network_stats()

@router.get("/shortest-path")
def shortest_path(
    start: int = Query(..., description="Source user ID"),
    target: int = Query(..., description="Target user ID")
):
    path = graph.shortest_path(start, target)
    if path is None:
        raise HTTPException(404, f"No path found between {start} and {target}")
    
    path_details = []
    for uid in path:
        if uid in graph.users:
            path_details.append({
                "id": uid,
                "username": graph.users[uid]["username"]
            })
    
    return {
        "start": start,
        "target": target,
        "path": path_details,
        "length": len(path) - 1
    }

@router.get("/distance")
def distance_analysis(user_id: int = Query(..., description="Source user ID")):
    distances = graph.distance_analysis(user_id)
    if not distances:
        raise HTTPException(404, f"User with id {user_id} not found")
    
    sorted_distances = sorted(
        [{"user_id": uid, "username": graph.users[uid]["username"], "distance": d} 
         for uid, d in distances.items() if uid in graph.users],
        key=lambda x: float('inf') if x["distance"] is None else x["distance"]
    )
    
    return {
        "source": user_id,
        "source_username": graph.users.get(user_id, {}).get("username"),
        "distances": sorted_distances
    }

@router.get("/most-connected")
def most_connected():
    stats = graph.get_network_stats()
    return {"users": stats.get("most_friends_user")}
