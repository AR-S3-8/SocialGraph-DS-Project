import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent.parent))

from base import SocialGraph
from distance_analysis import DistanceAnalysisMixin


class DistanceAnalysisTestGraph(SocialGraph, DistanceAnalysisMixin):
    pass


def main():
    tg= DistanceAnalysisTestGraph()


if __name__ == "__main__":
    main()