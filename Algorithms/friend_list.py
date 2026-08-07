from typing import List, Dict

class FriendListMixin:
    
    def get_friends(self, user_id: int) -> List[int]:

        if user_id not in self.friendships:
            return []
        
        return list(self.friendships[user_id])
    
    def get_friends_with_details(self, user_id: int) -> List[Dict]:

        if user_id not in self.friendships:
            return []
        
        result = []
        for friend_id in self.friendships[user_id]:
            if friend_id in self.users:
                result.append({
                    "id": friend_id,
                    "username": self.users[friend_id]["username"],
                    "full_name": self.users[friend_id]["full_name"]
                })
        
        return result