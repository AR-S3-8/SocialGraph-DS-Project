from typing import Optional, List, Dict


class UserManagerMixin:
    """
    User management algorithms

    Written by: Soheil
    Refactored by: Team
    """

    # ==========================================================
    # User CRUD
    # ==========================================================

    def add_user(
        self,
        username: str,
        full_name: str,
        community_id: int = 0,
    ) -> bool:

        if self.username_exists(username):
            return False

        user_id = self.next_id

        self.users[user_id] = {
            "username": username,
            "full_name": full_name,
            "community_id": community_id,
        }

        self.username_to_id[username] = user_id
        self.friendships[user_id] = set()

        self.next_id += 1

        self.save_to_json()

        return True

    def edit_user(
        self,
        user_id: int,
        new_username: Optional[str] = None,
        new_full_name: Optional[str] = None,
        new_community_id: Optional[int] = None,
    ) -> bool:

        if not self.user_exists(user_id):
            return False

        if (
            new_username
            and new_username != self.users[user_id]["username"]
        ):

            if self.username_exists(new_username):
                return False

            old_username = self.users[user_id]["username"]

            del self.username_to_id[old_username]

            self.username_to_id[new_username] = user_id

            self.users[user_id]["username"] = new_username

        if new_full_name is not None:
            self.users[user_id]["full_name"] = new_full_name

        if new_community_id is not None:
            self.users[user_id]["community_id"] = new_community_id

        self.save_to_json()

        return True

    def delete_user(
        self,
        user_id: int,
    ) -> bool:

        if not self.user_exists(user_id):
            return False

        username = self.users[user_id]["username"]

        del self.username_to_id[username]

        for friend_id in list(self.friendships[user_id]):
            self.friendships[friend_id].discard(user_id)

        del self.friendships[user_id]
        del self.users[user_id]

        self.save_to_json()

        return True

    # ==========================================================
    # Friend Operations
    # ==========================================================

    def get_friends(
        self,
        user_id: int,
    ) -> List[int]:

        if not self.user_exists(user_id):
            return []

        return list(self.friendships[user_id])

    def get_friends_with_details(
        self,
        user_id: int,
    ) -> List[Dict]:

        if not self.user_exists(user_id):
            return []

        friends = []

        for friend_id in self.friendships[user_id]:

            if friend_id not in self.users:
                continue

            friend = self.users[friend_id]

            friends.append(
                {
                    "id": friend_id,
                    "username": friend["username"],
                    "full_name": friend["full_name"],
                    "community_id": friend["community_id"],
                }
            )

        return friends