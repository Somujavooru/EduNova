"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getAllOrders, updateOrderStatus, Order } from "@/lib/data/orders";
import { updateCustomRequestFields } from "@/lib/data/customRequests";
import { Trash2, CheckCircle, ExternalLink, RefreshCw, IndianRupee, ShieldAlert, Package, Calendar, Clock, CreditCard, ChevronDown, ChevronUp, Check, XCircle, Eye, Image as ImageIcon, X, Search, Receipt, FolderDown, FileSpreadsheet, Hash } from "lucide-react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { generateInvoice } from "@/lib/invoiceGenerator";
import { downloadOrdersExcel } from "@/lib/exportOrders";
import { sendNotification } from "@/lib/notifications";

function StatusBadge({ status }: { status: Order["status"] }) {
  const config = {
    pending: { label: "Pending", icon: Clock, color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30" },
    approved: { label: "Approved", icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30" },
    rejected: { label: "Rejected", icon: XCircle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30" },
  };
  const c = config[status];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${c.color} ${c.bg} border ${c.border}`}>
      <Icon className="w-3 h-3" />
      {c.label}
    </span>
  );
}

export default function AdminPaymentsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [search, setSearch] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const refresh = async () => setOrders(await getAllOrders());

  useEffect(() => {
    refresh();
  }, []);

  const handleApprove = async (id: string) => {
    const order = await updateOrderStatus(id, "approved");
    if (order) {
      if (order.orderType === "advance_payment") {
        if (order.customRequestId) {
          await updateCustomRequestFields(order.customRequestId, { status: "planning" }, {
            status: "planning",
            advancePayment: { amount: order.amount, status: "verified", utrNumber: order.utrNumber, screenshot: order.paymentScreenshot, verifiedAt: new Date().toISOString() }
          });
        }
        
        // Unlock referral feature for THIS user
        try {
          const userRef = doc(db, "users", order.userId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            const updates: any = { referralUnlocked: true };
            if (!userData.referralCode) {
               updates.referralCode = Math.random().toString(36).substring(2, 10).toUpperCase();
            }
            await updateDoc(userRef, updates);
          }
        } catch (e) {
          console.error("Failed to unlock referral for user:", e);
        }

        // Compute actual total project value for reward calculation
        let totalProjectValue = order.amount * 4; // fallback: assume 25% advance
        if (order.customRequestId) {
          try {
            const { getCustomRequestById } = await import("@/lib/data/customRequests");
            const reqData = await getCustomRequestById(order.customRequestId);
            if (reqData) {
              const history = reqData.negotiationHistory || [];
              const lastOffer = history.length > 0 ? history[history.length - 1] : null;
              totalProjectValue = lastOffer ? lastOffer.price : (reqData.budget || order.amount * 4);
            }
          } catch (e) {
            console.error("Failed to look up custom request for reward calc:", e);
          }
        }

        import("@/lib/data/referrals").then(({ unlockReferralReward }) => {
          unlockReferralReward(order.userId, order.customRequestId || order.projectId, order.id, totalProjectValue);
        });
      }
      if (order.orderType === "final_payment" && order.customRequestId) {
        // Just verify payment, admin gives access explicitly later or we unlock delivery. Let's unlock delivery.
        await updateCustomRequestFields(order.customRequestId, { status: "delivered" }, {
          status: "delivered",
          finalPayment: { amount: order.amount, status: "verified", utrNumber: order.utrNumber, screenshot: order.paymentScreenshot, verifiedAt: new Date().toISOString() }
        });
      }

      sendNotification("payment_approved", {
        userName: order.userName,
        userEmail: order.userEmail,
        orderId: order.id,
        projectTitle: order.projectTitle,
      });
      sendNotification("download_unlocked", {
        userName: order.userName,
        userEmail: order.userEmail,
        orderId: order.id,
        projectTitle: order.projectTitle,
      });
    }
    refresh();
  };

  const handleReject = async (id: string) => {
    const order = await updateOrderStatus(id, "rejected");
    if (order) {
      if (order.orderType === "advance_payment" && order.customRequestId) {
        await updateCustomRequestFields(order.customRequestId, {}, {
          advancePayment: { amount: order.amount, status: "rejected", utrNumber: order.utrNumber, screenshot: order.paymentScreenshot }
        });
      }
      if (order.orderType === "final_payment" && order.customRequestId) {
        await updateCustomRequestFields(order.customRequestId, {}, {
          finalPayment: { amount: order.amount, status: "rejected", utrNumber: order.utrNumber, screenshot: order.paymentScreenshot }
        });
      }

      sendNotification("payment_rejected", {
        userName: order.userName,
        userEmail: order.userEmail,
        orderId: order.id,
        projectTitle: order.projectTitle,
      });
    }
    refresh();
  };

  const filtered = orders.filter(o => {
    const matchFilter = filter === "all" || o.status === filter;
    const matchSearch = o.projectTitle.toLowerCase().includes(search.toLowerCase()) ||
                        o.userName.toLowerCase().includes(search.toLowerCase()) ||
                        o.id.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalRevenue = orders.filter(o => o.status === "approved").reduce((s, o) => s + o.amount, 0);
  const pendingCount = orders.filter(o => o.status === "pending").length;
  const approvedCount = orders.filter(o => o.status === "approved").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/30 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Payment Verification</h1>
            <p className="text-gray-500 text-xs">Approve or reject payment screenshots</p>
          </div>
        </div>
        <button
          onClick={() => downloadOrdersExcel(orders, "EduNova_User_Orders.xlsx")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-neon-purple)]/10 border border-[var(--color-neon-purple)]/30 text-[var(--color-neon-purple)] text-xs font-bold hover:bg-[var(--color-neon-purple)]/20 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4" />
          Export Excel
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center">
            <Clock className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wider">Pending</p>
            <p className="text-2xl font-black text-yellow-400">{pendingCount}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/30 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wider">Approved</p>
            <p className="text-2xl font-black text-green-400">{approvedCount}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[var(--color-neon-purple)]/10 border border-[var(--color-neon-purple)]/30 flex items-center justify-center">
            <IndianRupee className="w-6 h-6 text-[var(--color-neon-purple)]" />
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wider">Revenue</p>
            <p className="text-2xl font-black text-[var(--color-neon-purple)]">₹{totalRevenue.toLocaleString("en-IN")}</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by project, buyer, or order ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[var(--color-neon-blue)]/50 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                filter === f
                  ? "bg-[var(--color-neon-purple)]/20 text-[var(--color-neon-purple)] border border-[var(--color-neon-purple)]/30"
                  : "bg-white/5 text-gray-500 border border-white/10 hover:text-white hover:bg-white/10"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="flex flex-col gap-4">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center text-gray-600">
              <CreditCard className="w-10 h-10 mx-auto mb-3 text-gray-700" />
              <p>No {filter === "all" ? "" : filter} payments found.</p>
            </div>
          ) : (
            filtered.map((order, i) => (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.03 }}
                className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-5 hover:border-white/20 transition-all"
              >
                {/* Top */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{order.projectTitle}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      <span className="text-[10px] text-gray-600 font-mono">{order.id}</span>
                      <StatusBadge status={order.status} />
                      {order.orderType === "advance_payment" && (
                        <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold uppercase tracking-wider">
                          Advance (25%)
                        </span>
                      )}
                      {order.orderType === "final_payment" && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold uppercase tracking-wider">
                          Final (75%)
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-2xl font-black text-[var(--color-neon-purple)]">₹{order.amount.toLocaleString("en-IN")}</p>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-xs mb-4">
                  <div>
                    <p className="text-gray-600 uppercase tracking-wider mb-1">Buyer</p>
                    <p className="text-white font-semibold">{order.userName}</p>
                    <p className="text-gray-500 text-[11px]">{order.userEmail}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 uppercase tracking-wider mb-1">UTR Number</p>
                    <p className="text-[var(--color-neon-blue)] font-mono font-bold flex items-center gap-1">
                      <Hash className="w-3 h-3" />
                      {order.utrNumber || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 uppercase tracking-wider mb-1">Curated By</p>
                    <p className="text-gray-300">EduNova Team</p>
                  </div>
                  <div>
                    <p className="text-gray-600 uppercase tracking-wider mb-1">Category</p>
                    <p className="text-gray-300 capitalize">{order.projectCategory}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 uppercase tracking-wider mb-1">Date & Time</p>
                    <p className="text-gray-300 whitespace-nowrap">{new Date(order.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-white/5">
                  <button
                    onClick={() => setPreviewImage(order.paymentScreenshot)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 text-sm font-medium hover:bg-white/10 transition-colors"
                  >
                    <Eye className="w-4 h-4" /> View Screenshot
                  </button>

                  {order.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleApprove(order.id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-bold hover:bg-green-500/20 transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => handleReject(order.id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-bold hover:bg-red-500/20 transition-colors"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </>
                  )}
                  {order.status === "approved" && (
                    <>
                      <button
                        onClick={() => generateInvoice(order)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-neon-blue)]/10 border border-[var(--color-neon-blue)]/30 text-[var(--color-neon-blue)] text-sm font-medium hover:bg-[var(--color-neon-blue)]/20 transition-colors"
                      >
                        <Receipt className="w-4 h-4" /> Download Invoice
                      </button>
                      <span className="text-green-400 text-xs font-bold flex items-center gap-1"><CheckCircle className="w-4 h-4" /> Delivered</span>
                    </>
                  )}
                  {order.status === "rejected" && (
                    <span className="text-red-400 text-xs font-bold flex items-center gap-1"><XCircle className="w-4 h-4" /> Rejected</span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Screenshot Preview Modal */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-hidden"
            onClick={() => { setPreviewImage(null); setIsZoomed(false); }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className={`relative w-full rounded-2xl border border-white/10 bg-[#0a0a1a] flex flex-col transition-all duration-300 ${isZoomed ? 'max-w-[95vw]' : 'max-w-2xl'}`}
              style={{ maxHeight: '95vh' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between flex-shrink-0 bg-[#0a0a1a] rounded-t-2xl z-10 sticky top-0">
                <h3 className="text-white font-bold">Payment Proof</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => setIsZoomed(!isZoomed)} className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    {isZoomed ? "Zoom Out" : "Zoom In"}
                  </button>
                  <button onClick={() => {
                    // Create a temporary window to show the base64 image
                    const w = window.open("");
                    if (w) {
                      w.document.write(`<iframe src="${previewImage}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                    }
                  }} className="text-gray-400 hover:text-[var(--color-neon-blue)] p-1.5 rounded-lg hover:bg-[var(--color-neon-blue)]/10 transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border border-transparent hover:border-[var(--color-neon-blue)]/30">
                    Open Full
                  </button>
                  <button onClick={() => { setPreviewImage(null); setIsZoomed(false); }} className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors ml-2">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className={`p-4 overflow-auto custom-scrollbar flex-1 min-h-0 bg-transparent flex justify-center ${isZoomed ? 'items-start' : 'items-center'}`}>
                <img src={previewImage} alt="Payment Screenshot" className={`w-full h-auto object-contain rounded-lg transition-transform duration-300 ${isZoomed ? 'max-h-none' : 'max-h-full'}`} onClick={() => setIsZoomed(!isZoomed)} style={{ cursor: isZoomed ? 'zoom-out' : 'zoom-in' }} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
