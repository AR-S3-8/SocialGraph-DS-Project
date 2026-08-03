class MutualFriends:

    def __init__(self, data):

        self.users = data["users"]
        self.username_to_id = data["username_to_id"]
        self.friendships = data["friendships"]


    def mutual_friends(self, user_a, user_b):

        # just to check if the user exist or not / also can delete age ghablan verify shode bashe or raise value errors
        if user_a not in self.friendships or user_b not in self.friendships:
            return []
        

        friends_a = self.friendships[user_a]
        friends_b = self.friendships[user_b]

        mutual = friends_a & friends_b

        return sorted(mutual)
