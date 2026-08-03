import numpy as np
from collections import deque


class ShortestPathMixin:

    def open_data(self):

        self.edges = []
        self.nodes = set()

        for user_id in self.users.keys():
            self.nodes.add(user_id)

        for user_id, friends in self.friendships.items():
            for friend in friends:
                self.edges.append((user_id, friend))

        return self.nodes, self.edges


    def check_user(self, user_a: int, user_b: int):

        if user_a == user_b:
            return False

        elif user_a in self.nodes and user_b in self.nodes:
            return True

        return False


    def encode(self):

        sorted_nodes = sorted(self.nodes)

        self.node_to_idx = {
            node: idx
            for idx, node in enumerate(sorted_nodes)
        }

        self.idx_to_node = {
            idx: node
            for idx, node in enumerate(sorted_nodes)
        }

        self.edges_encoded = [
            (self.node_to_idx[u], self.node_to_idx[v])
            for u, v in self.edges
        ]

        return (
            self.node_to_idx,
            self.idx_to_node,
            self.edges_encoded,
        )


    def adjacency_matrix(self):

        self.matrix = np.zeros(
            (len(self.nodes), len(self.nodes))
        )

        for u, v in self.edges_encoded:
            self.matrix[u][v] = 1
            self.matrix[v][u] = 1

        return self.matrix


    def shortest_path(
        self,
        user_a: int,
        user_b: int,
    ):

        self.open_data()

        if not self.check_user(user_a, user_b):
            return None

        self.user_a = user_a
        self.user_b = user_b

        self.encode()

        self.adjacency_matrix()

        start = self.node_to_idx[user_a]
        stop = self.node_to_idx[user_b]

        visited = set()

        queue = deque([start])

        visited.add(start)

        parent = {
            start: None
        }

        while queue:

            current = queue.popleft()

            if current == stop:
                break

            for neighbor in range(len(self.matrix)):

                if (
                    self.matrix[current][neighbor] == 1
                    and neighbor not in visited
                ):

                    visited.add(neighbor)

                    parent[neighbor] = current

                    queue.append(neighbor)

        if stop not in parent:
            return None

        path = []

        node = stop

        while node is not None:

            path.append(self.idx_to_node[node])

            node = parent[node]

        path.reverse()

        return path