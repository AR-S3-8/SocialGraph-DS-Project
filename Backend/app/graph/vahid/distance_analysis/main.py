import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent.parent))

from base import SocialGraph
from distance_analysis import DistanceAnalysisMixin


class DistanceAnalysisTestGraph(SocialGraph, DistanceAnalysisMixin):
    pass


def main():
    tg= DistanceAnalysisTestGraph()

    user= input("Username: ")

    user_id= tg._get_user_id(user)

    if user_id is None:
        print("The User wasn't found!")
        return


if __name__ == "__main__":
    main()