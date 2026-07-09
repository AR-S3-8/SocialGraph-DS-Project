class GetNetworkStats:

    def __init__(self, data):

        self.users = data["users"]
        self.friendships = data["friendships"]


    def get_network_stats(self):

        total_users = len(self.users)

        total_degree = sum(len(friends) for friends in self.friendships.values())

        total_friendships = total_degree // 2 # chon jahat dar nist edge ha

        if total_users > 0:
            avg_friendships_per_user = total_degree / total_users
        else:
            avg_friendships_per_user = 0


        components = self.connected_components()

        if components:
            largest_group_size = max(len(group) for group in components)
        else:
            largest_group_size = 0


        # find the largest friend count
        max_friends = -1
        for friends in self.friendships.values():

            if len(friends) > max_friends:
                max_friends = len(friends)


        most_friends_user = []

        for user_id, friends in self.friendships.items():

            if len(friends) == max_friends:
                most_friends_user.append(user_id)


        return {

            "total_users": total_users,

            "total_friendships": total_friendships,

            "avg_friendships_per_user": avg_friendships_per_user,

            "largest_group_size": largest_group_size,

            "most_friends_user": most_friends_user

        }
