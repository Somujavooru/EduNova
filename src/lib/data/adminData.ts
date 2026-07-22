export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: "buyer" | "seller" | "admin";
  joinedAt: string;
  status: "active" | "blocked";
  totalOrders: number;
  totalSpent: number;
}

export interface MockSeller {
  id: string;
  name: string;
  email: string;
  projectsUploaded: number;
  totalSales: number;
  revenue: number;
  joinedAt: string;
  status: "active" | "blocked";
}

export const mockUsers: MockUser[] = [
  { id: "u1", name: "Rahul Sharma", email: "rahul@example.com", role: "buyer", joinedAt: "2024-01-15", status: "active", totalOrders: 5, totalSpent: 12500 },
  { id: "u2", name: "Priya Patel", email: "priya@example.com", role: "buyer", joinedAt: "2024-02-20", status: "active", totalOrders: 3, totalSpent: 7800 },
  { id: "u3", name: "Amit Kumar", email: "amit@example.com", role: "buyer", joinedAt: "2024-03-10", status: "active", totalOrders: 8, totalSpent: 22000 },
  { id: "u4", name: "Sneha Reddy", email: "sneha@example.com", role: "seller", joinedAt: "2024-01-05", status: "active", totalOrders: 0, totalSpent: 0 },
  { id: "u5", name: "Vikram Singh", email: "vikram@example.com", role: "buyer", joinedAt: "2024-04-01", status: "blocked", totalOrders: 1, totalSpent: 2999 },
  { id: "u6", name: "Ananya Gupta", email: "ananya@example.com", role: "seller", joinedAt: "2024-02-14", status: "active", totalOrders: 0, totalSpent: 0 },
  { id: "u7", name: "Karthik Nair", email: "karthik@example.com", role: "buyer", joinedAt: "2024-05-01", status: "active", totalOrders: 2, totalSpent: 5400 },
  { id: "u8", name: "Deepa Menon", email: "deepa@example.com", role: "buyer", joinedAt: "2024-03-22", status: "active", totalOrders: 4, totalSpent: 9200 },
];

export const mockSellers: MockSeller[] = [
  { id: "s1", name: "ElectroLabs", email: "electrolabs@example.com", projectsUploaded: 12, totalSales: 89, revenue: 134000, joinedAt: "2024-01-05", status: "active" },
  { id: "s2", name: "AI Innovators", email: "ai.innovators@example.com", projectsUploaded: 8, totalSales: 56, revenue: 168000, joinedAt: "2024-01-20", status: "active" },
  { id: "s3", name: "WebMasters", email: "webmasters@example.com", projectsUploaded: 15, totalSales: 104, revenue: 312000, joinedAt: "2024-02-01", status: "active" },
  { id: "s4", name: "GreenTech Solutions", email: "greentech@example.com", projectsUploaded: 6, totalSales: 45, revenue: 54000, joinedAt: "2024-02-14", status: "active" },
  { id: "s5", name: "AppCrafters", email: "appcrafters@example.com", projectsUploaded: 9, totalSales: 22, revenue: 70400, joinedAt: "2024-03-01", status: "active" },
  { id: "s6", name: "UI/UX Gurus", email: "uixgurus@example.com", projectsUploaded: 4, totalSales: 78, revenue: 155000, joinedAt: "2024-03-15", status: "blocked" },
  { id: "s7", name: "SecNet", email: "secnet@example.com", projectsUploaded: 3, totalSales: 18, revenue: 21600, joinedAt: "2024-04-01", status: "active" },
  { id: "s8", name: "Data Minds", email: "dataminds@example.com", projectsUploaded: 7, totalSales: 41, revenue: 102500, joinedAt: "2024-04-10", status: "active" },
];

// Category sales data for analytics
export const categorySalesData = [
  { category: "Web Development", sales: 245, revenue: 490000 },
  { category: "AI/ML", sales: 189, revenue: 567000 },
  { category: "IoT", sales: 134, revenue: 201000 },
  { category: "Mobile Apps", sales: 112, revenue: 358000 },
  { category: "Hardware", sales: 98, revenue: 88200 },
  { category: "Cybersecurity", sales: 67, revenue: 80400 },
  { category: "Robotics", sales: 45, revenue: 135000 },
  { category: "Cloud", sales: 38, revenue: 114000 },
];

// Monthly sales data
export const monthlySalesData = [
  { month: "Jan", sales: 42, revenue: 63000 },
  { month: "Feb", sales: 58, revenue: 87000 },
  { month: "Mar", sales: 71, revenue: 106500 },
  { month: "Apr", sales: 95, revenue: 142500 },
  { month: "May", sales: 128, revenue: 192000 },
  { month: "Jun", sales: 156, revenue: 234000 },
];
