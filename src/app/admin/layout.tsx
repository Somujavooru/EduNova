"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  CreditCard,
  FolderKanban,
  Flag,
  Settings,
  Shield,
  Crown,
  LogOut,
  ChevronRight,
  FileQuestion,
  Star,
  MessageSquare
} from "lucide-react";

const sidebarLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/custom-requests", label: "Custom Requests", icon: FileQuestion },
  { href: "/admin/add-project", label: "Add Project", icon: PlusCircle },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/reviews", label: "Reviews & Feedback", icon: Star },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // Notification badge counts
  const [badgeCounts, setBadgeCounts] = useState<Record<string, number>>({});
  const stopPolling = useRef(false);

  const fetchBadgeCounts = useCallback(async () => {
    if (stopPolling.current) return;
    try {
      const [{ getAllCustomRequests }, { getAllOrders }, { getAllReports }, { getContactMessages }] = await Promise.all([
        import("@/lib/data/customRequests"),
        import("@/lib/data/orders"),
        import("@/lib/data/reports"),
        import("@/lib/data/contact"),
      ]);

      const requests = await getAllCustomRequests();
      const orders = await getAllOrders();
      const reports = await getAllReports();
      const messages = getContactMessages();

      // Count pending/new custom requests (pending, reviewing, negotiating, counter_offered)
      const pendingRequests = requests.filter(r =>
        ["pending", "reviewing", "counter_offered"].includes(r.status)
      ).length;

      // Count payments awaiting approval
      const pendingPayments = orders.filter(o => o.status === "pending").length;

      // Count open reports
      const pendingReports = reports.filter(r => r.status === "open").length;
      
      // Count new messages
      const pendingMessages = messages.filter(m => m.status === "new").length;

      setBadgeCounts({
        "/admin/custom-requests": pendingRequests,
        "/admin/payments": pendingPayments,
        "/admin/reports": pendingReports,
        "/admin/messages": pendingMessages,
      });
    } catch (error: any) {
      if (error?.code === 'resource-exhausted' || error?.message?.includes('quota')) {
        console.warn("[Admin] Quota exhausted, stopping background badge polling.");
        stopPolling.current = true;
      }
      // Silently fail — badges are non-critical
    }
  }, []);

  useEffect(() => {
    fetchBadgeCounts();
    // Temporary: 5-second polling disabled to save Firestore read quota.
    // Replace with onSnapshot listeners for optimized badge counts later.
  }, [fetchBadgeCounts]);

  // Skip auth check for /admin/login
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!isLoginPage && user && user.role !== "admin") {
      console.log("[Admin] Access denied — role:", user.role, "redirecting to /");
      router.push("/");
    }
  }, [user, router, isLoginPage]);

  // If on login page, just render children (no sidebar)
  if (isLoginPage) {
    return <>{children}</>;
  }

  // If not logged in at all, show access denied
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-3">Admin Access Required</h1>
          <p className="text-gray-400 mb-6">Please login with admin credentials.</p>
          <Link href="/admin/login" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--color-neon-purple)] to-[var(--color-neon-blue)] text-white font-bold hover:opacity-90 transition-opacity">
            Admin Login <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // Not admin
  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-3">Access Denied</h1>
          <p className="text-gray-400 mb-6">You don&apos;t have permission to view this page.</p>
          <Link href="/dashboard" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-colors">
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 fixed left-0 top-0 bottom-0 z-40 border-r border-white/10 bg-[#060612]/95 backdrop-blur-xl flex flex-col">
        {/* Owner Badge */}
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-neon-purple)] to-[var(--color-neon-blue)] flex items-center justify-center shadow-[0_0_20px_rgba(176,38,255,0.4)]">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">{user.name}</p>
              <p className="text-[10px] text-[var(--color-neon-purple)] font-semibold uppercase tracking-wider">
                Platform Admin
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            const count = badgeCounts[link.href] || 0;
            return (
              <Link key={link.href} href={link.href}>
                <motion.div
                  whileHover={{ x: 4 }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-[var(--color-neon-purple)]/20 to-[var(--color-neon-blue)]/10 text-white border border-[var(--color-neon-purple)]/30 shadow-[0_0_15px_rgba(176,38,255,0.15)]"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-[var(--color-neon-purple)]" : ""}`} />
                  {link.label}
                  {count > 0 && (
                    <span className="ml-auto min-w-[20px] h-5 flex items-center justify-center px-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                      {count}
                    </span>
                  )}
                  {isActive && count === 0 && <ChevronRight className="w-4 h-4 ml-auto text-[var(--color-neon-purple)]" />}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        <div className="p-6 md:p-8 xl:p-10 max-w-[1400px]">
          {children}
        </div>
      </main>
    </div>
  );
}
