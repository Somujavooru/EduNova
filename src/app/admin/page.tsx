"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { getAllUsers } from "@/lib/data/mockUsers";
import { getAllProjects } from "@/lib/data/mockProjects";
import { getAllOrders } from "@/lib/data/orders";
import { downloadOrdersExcel, generateSummaryReport } from "@/lib/exportOrders";
import {
  Users, FolderKanban, CreditCard, IndianRupee,
  CheckCircle, Clock, TrendingUp, ShoppingBag, BarChart3,
  ArrowUpRight, ArrowDownRight, Crown, FileSpreadsheet,
  Download, FileBarChart, Eye
} from "lucide-react";

// Animated counter component
function AnimatedNumber({ value, prefix = "" }: { value: number; prefix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const end = isNaN(value) ? 0 : value;
    if (end <= 0) { setDisplay(0); return; }
    let start = 0;
    const duration = 1200;
    const stepTime = Math.max(Math.floor(duration / end), 10);
    const step = Math.ceil(end / (duration / stepTime));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setDisplay(end);
        clearInterval(timer);
      } else {
        setDisplay(start);
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [value]);
  return <>{prefix}{display.toLocaleString("en-IN")}</>;
}

// Mini bar chart using pure CSS
function MiniBarChart({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  return (
    <div className="flex items-end gap-1 h-12">
      {data.map((v, i) => (
        <motion.div
          key={i}
          initial={{ height: 0 }}
          animate={{ height: `${(v / max) * 100}%` }}
          transition={{ delay: i * 0.05, duration: 0.4 }}
          className="w-2 rounded-full"
          style={{ backgroundColor: color, opacity: 0.3 + (v / max) * 0.7 }}
        />
      ))}
    </div>
  );
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" as const }
  })
};

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [usersCount, setUsersCount] = useState(0);
  const [orders, setOrders] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    import("firebase/firestore").then(async ({ collection, getDocs }) => {
      const { db } = await import("@/lib/firebase");
      const snap = await getDocs(collection(db, "users"));
      setUsersCount(snap.size);
    });
    getAllOrders().then(setOrders);
    getAllProjects().then(setProjects);
  }, []);

  const totalRevenue = orders.filter(o => o.status === "approved").reduce((s, o) => s + o.amount, 0);
  const pendingPayments = orders.filter(o => o.status === "pending").length;
  const approvedOrders = orders.filter(o => o.status === "approved").length;
  const activeListings = projects.filter(p => p.status === "approved").length;
  const pendingApprovals = projects.filter(p => p.status === "pending").length;

  const summary = generateSummaryReport(orders);

  const stats = [
    { label: "Total Users", value: usersCount, icon: Users, color: "#00d4ff", trend: "+12%", up: true },
    { label: "Total Projects", value: projects.length, icon: FolderKanban, color: "#00ff88", trend: "+15%", up: true },
    { label: "Active Listings", value: activeListings, icon: ShoppingBag, color: "#b026ff", trend: "+5%", up: true },
    { label: "Pending Payments", value: pendingPayments, icon: CreditCard, color: "#ffaa00", trend: "-3%", up: false },
    { label: "Approved Orders", value: approvedOrders, icon: CheckCircle, color: "#00ff88", trend: "+22%", up: true },
    { label: "Total Revenue", value: totalRevenue, icon: IndianRupee, color: "#b026ff", prefix: "₹", trend: "+18%", up: true },
    { label: "Pending Approvals", value: pendingApprovals, icon: Clock, color: "#ff6b6b", trend: "+2", up: false },
    { label: "Total Orders", value: orders.length, icon: TrendingUp, color: "#00d4ff", trend: "+10%", up: true },
  ];

  const monthlyRevenue = [4200, 5800, 3900, 7200, 6100, 8400, 9200, 7800, 10500, 11200, 9800, 12500];
  const userGrowth = [12, 18, 25, 30, 28, 42, 55, 48, 62, 71, 65, 80];
  const topCategories = [
    { name: "AI / ML", sales: 42, color: "#b026ff" },
    { name: "Web Dev", sales: 38, color: "#00d4ff" },
    { name: "IoT", sales: 28, color: "#00ff88" },
    { name: "Mobile", sales: 22, color: "#ffaa00" },
    { name: "Cybersec", sales: 15, color: "#ff6b6b" },
  ];
  const recentActivity = [
    { text: "New user Rahul Sharma signed up", time: "2 min ago", icon: Users, color: "#00d4ff" },
    { text: "Payment of ₹2,999 received for AI Face Recognition", time: "15 min ago", icon: CreditCard, color: "#00ff88" },
    { text: "New project 'Flutter Food App' pending approval", time: "1 hour ago", icon: FolderKanban, color: "#ffaa00" },
    { text: "User Amit Kumar flagged for review", time: "3 hours ago", icon: Clock, color: "#ff6b6b" },
    { text: "Project 'Smart Irrigation' marked as trending", time: "5 hours ago", icon: TrendingUp, color: "#b026ff" },
  ];

  const handleExportAll = () => downloadOrdersExcel(orders, `EduNova_All_Orders_${new Date().toISOString().split("T")[0]}.csv`);
  const handleExportApproved = () => downloadOrdersExcel(orders.filter(o => o.status === "approved"), `EduNova_Approved_Orders.csv`);
  const handleExportPending = () => downloadOrdersExcel(orders.filter(o => o.status === "pending"), `EduNova_Pending_Orders.csv`);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-black text-white">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-neon-purple)] to-[var(--color-neon-blue)]">{user?.name}</span>
            </h1>
            {user?.role === "admin" && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-400 border border-amber-500/30">
                <Crown className="w-3 h-3" /> Admin
              </span>
            )}
          </div>
          <p className="text-gray-500 text-sm">Here&apos;s what&apos;s happening on your platform today.</p>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-xs text-gray-500">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      {/* === ADMIN REPORT ACTIONS === */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-2xl border border-white/10 bg-gradient-to-r from-[var(--color-neon-purple)]/5 to-[var(--color-neon-blue)]/5 backdrop-blur-md p-5 mb-8"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h3 className="text-white font-bold text-lg flex items-center gap-2">
              <FileBarChart className="w-5 h-5 text-[var(--color-neon-purple)]" />
              Reports & Exports
            </h3>
            <p className="text-gray-500 text-xs mt-0.5">Download order records and reports as Excel/CSV sheets</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportAll}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-neon-purple)]/10 border border-[var(--color-neon-purple)]/30 text-[var(--color-neon-purple)] text-xs font-bold hover:bg-[var(--color-neon-purple)]/20 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Download All Orders
            </button>
            <button
              onClick={handleExportApproved}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-bold hover:bg-green-500/20 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export Approved
            </button>
            <button
              onClick={handleExportPending}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs font-bold hover:bg-yellow-500/20 transition-colors"
            >
              <Clock className="w-4 h-4" />
              Export Pending
            </button>
            <a
              href="/admin/payments"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-neon-blue)]/10 border border-[var(--color-neon-blue)]/30 text-[var(--color-neon-blue)] text-xs font-bold hover:bg-[var(--color-neon-blue)]/20 transition-colors"
            >
              <Eye className="w-4 h-4" />
              View All Records
            </a>
          </div>
        </div>
        {/* Quick Summary Row */}
        {orders.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-white/10">
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Total Orders</p>
              <p className="text-lg font-black text-white">{summary.totalOrders}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Approved</p>
              <p className="text-lg font-black text-green-400">{summary.approvedOrders}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Revenue</p>
              <p className="text-lg font-black text-[var(--color-neon-purple)]">₹{summary.totalRevenue.toLocaleString("en-IN")}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Avg. Order</p>
              <p className="text-lg font-black text-[var(--color-neon-blue)]">₹{summary.averageOrderValue.toLocaleString("en-IN")}</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-5 hover:border-white/20 transition-all group"
            >
              {/* Glow effect */}
              <div
                className="absolute -top-8 -right-8 w-24 h-24 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"
                style={{ backgroundColor: stat.color }}
              />
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${stat.color}15`, border: `1px solid ${stat.color}30` }}
                >
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <span className={`flex items-center gap-0.5 text-xs font-bold ${stat.up ? "text-green-400" : "text-red-400"}`}>
                  {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stat.trend}
                </span>
              </div>
              <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-white">
                <AnimatedNumber value={stat.value} prefix={stat.prefix || ""} />
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Monthly Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-bold text-lg">Monthly Revenue</h3>
              <p className="text-gray-500 text-xs">Last 12 months performance</p>
            </div>
            <BarChart3 className="w-5 h-5 text-[var(--color-neon-purple)]" />
          </div>
          <div className="flex items-end gap-2 h-40">
            {monthlyRevenue.map((val, i) => {
              const max = Math.max(...monthlyRevenue);
              const pct = (val / max) * 100;
              return (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${pct}%` }}
                  transition={{ delay: 0.6 + i * 0.04, duration: 0.5 }}
                  className="flex-1 rounded-t-lg relative group cursor-pointer"
                  style={{
                    background: `linear-gradient(to top, rgba(176,38,255,0.4), rgba(0,212,255,0.6))`,
                  }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-white/10 text-[10px] text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    ₹{val.toLocaleString("en-IN")}
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-[10px] text-gray-600">
            {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map(m => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </motion.div>

        {/* Top Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6"
        >
          <h3 className="text-white font-bold text-lg mb-1">Top Categories</h3>
          <p className="text-gray-500 text-xs mb-6">By total sales</p>
          <div className="flex flex-col gap-4">
            {topCategories.map((cat, i) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-gray-300 font-medium">{cat.name}</span>
                  <span className="text-xs font-bold" style={{ color: cat.color }}>{cat.sales} sales</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(cat.sales / 42) * 100}%` }}
                    transition={{ delay: 0.7 + i * 0.1, duration: 0.6 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-bold text-lg">User Growth</h3>
              <p className="text-gray-500 text-xs">New signups per month</p>
            </div>
            <MiniBarChart data={userGrowth} color="#00d4ff" />
          </div>
          <div className="flex items-end gap-1.5 h-32">
            {userGrowth.map((val, i) => {
              const max = Math.max(...userGrowth);
              return (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${(val / max) * 100}%` }}
                  transition={{ delay: 0.8 + i * 0.04, duration: 0.4 }}
                  className="flex-1 rounded-t-md"
                  style={{ backgroundColor: `rgba(0,212,255,${0.3 + (val / max) * 0.7})` }}
                />
              );
            })}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6"
        >
          <h3 className="text-white font-bold text-lg mb-1">Recent Activity</h3>
          <p className="text-gray-500 text-xs mb-5">Platform notifications</p>
          <div className="flex flex-col gap-3">
            {recentActivity.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.08 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${item.color}15` }}>
                    <Icon className="w-4 h-4" style={{ color: item.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-300 leading-snug">{item.text}</p>
                    <p className="text-[10px] text-gray-600 mt-1">{item.time}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
