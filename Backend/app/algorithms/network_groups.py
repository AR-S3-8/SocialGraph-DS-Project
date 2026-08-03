from collections import deque


class NetworkGroupsMixin:

    def connected_components(self):

        self.open_data()
        self.encode()

        self.matrix = self.adjacency_matrix()

        self.groups = []

        self.visited = set()

        self.disc = []

        self.low = []

        self.parent = []

        self.time = 0

        self.bridge = []

        self.find_bridges()

        self.remove_bridges()

        self.bfs()

        return self.groups


    def dfs(self, node):

        self.visited.add(node)

        self.disc[node] = self.time

        self.low[node] = self.time

        self.time += 1

        num_node = len(self.matrix)

        for visited_node in range(num_node):

            if self.matrix[node][visited_node] == 0:
                continue

            if visited_node not in self.visited:

                self.parent[visited_node] = node

                self.dfs(visited_node)

                self.low[node] = min(
                    self.low[node],
                    self.low[visited_node]
                )

                if self.low[visited_node] > self.disc[node]:

                    self.bridge.append(
                        (node, visited_node)
                    )

            elif visited_node != self.parent[node]:

                self.low[node] = min(
                    self.low[node],
                    self.disc[visited_node]
                )


    def find_bridges(self):

        num_nodes = len(self.matrix)

        self.visited = set()

        self.bridge = []

        self.time = 0

        self.disc = [-1] * num_nodes

        self.low = [-1] * num_nodes

        self.parent = [-1] * num_nodes

        for node in range(num_nodes):

            if node not in self.visited:

                self.dfs(node)

        return self.bridge


    def remove_bridges(self):

        for u, v in self.bridge:

            self.matrix[u][v] = 0

            self.matrix[v][u] = 0


    def bfs(self):

        visited = set()

        num_nodes = len(self.matrix)

        for visit_node in range(num_nodes):

            if visit_node not in visited:

                temp = set()

                queue = deque([visit_node])

                visited.add(visit_node)

                while queue:

                    current = queue.popleft()

                    temp.add(
                        self.idx_to_node[current]
                    )

                    for neighbor in range(num_nodes):

                        if (
                            self.matrix[current][neighbor] == 1
                            and neighbor not in visited
                        ):

                            visited.add(neighbor)

                            queue.append(neighbor)

                self.groups.append(temp)

        return self.groups