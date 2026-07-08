import json
from pathlib import Path

from mutual_friends import MutualFriends


def load_data():

    data_path = Path(__file__).resolve().parent.parent / "social_graph.json"

    with open(data_path, "r", encoding="utf-8") as file:
        data = json.load(file)

    return data


def main():

    data = load_data()

    user_a = int(input("Enter first user ID: "))
    user_b = int(input("Enter second user ID: "))

    algorithm = MutualFriends(data)

    mutual = algorithm.mutual_friends(user_a, user_b)

    if mutual:
        print("Mutual Friends:", mutual)
    else:
        print("No mutual friends found.")


if __name__ == "__main__":
    main()