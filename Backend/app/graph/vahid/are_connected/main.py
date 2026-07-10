from base import SocialGraph
from are_connected import AreConnectedMixin

class AreConnectedTestGraph(SocialGraph, AreConnectedMixin):
    pass

def main():
    tg=AreConnectedTestGraph()

    u1=input("Username1: ")
    u2=input("Username2: ")

if __name__ == "__main__":
    main()