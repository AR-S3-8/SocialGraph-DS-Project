import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent.parent))

from base import SocialGraph
from are_connected import AreConnectedMixin

class AreConnectedTestGraph(SocialGraph, AreConnectedMixin):
    pass

def main():
    tg=AreConnectedTestGraph()

    u1=input("Username1: ")
    u2=input("Username2: ")

    id1=tg._get_user_id(u1)
    id2=tg._get_user_id(u2)

    if id1 is None or id2 is None :
        print("The User(s) wasn't found!")
        return
    
    result= tg.are_connected(id1 , id2)
    
    if result:
        print(f"{u1} and {u2} are connected!")
    else: 
        print(f"{u1} and {u2} aren't connected!")

if __name__ == "__main__":
    main()