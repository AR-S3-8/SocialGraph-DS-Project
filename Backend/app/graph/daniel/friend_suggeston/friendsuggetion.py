import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent.parent))
from shortest_path.shortestpath import ShortestPath

class FriendSuggestion:

    def __init__(self,user:int):
        self.sp=ShortestPath(user_a=None,user_b=None)
        self.sp.open_data()
        self.sp.encode()
        self.matrix=self.sp.adjacency_matrix()
        self.user=user
        self.suggestions=set()
    
    def check_user(self):
        if self.user in self.sp.nodes:
            return True
        return False

    def new_friends(self):
        user_idx=self.sp.node_to_idx[self.user]
        for i in range(len(self.matrix[user_idx])):
            if self.matrix[user_idx][i]==1:
                for j in range(len(self.matrix[i])):
                    if self.matrix[i][j]==1 and j!=user_idx and self.matrix[j][user_idx]==0:
                        self.suggestions.add(self.sp.idx_to_node[j])
        return self.suggestions