from shortestpath import ShortestPath

def main():
    user_a=input('Enter first user:')
    user_b=input('Enter second user:')
    sp=ShortestPath(user_a,user_b)
    sp.open_data()
    check=sp.check_user()
    if check==False:
        return 
    sp.encode()
    sp.adjacency_matrix()
    path=sp.bfs()
    print(f'Shortest_path:{path}')

if __name__=='__main__':
    main()