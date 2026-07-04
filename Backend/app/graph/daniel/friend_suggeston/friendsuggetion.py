import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent.parent))
from shortest_path.shortestpath import ShortestPath

class FriendSuggestion:

    def __init__(self,user:str):
        self.sp=ShortestPath(user_a=None,user_b=None)
        self.sp.open_data()
        self.sp.encode()
        self.matrix=self.sp.adjacency_matrix()
        self.user=user
        self.suggestions=set()

    def new_friends(self):
        pass