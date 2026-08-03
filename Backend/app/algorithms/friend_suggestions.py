class FriendSuggestionsMixin:

    def check_user(
        self,
        user: int,
    ):

        return user in self.users


    def friend_suggestions(
        self,
        user: int,
    ):

        if not FriendSuggestionsMixin.check_user(self, user):
            return set()

        self.nodes = set(self.users.keys())

        sorted_nodes = sorted(self.nodes)

        self.node_to_idx = {
            node: idx
            for idx, node in enumerate(sorted_nodes)
        }

        self.idx_to_node = {
            idx: node
            for idx, node in enumerate(sorted_nodes)
        }

        size = len(self.nodes)

        self.matrix = [
            [0] * size
            for _ in range(size)
        ]

        for user_id, friends in self.friendships.items():

            u = self.node_to_idx[user_id]

            for friend in friends:

                v = self.node_to_idx[friend]

                self.matrix[u][v] = 1
                self.matrix[v][u] = 1

        suggestions = set()

        user_idx = self.node_to_idx[user]

        for i in range(len(self.matrix[user_idx])):

            if self.matrix[user_idx][i] == 1:

                for j in range(len(self.matrix[i])):

                    if (
                        self.matrix[i][j] == 1
                        and j != user_idx
                        and self.matrix[j][user_idx] == 0
                    ):

                        suggestions.add(
                            self.idx_to_node[j]
                        )

        return suggestions