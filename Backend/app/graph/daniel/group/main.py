from group import Group

def main():
    g=Group()
    g.find_bridges()
    g.remove_bridges()
    groups_num=g.bfs()
    print(f'Groups Number:{groups_num}')

if __name__=='__main__':
    main()