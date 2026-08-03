from typing import List, Dict

class FriendListMixin:
    """
    Friend list algorithms
    Written by: Soheil
    """
    
    def get_friends(self, user_id: int) -> List[int]:
        """
        Get list of friends' IDs for a user
        
        Args:
            user_id: User ID
        
        Returns:
            List of friend IDs
        
        Time Complexity: O(1) - Returns a copy of the set
        Space Complexity: O(deg) where deg is number of friends
        """
        if user_id not in self.friendships:
            return []
        
        return list(self.friendships[user_id])
    
    def get_friends_with_details(self, user_id: int) -> List[Dict]:
        """
        Get detailed list of friends with full information
        
        Args:
            user_id: User ID
        
        Returns:
            List of friend objects with id, username, and full_name
        
        Time Complexity: O(deg) where deg is number of friends
        Space Complexity: O(deg)
        """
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