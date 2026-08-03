import json
from collections import defaultdict
from typing import Dict, List, Set, Optional, Any, Union
from pathlib import Path


class SocialGraph:
    
    def __init__(self, data_file_path: Optional[str] = None):
        self.users: Dict[int, Dict[str, Any]] = {}
        self.username_to_id: Dict[str, int] = {}
        self.friendships: Dict[int, Set[int]] = defaultdict(set)
        self.next_id: int = 1
        
        if data_file_path:
            self.data_file = Path(data_file_path)
        else:
            current_dir = Path(__file__).resolve().parent.parent.parent
            self.data_file = current_dir / "data" / "social_graph.json"
        
        self.load_from_json()
    
    def id_to_username(self, user_id: int) -> Optional[str]:
        if user_id in self.users:
            return self.users[user_id]["username"]
        return None
    
    def get_user_id(self, username: str) -> Optional[int]:
        return self.username_to_id.get(username)
    
    def ids_to_usernames(self, user_ids: List[int]) -> List[str]:
        return [self.id_to_username(uid) for uid in user_ids if self.id_to_username(uid)]
    
    def resolve_identifier(self, identifier: Union[int, str]) -> Optional[int]:
        if isinstance(identifier, int):
            return identifier if identifier in self.users else None
        elif isinstance(identifier, str):
            return self.username_to_id.get(identifier)
        return None
    
    def get_user(self, user_id: int) -> Optional[Dict]:
        return self.users.get(user_id)
    
    def get_user_by_username(self, username: str) -> Optional[Dict]:
        user_id = self.username_to_id.get(username)
        if user_id:
            return self.users.get(user_id)
        return None
    
    def get_all_users(self) -> Dict[int, Dict]:
        return self.users
    
    def get_all_usernames(self) -> List[str]:
        return list(self.username_to_id.keys())
    
    def get_friends(self, user_id: int) -> Set[int]:
        return self.friendships.get(user_id, set())
    
    def get_friends_by_username(self, username: str) -> List[str]:
        user_id = self.username_to_id.get(username)
        if user_id:
            return self.ids_to_usernames(list(self.friendships.get(user_id, set())))
        return []
    
    def get_friends_count(self, user_id: int) -> int:
        return len(self.friendships.get(user_id, set()))
    
    def get_friends_count_by_username(self, username: str) -> int:
        user_id = self.username_to_id.get(username)
        if user_id:
            return len(self.friendships.get(user_id, set()))
        return 0
    
    def get_mutual_friends(self, user_a: int, user_b: int) -> Set[int]:
        if user_a not in self.users or user_b not in self.users:
            return set()
        friends_a = self.friendships.get(user_a, set())
        friends_b = self.friendships.get(user_b, set())
        return friends_a & friends_b
    
    def get_mutual_friends_by_username(self, username_a: str, username_b: str) -> List[str]:
        id_a = self.username_to_id.get(username_a)
        id_b = self.username_to_id.get(username_b)
        if id_a and id_b:
            mutual_ids = self.get_mutual_friends(id_a, id_b)
            return self.ids_to_usernames(list(mutual_ids))
        return []
    
    def get_all_data(self) -> Dict[str, Any]:
        return {
            "users": self.users,
            "username_to_id": self.username_to_id,
            "friendships": {k: list(v) for k, v in self.friendships.items()},
            "next_id": self.next_id
        }
    
    def add_user(self, username: str, full_name: str, community_id: int = 0) -> int:
        if username in self.username_to_id:
            raise ValueError(f"Username '{username}' already exists")
        
        user_id = self.next_id
        self.users[user_id] = {
            "username": username,
            "full_name": full_name,
            "community_id": community_id
        }
        self.username_to_id[username] = user_id
        self.friendships[user_id] = set()
        self.next_id += 1
        
        self.save_to_json()
        return user_id
    
    def update_user(self, user_id: int, username: Optional[str] = None, 
                   full_name: Optional[str] = None, 
                   community_id: Optional[int] = None) -> bool:
        if user_id not in self.users:
            return False
        
        if username:
            if username in self.username_to_id and self.username_to_id[username] != user_id:
                raise ValueError(f"Username '{username}' already exists")
            
            old_username = self.users[user_id]["username"]
            del self.username_to_id[old_username]
            self.users[user_id]["username"] = username
            self.username_to_id[username] = user_id
        
        if full_name:
            self.users[user_id]["full_name"] = full_name
        
        if community_id is not None:
            self.users[user_id]["community_id"] = community_id
        
        self.save_to_json()
        return True
    
    def delete_user(self, user_id: int) -> bool:
        if user_id not in self.users:
            return False
        
        username = self.users[user_id]["username"]
        del self.username_to_id[username]
        
        for friend in list(self.friendships.get(user_id, set())):
            self.friendships[friend].discard(user_id)
        
        del self.users[user_id]
        del self.friendships[user_id]
        
        self.save_to_json()
        return True
    
    def delete_user_by_username(self, username: str) -> bool:
        user_id = self.username_to_id.get(username)
        if not user_id:
            return False
        return self.delete_user(user_id)
    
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
    
    def add_friendship_by_username(self, username_a: str, username_b: str) -> bool:
        id_a = self.username_to_id.get(username_a)
        id_b = self.username_to_id.get(username_b)
        if id_a and id_b:
            return self.add_friendship(id_a, id_b)
        return False
    
    def remove_friendship(self, user_a: int, user_b: int) -> bool:
        if user_a not in self.users or user_b not in self.users:
            return False
        if user_b not in self.friendships[user_a]:
            return False
        
        self.friendships[user_a].remove(user_b)
        self.friendships[user_b].remove(user_a)
        
        self.save_to_json()
        return True
    
    def remove_friendship_by_username(self, username_a: str, username_b: str) -> bool:
        id_a = self.username_to_id.get(username_a)
        id_b = self.username_to_id.get(username_b)
        if id_a and id_b:
            return self.remove_friendship(id_a, id_b)
        return False
    
    def are_friends(self, user_a: int, user_b: int) -> bool:
        if user_a not in self.users or user_b not in self.users:
            return False
        return user_b in self.friendships.get(user_a, set())
    
    def are_friends_by_username(self, username_a: str, username_b: str) -> bool:
        id_a = self.username_to_id.get(username_a)
        id_b = self.username_to_id.get(username_b)
        if id_a and id_b:
            return self.are_friends(id_a, id_b)
        return False
    
    def save_to_json(self) -> bool:
        try:
            self.data_file.parent.mkdir(parents=True, exist_ok=True)
            data = {
                "users": self.users,
                "username_to_id": self.username_to_id,
                "friendships": {k: list(v) for k, v in self.friendships.items()},
                "next_id": self.next_id
            }
            with open(self.data_file, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
            return True
        except Exception as e:
            print(f"Error saving data: {e}")
            return False
    
    def load_from_json(self) -> bool:
        try:
            if not self.data_file.exists():
                return False
            with open(self.data_file, "r", encoding="utf-8") as f:
                data = json.load(f)
            self.users = {int(k): v for k, v in data["users"].items()}
            self.username_to_id = data["username_to_id"]
            self.friendships = {int(k): set(v) for k, v in data["friendships"].items()}
            self.next_id = data["next_id"]
            return True
        except Exception as e:
            print(f"Error loading data: {e}")
            return False
    
    def __len__(self) -> int:
        return len(self.users)