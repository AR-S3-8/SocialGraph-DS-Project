import numpy as np

class ShortestPath:

    def __init__(self,user_a:str,user_b:str):
        self.user_a = user_a
        self.user_b = user_b
        self.path='shortest_path/data.txt'
        self.edges=[]
        self.nodes=set()
        self.matrix=None
        self.edges_encoded=[]
        self.node_to_idx={}
        self.idx_to_node={}

    def open_data(self):
        pass

    def check_user(self):
        pass

    def encode(self):
        pass

    def adjacency_matrix(self):
        pass

    def bfs(self):
        pass
