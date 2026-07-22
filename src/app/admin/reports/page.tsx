"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flag, AlertTriangle, ShieldAlert, Bug, UserX,
  CheckCircle, XCircle, Eye, MessageSquare, Clock
} from "lucide-react";

import { Report, getAllReports, updateReportStatus } from "@/lib/data/reports";

function TypeBadge({ type }: { type: Report["type"] }) {
  const config: Record<string, { label: string; color: string; bg: string; border: string; icon: typeof Flag }> = {
    plagiarism: { label: "Plagiarism", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30", icon: AlertTriangle },
    spam: { label: "Spam", color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30", icon: Bug },
    inappropriate: { label: "Inappropriate", color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30", icon: ShieldAlert },
    fake_account: { label: "Fake Account", color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/30", icon: UserX },
    other: { label: "Other", color: "text-gray-400", bg: "bg-white/5", border: "border-white/10", icon: Flag },
  };
  const c = config[type];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${c.color} ${c.bg} border ${c.border}`}>
      <Icon className="w-3 h-3" /> {c.label}
    </span>
  );
}

function StatusBadge({ status }: { status: Report["status"] }) {
  const config = {
    open: { label: "Open", color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30" },
    resolved: { label: "Resolved", color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30" },
    dismissed: { label: "Dismissed", color: "text-gray-400", bg: "bg-white/5", border: "border-white/10" },
  };
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${c.color} ${c.bg} border ${c.border}`}>
      {c.label}
    </span>
  );
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState(getAllReports());
  const [filter, setFilter] = useState<"all" | "open" | "resolved" | "dismissed">("all");

  const handleResolve = (id: string) => {
    updateReportStatus(id, "resolved");
    setReports(getAllReports());
  };

  const handleDismiss = (id: string) => {
    updateReportStatus(id, "dismissed");
    setReports(getAllReports());
  };

  const filtered = filter === "all" ? reports : reports.filter(r => r.status === filter);

  const openCount = reports.filter(r => r.status === "open").length;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
          <Flag className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">Reports & Moderation</h1>
          <p className="text-gray-500 text-xs">Review flagged content, spam, and suspicious accounts</p>
        </div>
        {openCount > 0 && (
          <span className="ml-auto px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold">
            {openCount} Open
          </span>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {(["all", "open", "resolved", "dismissed"] as const).map(f => (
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

      {/* Reports List */}
      <div className="flex flex-col gap-4">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center text-gray-600">
              <Flag className="w-10 h-10 mx-auto mb-3 text-gray-700" />
              <p>No {filter === "all" ? "" : filter} reports.</p>
            </div>
          ) : (
            filtered.map((report, i) => (
              <motion.div
                key={report.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.04 }}
                className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-5 hover:border-white/20 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <TypeBadge type={report.type} />
                      <StatusBadge status={report.status} />
                    </div>
                    <h3 className="text-white font-bold text-lg">
                      {report.targetType === "project" ? "📦" : "👤"} {report.targetTitle}
                    </h3>
                  </div>
                  <span className="text-[10px] text-gray-600 flex items-center gap-1 whitespace-nowrap">
                    <Clock className="w-3 h-3" />
                    {new Date(report.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })}
                  </span>
                </div>

                <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4 mb-4">
                  <div className="flex items-start gap-2">
                    <MessageSquare className="w-4 h-4 text-gray-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-300 leading-relaxed">{report.reason}</p>
                      <p className="text-[10px] text-gray-600 mt-2">Reported by: <span className="text-gray-400 font-medium">{report.reportedBy}</span></p>
                    </div>
                  </div>
                </div>

                {report.status === "open" && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleResolve(report.id)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-bold hover:bg-green-500/20 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Mark Resolved
                    </button>
                    <button
                      onClick={() => handleDismiss(report.id)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 text-xs font-bold hover:bg-white/10 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Dismiss
                    </button>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
