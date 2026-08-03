import json
from pathlib import Path
from collections import defaultdict
from typing import Dict, List, Set, Optional, Any

# ==========================
# Algorithms
# ==========================

from .algorithms.user_management import UserManagerMixin
from .algorithms.mutual_friends import MutualFriendsMixin
from .algorithms.network_stats import NetworkStatsMixin
from .algorithms.shortest_path import ShortestPathMixin
from .algorithms.network_groups import NetworkGroupsMixin
from .algorithms.friend_suggestions import FriendSuggestionsMixin
from .algorithms.are_connected import AreConnectedMixin
from .algorithms.distance_analysis import DistanceAnalysisMixin


class SocialGraph(
    UserManagerMixin,
    MutualFriendsMixin,
    NetworkStatsMixin,
    ShortestPathMixin,
    NetworkGroupsMixin,
    FriendSuggestionsMixin,
    AreConnectedMixin,
    DistanceAnalysisMixin,
):
    """
    Main Graph Engine

    This class is responsible for:
        - Managing graph data
        - Loading/Saving JSON
        - Providing helper methods
        - Managing friendships
        - Connecting all algorithm modules
    """

    def __init__(self):

        # ---------------------------------
        # User Data
        # ---------------------------------

        self.users: Dict[int, Dict[str, Any]] = {}

        # username -> id
        self.username_to_id: Dict[str, int] = {}

        # user_id -> set(friend_ids)
        self.friendships: Dict[int, Set[int]] = defaultdict(set)

        # Next available user id
        self.next_id: int = 1

        # JSON file path
        self.data_file = (
            Path(__file__).parent / "data" / "social_graph.json"
        )

        # Load existing data
        self.load_from_json()

    # ==========================================================
    # JSON Management
    # ==========================================================

    def load_from_json(self) -> bool:
        """
        Load graph data from JSON file.

        Returns
        -------
        bool
            True if file exists and loaded successfully.
        """

        if not self.data_file.exists():
            return False

        with open(self.data_file, "r", encoding="utf-8") as file:
            data = json.load(file)

        self.users = {
            int(user_id): user_data
            for user_id, user_data in data.get("users", {}).items()
        }

        self.username_to_id = data.get("username_to_id", {})

        self.friendships = defaultdict(
            set,
            {
                int(user_id): set(friend_list)
                for user_id, friend_list
                in data.get("friendships", {}).items()
            },
        )

        self.next_id = data.get("next_id", 1)

        return True

    def save_to_json(self) -> None:
        """
        Save current graph to JSON.
        """

        self.data_file.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        data = {
            "users": self.users,
            "username_to_id": self.username_to_id,
            "friendships": {
                user_id: list(friend_ids)
                for user_id, friend_ids
                in self.friendships.items()
            },
            "next_id": self.next_id,
        }

        with open(self.data_file, "w", encoding="utf-8") as file:
            json.dump(
                data,
                file,
                indent=4,
                ensure_ascii=False,
            )

    # ==========================================================
    # Helper Methods
    # ==========================================================

    def _get_user_id(self, username: str) -> Optional[int]:
        """
        Convert username to user id.
        """

        return self.username_to_id.get(username)

    def _get_username(self, user_id: int) -> Optional[str]:
        """
        Convert user id to username.
        """

        if user_id not in self.users:
            return None

        return self.users[user_id]["username"]

    def _get_friends_count(self, user_id: int) -> int:
        """
        Return number of friends.
        """

        return len(self.friendships.get(user_id, set()))

    # ==========================================================
    # Getters
    # ==========================================================

    def get_user(self, user_id: int) -> Optional[Dict]:
        """
        Return user information.
        """

        return self.users.get(user_id)

    def get_user_by_username(
        self,
        username: str,
    ) -> Optional[Dict]:
        """
        Find user using username.
        """

        user_id = self._get_user_id(username)

        if user_id is None:
            return None

        return self.users.get(user_id)

    def get_all_users(self) -> Dict[int, Dict]:
        """
        Return all users.
        """

        return self.users

    def get_all_usernames(self) -> List[str]:
        """
        Return all usernames.
        """

        return list(self.username_to_id.keys())

    # ==========================================================
    # Magic Methods
    # ==========================================================

    def __len__(self) -> int:
        """
        Number of users.
        """

        return len(self.users)
    
    # ==========================================================
    # Friendship Management
    # ==========================================================

    def add_friendship(
        self,
        user_a: int,
        user_b: int,
    ) -> bool:
        """
        Create a friendship between two users.

        Returns
        -------
        bool
            True if friendship created successfully.
        """

        # Check users exist
        if user_a not in self.users or user_b not in self.users:
            return False

        # Prevent self friendship
        if user_a == user_b:
            return False

        # Prevent duplicate friendship
        if user_b in self.friendships[user_a]:
            return False

        # Undirected Graph
        self.friendships[user_a].add(user_b)
        self.friendships[user_b].add(user_a)

        self.save_to_json()

        return True

    def remove_friendship(
        self,
        user_a: int,
        user_b: int,
    ) -> bool:
        """
        Remove friendship between two users.
        """

        if user_a not in self.users or user_b not in self.users:
            return False

        if user_b not in self.friendships[user_a]:
            return False

        self.friendships[user_a].remove(user_b)
        self.friendships[user_b].remove(user_a)

        self.save_to_json()

        return True

    # ==========================================================
    # Friendship Getters
    # ==========================================================

    def get_friends(
        self,
        user_id: int,
    ) -> List[int]:
        """
        Return friend ids of a user.
        """

        if user_id not in self.friendships:
            return []

        return list(self.friendships[user_id])

    def get_friends_with_details(
        self,
        user_id: int,
    ) -> List[Dict]:
        """
        Return complete information of user's friends.
        """

        if user_id not in self.friendships:
            return []

        friends = []

        for friend_id in self.friendships[user_id]:

            if friend_id not in self.users:
                continue

            friends.append(
                {
                    "id": friend_id,
                    "username": self.users[friend_id]["username"],
                    "full_name": self.users[friend_id]["full_name"],
                }
            )

        return friends

    # ==========================================================
    # Utility Methods
    # ==========================================================

    def user_exists(self, user_id: int) -> bool:
        """
        Check whether a user exists.
        """

        return user_id in self.users

    def username_exists(self, username: str) -> bool:
        """
        Check whether a username exists.
        """

        return username in self.username_to_id

    def get_next_user_id(self) -> int:
        """
        Return next available user id.
        """

        return self.next_id

    def total_users(self) -> int:
        """
        Return total number of users.
        """

        return len(self.users)

    def total_friendships(self) -> int:
        """
        Return total number of friendships.
        """

        return sum(
            len(friends)
            for friends in self.friendships.values()
        ) // 2
