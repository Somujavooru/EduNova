"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import {
  Search, Filter, Users, ShieldBan, ShieldCheck, Trash2,
  Mail, Calendar, ShoppingCart, ShieldAlert, Crown
} from "lucide-react";

// For this page, we extend the User interface to include UI specific optional fields if they exist
interface AdminUser extends User {
  status?: "active" | "blocked";
  joinedAt?: string;
  totalPurchases?: number;
}

function StatusBadge({ status }: { status?: "active" | "blocked" }) {
  const currentStatus = status || "active";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
      currentStatus === "active"
        ? "text-green-400 bg-green-500/10 border border-green-500/30"
        : "text-red-400 bg-red-500/10 border border-red-500/30"
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${currentStatus === "active" ? "bg-green-400" : "bg-red-400"}`} />
      {currentStatus}
    </span>
  );
}

function RoleBadge({ role }: { role: string }) {
  const isAdmin = role === "admin";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
      isAdmin 
        ? "text-purple-400 bg-purple-500/10 border border-purple-500/30" 
        : "text-gray-400 bg-white/5 border border-white/10"
    }`}>
      {role || "user"}
    </span>
  );
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "blocked" | "admin">("all");
  const [confirmAction, setConfirmAction] = useState<{ id: string; action: "block" | "unblock" | "delete" | "promote" | "demote" } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const snap = await getDocs(collection(db, "users"));
      const userList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AdminUser));
      setUsers(userList);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAction = async () => {
    if (!confirmAction || !currentUser || currentUser.role !== "admin") return;
    
    try {
      const userRef = doc(db, "users", confirmAction.id);
      
      if (confirmAction.action === "block") await updateDoc(userRef, { status: "blocked" });
      if (confirmAction.action === "unblock") await updateDoc(userRef, { status: "active" });
      if (confirmAction.action === "delete") await deleteDoc(userRef);
      if (confirmAction.action === "promote") await updateDoc(userRef, { role: "admin" });
      if (confirmAction.action === "demote") await updateDoc(userRef, { role: "user" });

      await fetchUsers();
    } catch (err) {
      console.error("Error performing user action:", err);
    }
    setConfirmAction(null);
  };

  const filtered = users.filter(u => {
    const matchSearch = u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    let matchStatus = true;
    if (filterStatus === "active") matchStatus = (u.status || "active") === "active";
    if (filterStatus === "blocked") matchStatus = u.status === "blocked";
    if (filterStatus === "admin") matchStatus = u.role === "admin";
    
    return matchSearch && matchStatus;
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#00d4ff]/10 border border-[#00d4ff]/30 flex items-center justify-center">
          <Users className="w-5 h-5 text-[#00d4ff]" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">User Management</h1>
          <p className="text-gray-500 text-xs">View, search, and manage all registered users in Firestore</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[var(--color-neon-blue)]/50 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "active", "blocked", "admin"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                filterStatus === f
                  ? "bg-[var(--color-neon-purple)]/20 text-[var(--color-neon-purple)] border border-[var(--color-neon-purple)]/30"
                  : "bg-white/5 text-gray-500 border border-white/10 hover:text-white hover:bg-white/10"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <div className="min-w-[900px]">
            {/* Table Header */}
            <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_120px] gap-4 px-5 py-3 border-b border-white/10 text-[10px] text-gray-500 uppercase tracking-wider font-bold">
              <span>User</span>
              <span>Role</span>
              <span>Last Login</span>
              <span>Provider</span>
              <span>Discount</span>
              <span>Status</span>
              <span>Actions</span>
            </div>

        {/* User Rows */}
        <AnimatePresence>
          {isLoading ? (
            <div className="p-12 text-center text-gray-600 flex justify-center">
               <div className="w-8 h-8 rounded-full border-2 border-[var(--color-neon-purple)] border-t-transparent animate-spin mx-auto" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-600">
              <Users className="w-10 h-10 mx-auto mb-3 text-gray-700" />
              <p>No users found matching your criteria.</p>
            </div>
          ) : (
            filtered.map((u, i) => (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.03 }}
                className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_120px] gap-4 px-5 py-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors items-center"
              >
                {/* User Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--color-neon-purple)]/30 to-[var(--color-neon-blue)]/30 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {u.name?.charAt(0) || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-white font-semibold truncate">{u.name}</p>
                    <p className="text-[11px] text-gray-500 flex items-center gap-1 truncate">
                      <Mail className="w-3 h-3 flex-shrink-0" /> {u.email}
                    </p>
                  </div>
                </div>

                {/* Role */}
                <div>
                  <RoleBadge role={u.role} />
                </div>

                {/* Last Login / Joined */}
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-gray-600" />
                  {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" }) : "N/A"}
                </span>

                {/* Provider / Activity */}
                <div className="flex items-center gap-3 text-xs text-gray-400 capitalize">
                  {u.provider || "local"}
                </div>

                {/* Discount */}
                <div className="text-xs font-bold text-green-400">
                  ₹{(u.availableDiscount || 0).toLocaleString("en-IN")}
                </div>

                {/* Status */}
                <div>
                  <StatusBadge status={u.status} />
                </div>

                {/* Actions */}
                <div className="flex gap-1 justify-end">
                  {currentUser?.id !== u.id && (
                    <>
                      {/* Promote/Demote */}
                      {u.role === "admin" ? (
                        <button
                           onClick={() => setConfirmAction({ id: u.id, action: "demote" })}
                           className="p-2 rounded-lg hover:bg-gray-500/10 text-gray-500 hover:text-gray-400 transition-colors"
                           title="Remove Admin Rights"
                        >
                          <ShieldBan className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                           onClick={() => setConfirmAction({ id: u.id, action: "promote" })}
                           className="p-2 rounded-lg hover:bg-purple-500/10 text-gray-500 hover:text-purple-400 transition-colors"
                           title="Make Admin"
                        >
                          <Crown className="w-4 h-4" />
                        </button>
                      )}

                      {/* Block/Unblock */}
                      {u.status === "blocked" ? (
                        <button
                          onClick={() => setConfirmAction({ id: u.id, action: "unblock" })}
                          className="p-2 rounded-lg hover:bg-green-500/10 text-gray-500 hover:text-green-400 transition-colors"
                          title="Unblock User"
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => setConfirmAction({ id: u.id, action: "block" })}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors"
                          title="Block User"
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                      )}

                      {/* Delete */}
                      <button
                        onClick={() => setConfirmAction({ id: u.id, action: "delete" })}
                        className="p-2 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setConfirmAction(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-[#0c0c1d] border border-white/10 rounded-2xl p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-white font-bold text-lg mb-2">
                Confirm {confirmAction.action.charAt(0).toUpperCase() + confirmAction.action.slice(1)}
              </h3>
              <p className="text-gray-400 text-sm mb-6">
                Are you sure you want to {confirmAction.action} this user? {confirmAction.action === "delete" && "This action cannot be undone."}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmAction(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 text-gray-400 font-semibold text-sm hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAction}
                  className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm text-white transition-colors ${
                    confirmAction.action === "delete" || confirmAction.action === "block" || confirmAction.action === "demote"
                      ? "bg-red-500/80 hover:bg-red-500"
                      : "bg-green-500/80 hover:bg-green-500"
                  }`}
                >
                  Confirm Action
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
