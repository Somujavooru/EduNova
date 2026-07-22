"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getAllProjects, approveProject, rejectProject, deleteProject, setProjectFeatured, Project } from "@/lib/data/mockProjects";
import {
  FolderKanban, Search, CheckCircle, XCircle, Clock,
  Trash2, Star, TrendingUp, Award, Layout, IndianRupee,
  Tag, Calendar, User
} from "lucide-react";

function ProjectStatusBadge({ status }: { status: Project["status"] }) {
  const config = {
    pending: { label: "Pending", color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30" },
    approved: { label: "Approved", color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30" },
    rejected: { label: "Rejected", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30" },
  };
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${c.color} ${c.bg} border ${c.border}`}>
      {c.label}
    </span>
  );
}

function FeaturedBadge({ featured }: { featured: Project["featured"] }) {
  if (featured === "none") return null;
  const config: Record<string, { label: string; color: string; bg: string; border: string; icon: typeof Star }> = {
    trending: { label: "Trending", color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30", icon: TrendingUp },
    featured: { label: "Featured", color: "text-[#00d4ff]", bg: "bg-[#00d4ff]/10", border: "border-[#00d4ff]/30", icon: Star },
    recommended: { label: "Recommended", color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30", icon: Award },
    banner: { label: "Homepage Banner", color: "text-[var(--color-neon-purple)]", bg: "bg-[var(--color-neon-purple)]/10", border: "border-[var(--color-neon-purple)]/30", icon: Layout },
  };
  const c = config[featured];
  if (!c) return null;
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${c.color} ${c.bg} border ${c.border}`}>
      <Icon className="w-3 h-3" /> {c.label}
    </span>
  );
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [featureDropdown, setFeatureDropdown] = useState<string | null>(null);

  const refresh = async () => {
    const fetched = await getAllProjects();
    setProjects(fetched);
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleApprove = async (id: string) => { await approveProject(id); refresh(); };
  const handleReject = async (id: string) => { await rejectProject(id); refresh(); };
  const handleDelete = async (id: string) => { await deleteProject(id); refresh(); };
  const handleSetFeatured = async (id: string, featured: Project["featured"]) => {
    await setProjectFeatured(id, featured);
    refresh();
    setFeatureDropdown(null);
  };

  const filtered = projects.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.sellerName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center">
          <FolderKanban className="w-5 h-5 text-[#00ff88]" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">Project Management</h1>
          <p className="text-gray-500 text-xs">Approve, reject, feature, and manage all uploaded projects</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[var(--color-neon-blue)]/50 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map(f => (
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

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center text-gray-600">
              <FolderKanban className="w-10 h-10 mx-auto mb-3 text-gray-700" />
              <p>No projects found.</p>
            </div>
          ) : (
            filtered.map((project, i) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.03 }}
                className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-5 hover:border-white/20 transition-all"
              >
                {/* Top Row - with Thumbnail */}
                <div className="flex items-start gap-4 mb-3">
                  <div className="w-20 h-14 rounded-lg overflow-hidden border border-white/10 flex-shrink-0">
                    <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-bold text-lg truncate">{project.title}</h3>
                    <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{project.description}</p>
                  </div>
                  <p className="text-xl font-black text-[var(--color-neon-purple)] ml-3 flex-shrink-0">₹{project.price.toLocaleString("en-IN")}</p>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <ProjectStatusBadge status={project.status} />
                  <FeaturedBadge featured={project.featured} />
                </div>

                {/* Meta */}
                <div className="grid grid-cols-3 gap-3 text-xs text-gray-400 mb-4">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-gray-600" /> {project.sellerName}
                  </span>
                  <span className="flex items-center gap-1.5 capitalize">
                    <Tag className="w-3.5 h-3.5 text-gray-600" /> {project.category}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-600" />
                    {new Date(project.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" })}
                  </span>
                </div>

                {/* Tech Stack */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {project.techStack.map(t => (
                    <span key={t} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-gray-400 font-medium">{t}</span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-white/5">
                  {project.status === "pending" && (
                    <>
                      <button onClick={() => handleApprove(project.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-bold hover:bg-green-500/20 transition-colors">
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => handleReject(project.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-colors">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}

                  {/* Featured Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setFeatureDropdown(featureDropdown === project.id ? null : project.id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition-colors"
                    >
                      <Star className="w-3.5 h-3.5" /> Feature
                    </button>
                    <AnimatePresence>
                      {featureDropdown === project.id && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="absolute bottom-full left-0 mb-2 w-44 rounded-xl bg-[#0c0c1d] border border-white/10 shadow-2xl overflow-hidden z-10"
                        >
                          {(["none", "trending", "featured", "recommended", "banner"] as const).map(opt => (
                            <button
                              key={opt}
                              onClick={() => handleSetFeatured(project.id, opt)}
                              className={`w-full text-left px-4 py-2.5 text-xs font-medium transition-colors hover:bg-white/5 ${
                                project.featured === opt ? "text-[var(--color-neon-purple)] bg-[var(--color-neon-purple)]/5" : "text-gray-400"
                              }`}
                            >
                              {opt === "none" ? "— Remove" : opt.charAt(0).toUpperCase() + opt.slice(1)}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <button onClick={() => handleDelete(project.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/5 border border-white/10 text-gray-500 text-xs font-bold hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/30 transition-colors ml-auto">
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
