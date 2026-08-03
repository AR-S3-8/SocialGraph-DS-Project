from typing import Optional, List, Dict

class UserManagerMixin:
    """
    User management algorithms
    Written by: Soheil
    """
    
    def add_user(self, username: str, full_name: str, community_id: int = 0) -> bool:
        """
        Add a new user to the graph
        
        Args:
            username: Unique username
            full_name: User's full name
            community_id: Community ID (default 0)
        
        Returns:
            True if added successfully, False if username already exists
        
        Time Complexity: O(1)
        Space Complexity: O(1)
        """
        # Check if username already exists
        if username in self.username_to_id:
            return False
        
        # Generate new ID
        user_id = self.next_id
        
        # Add user to dictionary
        self.users[user_id] = {
            "username": username,
            "full_name": full_name,
            "community_id": community_id
        }
        
        # Map username to ID
        self.username_to_id[username] = user_id
        
        # Initialize empty friend list
        self.friendships[user_id] = set()
        
        # Increment ID counter
        self.next_id += 1
        
        # Save changes
        self.save_to_json()
        
        return True
    
    def edit_user(self, user_id: int, new_username: Optional[str] = None,
                  new_full_name: Optional[str] = None,
                  new_community_id: Optional[int] = None) -> bool:
        """
        Edit an existing user's information
        
        Args:
            user_id: ID of user to edit
            new_username: New username (optional)
            new_full_name: New full name (optional)
            new_community_id: New community ID (optional)
        
        Returns:
            True if edited successfully, False if user not found or username taken
        
        Time Complexity: O(deg) where deg is the number of friends
        Space Complexity: O(1)
        """
        # Check if user exists
        if user_id not in self.users:
            return False
        
        # Handle username change
        if new_username and new_username != self.users[user_id]["username"]:
            # Check if new username is taken
            if new_username in self.username_to_id:
                return False
            
            # Remove old mapping
            old_username = self.users[user_id]["username"]
            del self.username_to_id[old_username]
            
            # Add new mapping
            self.username_to_id[new_username] = user_id
            
            # Update username
            self.users[user_id]["username"] = new_username
        
        # Update full name if provided
        if new_full_name:
            self.users[user_id]["full_name"] = new_full_name
        
        # Update community ID if provided
        if new_community_id is not None:
            self.users[user_id]["community_id"] = new_community_id
        
        # Save changes
        self.save_to_json()
        
        return True
    
    def delete_user(self, user_id: int) -> bool:
        """
        Delete a user and all their friendships
        
        Args:
            user_id: ID of user to delete
        
        Returns:
            True if deleted successfully, False if user not found
        
        Time Complexity: O(deg) where deg is the number of friends
        Space Complexity: O(1)
        """
        # Check if user exists
        if user_id not in self.users:
            return False
        
        # Get username
        username = self.users[user_id]["username"]
        
        # Remove from username mapping
        del self.username_to_id[username]
        
        # Remove user from all friends' friend lists
        for friend_id in list(self.friendships[user_id]):
            self.friendships[friend_id].remove(user_id)
        
        # Remove user's friend list
        del self.friendships[user_id]
        
        # Remove user data
        del self.users[user_id]
        
        # Save changes
        self.save_to_json()
        
        return True