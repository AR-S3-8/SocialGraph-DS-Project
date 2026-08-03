from collections import deque


class AreConnectedMixin:

    def are_connected(
        self,
        user_a: int,
        user_b: int,
    ) -> bool:

        if user_a not in self.users or user_b not in self.users:
            return False

        if user_a == user_b:
            return True

        visited = {user_a}

        queue = deque([user_a])

        while queue:

            current = queue.popleft()

            if current == user_b:
                return True

            for neighbor in self.friendships[current]:

                if neighbor not in visited:

                    visited.add(neighbor)

                    queue.append(neighbor)

        return False