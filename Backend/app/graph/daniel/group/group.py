import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent.parent))
from shortest_path.shortestpath import ShortestPath
from collections import deque

class Group:

    def __init__(self):
        self.sp=ShortestPath(user_a=None,user_b=None)
        self.sp.open_data()
        self.sp.encode()
        self.matrix=self.sp.adjacency_matrix()
        self.groups=[]
    
    def dfs(self):
        pass
    
    def find_bridges(self):
        pass

    def remove_bridges(self):
        pass
    
    def bfs(self):
        visited=set()
        num_nodes=len(self.matrix)
        for visit_node in range(num_nodes):
            if visit_node not in visited:
                temp=set()
                queue=deque([visit_node])
                visited.add(visit_node)
            while queue:
                current=queue.popleft()
                temp.add(self.sp.idx_to_node[neighbor])
                for neighbor in range(num_nodes):
                    if self.matrix[current][neighbor]==1 and neighbor not in visited:
                        visited.add(neighbor)
                        queue.append(neighbor)
            self.groups.append(temp)