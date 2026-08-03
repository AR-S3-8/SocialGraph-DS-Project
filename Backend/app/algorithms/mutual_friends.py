from typing import List


class MutualFriendsMixin:
    """
    Mutual Friends Algorithm
    Written by: Alireza
    """

    def mutual_friends(
        self,
        user_a: int,
        user_b: int,
    ) -> List[int]:
        """
        Return mutual friends of two users.

        Args:
            user_a: First user ID
            user_b: Second user ID

        Returns:
            Sorted list of mutual friend IDs.
        """

        if user_a not in self.friendships:
            return []

        if user_b not in self.friendships:
            return []

        mutual = (
            self.friendships[user_a]
            & self.friendships[user_b]
        )

        return sorted(mutual)