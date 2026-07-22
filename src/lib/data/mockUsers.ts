export interface MockUser {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  totalPurchases: number;
  status: "active" | "blocked";
  role: "user" | "admin" | "owner";
}

export const mockUsers: MockUser[] = [
  {
    id: "user_1",
    name: "Somashekhar",
    email: "somashekhar@edunova.com",
    joinedAt: "2025-01-15T10:00:00Z",
    totalPurchases: 5,
    status: "active",
    role: "owner"
  },
  {
    id: "user_2",
    name: "Vijay",
    email: "vijay@edunova.com",
    joinedAt: "2025-01-15T10:30:00Z",
    totalPurchases: 3,
    status: "active",
    role: "owner"
  },
  {
    id: "user_3",
    name: "Rahul Sharma",
    email: "rahul@example.com",
    joinedAt: "2025-02-10T14:20:00Z",
    totalPurchases: 1,
    status: "active",
    role: "user"
  },
  {
    id: "user_4",
    name: "Priya Patel",
    email: "priya@example.com",
    joinedAt: "2025-03-05T09:15:00Z",
    totalPurchases: 4,
    status: "active",
    role: "user"
  },
  {
    id: "user_5",
    name: "Amit Kumar",
    email: "amit.k@example.com",
    joinedAt: "2025-04-12T16:45:00Z",
    totalPurchases: 0,
    status: "blocked",
    role: "user"
  },
  {
    id: "user_6",
    name: "Sneha Reddy",
    email: "sneha.r@example.com",
    joinedAt: "2025-04-20T11:10:00Z",
    totalPurchases: 2,
    status: "active",
    role: "user"
  }
];

let users = [...mockUsers];

export const getAllUsers = () => users;
export const blockUser = (id: string) => {
  users = users.map(u => u.id === id ? { ...u, status: "blocked" } : u);
};
export const unblockUser = (id: string) => {
  users = users.map(u => u.id === id ? { ...u, status: "active" } : u);
};
export const deleteUser = (id: string) => {
  users = users.filter(u => u.id !== id);
};
