import json
from collections import defaultdict
from typing import Dict, List, Set, Optional, Any
from pathlib import Path

class SocialGraph:
    def __init__(self):
        self.users: Dict[int, Dict[str, str]] = {}
        self.username_to_id: Dict[str, int] = {}
        self.friendships: Dict[int, Set[int]] = defaultdict(set)
        self.next_id: int = 1
        self.data_file = Path(__file__).parent.parent / "data" / "social_graph.json"
        
        if not self.load_from_json():
            self._create_default_data()
            self.save_to_json()
    
    def _get_user_id(self, username: str) -> Optional[int]:
        return self.username_to_id.get(username)
    
    def _get_username(self, user_id: int) -> Optional[str]:
        if user_id in self.users:
            return self.users[user_id]["username"]
        return None
    
    def _get_friends_count(self, user_id: int) -> int:
        return len(self.friendships[user_id])
    
    def save_to_json(self):
        self.data_file.parent.mkdir(parents=True, exist_ok=True)
        data = {
            "users": self.users,
            "username_to_id": self.username_to_id,
            "friendships": {k: list(v) for k, v in self.friendships.items()},
            "next_id": self.next_id
        }
        with open(self.data_file, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    
    def load_from_json(self):
        try:
            with open(self.data_file, "r", encoding="utf-8") as f:
                data = json.load(f)
            self.users = {int(k): v for k, v in data["users"].items()}
            self.username_to_id = data["username_to_id"]
            self.friendships = {int(k): set(v) for k, v in data["friendships"].items()}
            self.next_id = data["next_id"]
            return True
        except FileNotFoundError:
            return False
    
    def _create_default_data(self):
        sample_users = [
            ("alireza", "Alireza", 0),
            ("daniel", "Daniel", 0),
            ("soheil", "Soheil", 0),
            ("vahid", "Vahid", 0),
            ("sara", "Sara", 1),
            ("mohammad", "Mohammad", 1),
            ("ali", "Ali", 1),
            ("nima", "Nima", 1),
            ("leila", "Leila", 2),
            ("parsa", "Parsa", 2),
            ("mahsa", "Mahsa", 2),
            ("reza", "Reza", 2),
            ("yasmin", "Yasmin", 3),
            ("kian", "Kian", 3),
            ("aida", "Aida", 3),
            ("arman", "Arman", 3),
        ]
        
        for username, full_name, community_id in sample_users:
            self.add_user(username, full_name, community_id)
        
        sample_friendships = [
            ("alireza", "sara"),
            ("alireza", "mohammad"),
            ("alireza", "leila"),
            ("daniel", "mohammad"),
            ("daniel", "parsa"),
            ("soheil", "leila"),
            ("soheil", "mahsa"),
            ("vahid", "sara"),
            ("vahid", "kian"),
            ("sara", "mohammad"),
            ("sara", "ali"),
            ("sara", "nima"),
            ("mohammad", "ali"),
            ("mohammad", "leila"),
            ("leila", "parsa"),
            ("leila", "mahsa"),
            ("parsa", "mahsa"),
            ("parsa", "reza"),
            ("mahsa", "reza"),
            ("yasmin", "kian"),
            ("yasmin", "aida"),
            ("kian", "arman"),
            ("aida", "arman"),
        ]
        
        for a, b in sample_friendships:
            user_a = self._get_user_id(a)
            user_b = self._get_user_id(b)
            if user_a and user_b:
                self.add_friendship(user_a, user_b)
        
        self.save_to_json()
    
    def get_user(self, user_id: int) -> Optional[Dict]:
        return self.users.get(user_id)
    
    def get_user_by_username(self, username: str) -> Optional[Dict]:
        user_id = self._get_user_id(username)
        if user_id:
            return self.users[user_id]
        return None
    
    def get_all_users(self) -> Dict[int, Dict]:
        return self.users
    
    def get_all_usernames(self) -> List[str]:
        return list(self.username_to_id.keys())
    
    def __len__(self):
        return len(self.users)
    
    def add_friendship(self, user_a: int, user_b: int) -> bool:
        if user_a not in self.users or user_b not in self.users:
            return False
        if user_a == user_b:
            return False
        if user_b in self.friendships[user_a]:
            return False
        
        self.friendships[user_a].add(user_b)
        self.friendships[user_b].add(user_a)
        self.save_to_json()
        return True
    
    def remove_friendship(self, user_a: int, user_b: int) -> bool:
        if user_a not in self.users or user_b not in self.users:
            return False
        if user_b not in self.friendships[user_a]:
            return False
        
        self.friendships[user_a].remove(user_b)
        self.friendships[user_b].remove(user_a)
        self.save_to_json()
        return True