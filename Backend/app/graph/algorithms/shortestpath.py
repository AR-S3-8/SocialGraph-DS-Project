import numpy as np
import json
from collections import deque
from pathlib import Path

class ShortestPath:

    def __init__(self,user_a:int,user_b:int):
        self.user_a = user_a
        self.user_b = user_b
        self.path=Path('social_graph.json')
        self.edges=[]
        self.nodes=set()
        self.matrix=None
        self.edges_encoded=[]
        self.node_to_idx={}
        self.idx_to_node={}

    def open_data(self):
        content=self.path.read_text()
        data=json.loads(content)
        for key,value in data.items():
            if key=='users':
                for id in value.keys():
                    self.nodes.add(int(id))
            elif key=="friendships":
                for user_id,friends in value.items():
                    for friend in friends:
                        self.edges.append((int(user_id),int(friend)))
        return self.nodes,self.edges

    def check_user(self):
        if self.user_a==self.user_b:
            print('Both users are same')
            return False
        elif self.user_a in self.nodes and self.user_b in self.nodes:
            return True
        print('User a or b not found' )
        return False

    def encode(self):
        sorted_nodes=sorted(self.nodes)
        self.node_to_idx={node:idx for idx, node in enumerate(sorted_nodes)}
        self.idx_to_node={idx:node for idx, node in enumerate(sorted_nodes)}
        self.edges_encoded=[(self.node_to_idx[u],self.node_to_idx[v]) for u,v in self.edges]
        return self.node_to_idx,self.idx_to_node,self.edges_encoded

    def adjacency_matrix(self):
        self.matrix=np.zeros((len(self.nodes),len(self.nodes)))
        for u,v in self.edges_encoded:
            self.matrix[u][v]=1
            self.matrix[v][u]=1
        return self.matrix

    def bfs(self):
        start=self.node_to_idx[self.user_a]
        stop=self.node_to_idx[self.user_b]
        visited=set()
        queue=deque([start])
        visited.add(start)
        parent={start:None}
        while queue:
            current=queue.popleft()
            if current==stop:
                break
            for neighbor in range(len(self.matrix)):
                if self.matrix[current][neighbor]==1 and neighbor not in visited:
                    visited.add(neighbor)
                    parent[neighbor]=current
                    queue.append(neighbor)
        if stop not in parent:
            return None
        path=[]
        node=stop
        while node is not None:
            path.append(self.idx_to_node[node])
            node=parent[node]
        path.reverse()
        return path