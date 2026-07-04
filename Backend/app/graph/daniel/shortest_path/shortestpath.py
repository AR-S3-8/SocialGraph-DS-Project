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
        with open(self.path, 'r') as f:
            data = f.readlines()
            for line in data:
                u,v,w=line.strip().split()
                temp=(u,v)
                self.edges.append(temp)
                self.nodes.add(u)
                self.nodes.add(v)
        self.nodes=sorted(self.nodes)
        return self.edges,self.nodes

    def check_user(self):
        if self.user_a==self.user_b:
            print('Both users are same')
            return False
        elif self.user_a in self.nodes and self.user_b in self.nodes:
            return True
        print('User a or b not found' )
        return False

    def encode(self):
        self.node_to_idx={node:idx for idx, node in enumerate(self.nodes)}
        self.idx_to_node={idx:node for idx, node in enumerate(self.nodes)}
        self.edges_encoded=[(self.node_to_idx[u],self.node_to_idx[v]) for u,v in self.edges]
        return self.node_to_idx,self.idx_to_node,self.edges_encoded

    def adjacency_matrix(self):
        self.matrix=np.zeros((len(self.nodes),len(self.nodes)))
        for u,v in self.edges_encoded:
            self.matrix[u][v]=1
            self.matrix[v][u]=1
        return self.matrix

    def bfs(self):
        pass
