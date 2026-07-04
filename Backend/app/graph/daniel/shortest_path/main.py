from shortestpath import ShortestPath

def main():
    user_a=int(input('Enter first user:'))
    user_b=int(input('Enter second user:'))
    sp=ShortestPath(user_a,user_b)
    sp.open_data()
    check=sp.check_user()
    if check==False:
        return 
    sp.encode()
    sp.adjacency_matrix()
    path=sp.bfs()
    if path is None:
        print('No path found')
    print(f'Shortest_path:{path}')

if __name__=='__main__':
    main()