from typing import List


class MutualFriendsMixin:

    def mutual_friends(self, user_a: int,user_b: int) -> List[int]:

        if user_a not in self.friendships:
            return []

        if user_b not in self.friendships:
            return []

        mutual = (self.friendships[user_a] & self.friendships[user_b])

        return sorted(mutual)