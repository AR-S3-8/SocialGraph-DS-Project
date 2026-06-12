export interface MockUser {
  id: string;
  username: string;
  fullName: string;
  initials: string;
  communityId: number;
}

const seed = (i: number, salt: number) => {
  const x = Math.sin(i * 9301 + salt * 49297) * 233280;
  return x - Math.floor(x);
};

const NAMES: Array<[string, string]> = [
  ["alireza", "Alireza Rasoulian"],
  ["daniel", "Daniel Kalantari"],
  ["soheil", "Soheil Ghoshooni"],
  ["vahid", "Vahid Shahidi"],
  ["sara", "Sara Ahmadi"],
  ["mohammad", "Mohammad Karimi"],
  ["ali", "Ali Hosseini"],
  ["nima", "Nima Tehrani"],
  ["leila", "Leila Nazari"],
  ["parsa", "Parsa Yousefi"],
  ["mahsa", "Mahsa Sadeghi"],
  ["reza", "Reza Mohammadi"],
  ["yasmin", "Yasmin Akbari"],
  ["kian", "Kian Mostafavi"],
  ["aida", "Aida Shirazi"],
  ["arman", "Arman Bagheri"],
  ["neda", "Neda Farahani"],
  ["pooya", "Pooya Mirzaei"],
  ["niloofar", "Niloofar Salehi"],
  ["hossein", "Hossein Rahimi"],
  ["zahra", "Zahra Ebrahimi"],
  ["omid", "Omid Naderi"],
  ["mina", "Mina Tabatabai"],
  ["amir", "Amir Jafari"],
  ["roya", "Roya Maleki"],
  ["saeed", "Saeed Lotfi"],
  ["taraneh", "Taraneh Pour"],
  ["babak", "Babak Asadi"],
  ["shirin", "Shirin Davari"],
  ["kasra", "Kasra Rezaei"],
];

const initials = (full: string) =>
  full
    .split(" ")
    .map((p) => p[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");

export const users: MockUser[] = NAMES.map(([username, fullName], i) => ({
  id: username,
  username,
  fullName,
  initials: initials(fullName),
  communityId: i < 8 ? 0 : i < 16 ? 1 : i < 23 ? 2 : 3,
}));

// Hand-shaped edges so communities visibly cluster
const intra = (community: number, density: number) => {
  const members = users.filter((u) => u.communityId === community);
  const edges: Array<[string, string]> = [];
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      if (seed(i + community * 100, j + 7) < density) {
        edges.push([members[i].id, members[j].id]);
      }
    }
  }
  return edges;
};

export const friendships: Array<[string, string]> = [
  ...intra(0, 0.55),
  ...intra(1, 0.5),
  ...intra(2, 0.55),
  ...intra(3, 0.6),
  // bridges between communities
  ["alireza", "sara"],
  ["daniel", "mohammad"],
  ["soheil", "leila"],
  ["vahid", "kian"],
  ["mahsa", "neda"],
  ["arman", "zahra"],
  ["amir", "kasra"],
  ["omid", "babak"],
];

// ───── Static per-page mock outputs ─────

export const mockFriendsList = [
  "sara",
  "mohammad",
  "ali",
  "nima",
  "leila",
  "parsa",
  "mahsa",
  "reza",
  "yasmin",
];

export const mockSuggestions = [
  { username: "aida", mutual: "sara", count: 4 },
  { username: "arman", mutual: "mohammad", count: 3 },
  { username: "neda", mutual: "leila", count: 3 },
  { username: "pooya", mutual: "parsa", count: 2 },
  { username: "niloofar", mutual: "mahsa", count: 2 },
  { username: "hossein", mutual: "reza", count: 1 },
];

export const mockMutuals = ["mohammad", "leila", "parsa", "yasmin", "kian"];

export const mockShortestPath = ["ali", "mohammad", "sara"];

export const mockGroups = [
  { id: 1, name: "Group Alpha", size: 8, members: users.slice(0, 8).map((u) => u.username) },
  { id: 2, name: "Group Beta", size: 8, members: users.slice(8, 16).map((u) => u.username) },
  { id: 3, name: "Group Gamma", size: 7, members: users.slice(16, 23).map((u) => u.username) },
  { id: 4, name: "Group Delta", size: 7, members: users.slice(23, 30).map((u) => u.username) },
];

export const mockDistances = [
  { user: "sara", distance: 1 },
  { user: "mohammad", distance: 1 },
  { user: "leila", distance: 2 },
  { user: "parsa", distance: 2 },
  { user: "kian", distance: 3 },
  { user: "neda", distance: 3 },
  { user: "kasra", distance: 4 },
  { user: "shirin", distance: Infinity },
];

export const mockStats = {
  totalUsers: users.length,
  totalFriendships: friendships.length,
  avgFriendships: +((friendships.length * 2) / users.length).toFixed(2),
  largestGroup: 8,
  topConnected: ["alireza", "mohammad", "leila", "kian"],
};

// pre-computed visual layout for the status network graph (no algorithms — just art)
export const networkLayout = users.map((u, i) => {
  const community = u.communityId;
  const centers = [
    { x: 0.28, y: 0.32 },
    { x: 0.72, y: 0.3 },
    { x: 0.3, y: 0.72 },
    { x: 0.72, y: 0.72 },
  ];
  const c = centers[community];
  const angle = seed(i, 1) * Math.PI * 2;
  const r = 0.08 + seed(i, 2) * 0.1;
  return {
    id: u.id,
    x: c.x + Math.cos(angle) * r,
    y: c.y + Math.sin(angle) * r,
  };
});

export const communityColors = [
  "var(--sg-purple)",
  "var(--sg-cyan)",
  "var(--sg-magenta)",
  "var(--sg-green)",
];