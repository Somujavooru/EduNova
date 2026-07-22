"use client";

import { useState, useEffect } from "react";
import { Project } from "@/lib/data/mockProjects";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, ShoppingCart, Download, User, Tag, Layers, Calendar, MessageSquare, Sparkles, PackageCheck } from "lucide-react";
import { Button } from "./Button";
import { PreviewModal } from "./PreviewModal";
import { CheckoutModal } from "./CheckoutModal";
import { StarRating } from "./StarRating";
import { ReviewSection } from "./ReviewSection";
import { CommentSection } from "./CommentSection";
import { getAverageRating } from "@/lib/data/reviews";

interface Props {
  project: Project | null;
  onClose: () => void;
}

type TabKey = "overview" | "reviews" | "comments";

export function ProjectDetailModal({ project, onClose }: Props) {
  const [showPreview, setShowPreview] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [liveRating, setLiveRating] = useState({ average: 0, count: 0 });

  useEffect(() => {
    if (project) {
      getAverageRating(project.id).then(setLiveRating);
      setActiveTab("overview");
    }
  }, [project]);

  if (!project) return null;

  if (showPreview) {
    return (
      <PreviewModal
        project={project}
        onClose={() => setShowPreview(false)}
        onBuyNow={() => {
          setShowPreview(false);
          setShowCheckout(true);
        }}
      />
    );
  }

  if (showCheckout) {
    return (
      <CheckoutModal
        project={project}
        onClose={() => {
          setShowCheckout(false);
          onClose();
        }}
      />
    );
  }

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "overview", label: "Overview", icon: <Layers className="w-3.5 h-3.5" /> },
    { key: "reviews", label: `Reviews (${liveRating.count})`, icon: <Star className="w-3.5 h-3.5" /> },
    { key: "comments", label: "Discussion", icon: <MessageSquare className="w-3.5 h-3.5" /> },
  ];

  const isCustomProject = (project as any).fromCustomRequest === true;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0a0a1a]/95 backdrop-blur-xl shadow-[0_0_60px_rgba(0,240,255,0.15)] modal-scrollable custom-scrollbar"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header Image/Video Area */}
          <div className="h-60 rounded-t-2xl border-b border-white/10 relative overflow-hidden group">
            {project.demoVideoUrl ? (
              <iframe
                src={project.demoVideoUrl.includes("drive.google.com") ? project.demoVideoUrl.replace("/view", "/preview") : project.demoVideoUrl}
                className="w-full h-full border-0"
                allow="autoplay"
                allowFullScreen
                title={`${project.title} Demo`}
              />
            ) : (
              <img
                src={project.thumbnail}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            )}
            <div className={`absolute inset-0 bg-gradient-to-t from-[#0a0a1a] via-[#0a0a1a]/40 to-transparent pointer-events-none transition-opacity ${project.demoVideoUrl ? 'opacity-0 group-hover:opacity-100' : ''}`} />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="text-[10px] px-3 py-1.5 rounded-lg bg-black/50 backdrop-blur-md text-[var(--color-neon-blue)] border border-[var(--color-neon-blue)]/30 uppercase font-bold tracking-wider">
                {project.category}
              </span>
              {isCustomProject && (
                <span className="text-[10px] px-3 py-1.5 rounded-lg bg-[var(--color-neon-purple)]/30 backdrop-blur-md text-[var(--color-neon-purple)] border border-[var(--color-neon-purple)]/30 uppercase font-bold tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Originally Custom Project
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 md:p-8">
            {/* Title & Rating */}
            <div className="flex items-start justify-between mb-4">
              <h2 className="text-2xl md:text-3xl font-black text-white leading-tight pr-4">
                {project.title}
              </h2>
              <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--color-neon-blue)]/15 border border-[var(--color-neon-blue)]/30 flex-shrink-0">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-white font-bold text-sm">
                  {liveRating.count > 0 ? liveRating.average.toFixed(1) : project.rating}
                </span>
                <span className="text-gray-400 text-xs">
                  ({liveRating.count > 0 ? liveRating.count : project.reviewsCount})
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 bg-white/5 rounded-xl p-1 border border-white/10">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                    activeTab === tab.key
                      ? "bg-[var(--color-neon-blue)]/20 text-[var(--color-neon-blue)] border border-[var(--color-neon-blue)]/30"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  {/* Description */}
                  <p className="text-gray-400 text-base leading-relaxed mb-6">
                    {project.description}
                  </p>

                  {/* Final Deliverables */}
                  {project.finalDeliverables && project.finalDeliverables.length > 0 && (
                    <div className="mb-6 p-4 rounded-xl border border-[var(--color-neon-purple)]/20 bg-[var(--color-neon-purple)]/5 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-neon-purple)]/0 via-[var(--color-neon-purple)]/5 to-[var(--color-neon-purple)]/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                      
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <PackageCheck className="w-5 h-5 text-[var(--color-neon-purple)]" />
                          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Included in Purchase</h4>
                        </div>
                        <span className="text-[10px] text-[var(--color-neon-purple)] border border-[var(--color-neon-purple)]/30 px-2 py-1 rounded-md font-bold uppercase tracking-wider bg-[var(--color-neon-purple)]/10">Unlocked After Payment</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        {project.finalDeliverables.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-neon-blue)] shadow-[0_0_8px_var(--color-neon-blue)]" />
                            <span className="text-sm text-gray-300 font-medium">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Info Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                      <User className="w-5 h-5 text-[var(--color-neon-purple)]" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500">Curated By</p>
                        <p className="text-sm font-semibold text-white">EduNova Team</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                      <Tag className="w-5 h-5 text-[var(--color-neon-blue)]" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500">Category</p>
                        <p className="text-sm font-semibold text-white capitalize">{project.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                      <Calendar className="w-5 h-5 text-[var(--color-neon-purple)]" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500">Listed</p>
                        <p className="text-sm font-semibold text-white">{new Date(project.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                      <Star className="w-5 h-5 text-yellow-400" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gray-500">Reviews</p>
                        <p className="text-sm font-semibold text-white">{liveRating.count > 0 ? liveRating.count : project.reviewsCount} Reviews</p>
                      </div>
                    </div>
                  </div>

                  {/* Tech Stack */}
                  <div className="mb-8">
                    <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-3">Technologies Used</h3>
                    <div className="flex flex-wrap gap-2">
                      {project.techStack.map(tech => (
                        <span key={tech} className="text-xs px-3 py-1.5 rounded-full bg-white/10 text-gray-200 border border-white/10 hover:border-[var(--color-neon-blue)]/50 transition-colors">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "reviews" && (
                <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <ReviewSection projectId={project.id} />
                </motion.div>
              )}

              {activeTab === "comments" && (
                <motion.div key="comments" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <CommentSection projectId={project.id} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Price & Actions — always visible */}
            <div className="flex items-center justify-between pt-6 border-t border-white/10 mt-6">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Price</p>
                <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-neon-purple)] to-[var(--color-neon-blue)]">
                  ₹{project.price.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" size="md" onClick={() => setShowPreview(true)}>
                  <Download className="w-4 h-4" />
                  Preview
                </Button>
                <Button size="md" onClick={() => setShowCheckout(true)}>
                  <ShoppingCart className="w-4 h-4" />
                  Buy Now
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
