// src/lib/api.ts

const API_BASE = "http://localhost:8000";

export interface User {
  username: string;
  full_name: string;
  friends_count: number;
}

export interface Friend {
  username: string;
  full_name: string;
}

export interface Suggestion {
  username: string;
  full_name: string;
  mutual_friends_count: number;
}

export interface Group {
  id: number;
  size: number;
  members: Friend[];
}

export interface NetworkStats {
  total_users: number;
  total_friendships: number;
  avg_friendships_per_user: number;
  largest_group_size: number;
  number_of_components: number;
  most_friends_user: Friend;
  most_friends_count: number;
}

export interface DistanceAnalysis {
  username: string;
  distances: Record<string, number | null>;
  reachable_count: number;
  total_users: number;
}

export const api = {
  async addUser(username: string, fullName: string): Promise<User> {
    const res = await fetch(`${API_BASE}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, full_name: fullName })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async updateUser(
    username: string,
    newUsername?: string,
    fullName?: string
  ): Promise<{ message: string; success: boolean }> {
    const res = await fetch(`${API_BASE}/users/${username}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        new_username: newUsername,
        full_name: fullName
      })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async deleteUser(username: string): Promise<{ message: string; success: boolean }> {
    const res = await fetch(`${API_BASE}/users/${username}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getUserFriends(username: string): Promise<{ username: string; friends: Friend[]; total_friends: number }> {
    const res = await fetch(`${API_BASE}/users/${username}/friends`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getUserInfo(username: string): Promise<User> {
    const res = await fetch(`${API_BASE}/users/${username}`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getAllUsers(): Promise<{ users: Friend[]; total: number }> {
    const res = await fetch(`${API_BASE}/users`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async checkFriendship(usernameA: string, usernameB: string): Promise<{ user_a: string; user_b: string; are_friends: boolean }> {
    const res = await fetch(
      `${API_BASE}/friendships/check?user_a=${usernameA}&user_b=${usernameB}`
    );
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async addFriendship(usernameA: string, usernameB: string): Promise<{ message: string; success: boolean }> {
    const res = await fetch(`${API_BASE}/friendships`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username_a: usernameA, username_b: usernameB })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async removeFriendship(usernameA: string, usernameB: string): Promise<{ message: string; success: boolean }> {
    const res = await fetch(`${API_BASE}/friendships`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username_a: usernameA, username_b: usernameB })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getMutualFriends(usernameA: string, usernameB: string): Promise<{ user_a: string; user_b: string; mutual_friends: Friend[]; count: number }> {
    const res = await fetch(
      `${API_BASE}/analysis/mutual?user_a=${usernameA}&user_b=${usernameB}`
    );
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getFriendSuggestions(username: string): Promise<{ username: string; suggestions: Suggestion[]; total_suggestions: number }> {
    const res = await fetch(`${API_BASE}/analysis/suggestions/${username}`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getShortestPath(usernameA: string, usernameB: string): Promise<{ user_a: string; user_b: string; path: Friend[]; distance: number | null; connected: boolean }> {
    const res = await fetch(
      `${API_BASE}/analysis/shortest-path?user_a=${usernameA}&user_b=${usernameB}`
    );
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getDistanceAnalysis(username: string): Promise<DistanceAnalysis> {
    const res = await fetch(`${API_BASE}/analysis/distance/${username}`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getNetworkGroups(): Promise<{ groups: Group[]; total_groups: number }> {
    const res = await fetch(`${API_BASE}/analysis/groups`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async getNetworkStats(): Promise<NetworkStats> {
    const res = await fetch(`${API_BASE}/analysis/stats`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }
};