from collections import deque
from typing import Optional


class DistanceAnalysisMixin:

    def distance_analysis(
        self,
        user_id: int,
    ) -> dict[int, Optional[int]]:

        if user_id not in self.users:
            return {}

        distances = {user_id: 0}

        queue = deque([user_id])

        visited = {user_id}

        while queue:

            current = queue.popleft()

            for neighbor in self.friendships[current]:

                if neighbor not in visited:

                    visited.add(neighbor)

                    distances[neighbor] = (
                        distances[current] + 1
                    )

                    queue.append(neighbor)

        for user in self.users:

            if user not in distances:

                distances[user] = None

        return distances