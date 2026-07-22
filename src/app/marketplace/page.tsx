"use client";

import { useState, useMemo, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FilterSidebar } from "@/components/ui/FilterSidebar";
import { ProjectDetailModal } from "@/components/ui/ProjectDetailModal";
import { getAllProjects, Project } from "@/lib/data/mockProjects";
import { CategoryKey } from "@/lib/data/categories";
// removed getAverageRating
import { StarRating } from "@/components/ui/StarRating";
import { Search, SlidersHorizontal, Eye, Layers, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function MarketplacePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<CategoryKey[]>([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    getAllProjects().then(setProjects);
  }, []);

  const toggleCategory = (id: CategoryKey) => {
    setSelectedCategories(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleSubCategory = (id: string) => {
    setSelectedSubCategories(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const clearAll = () => {
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setSearchQuery("");
  };

  const filteredProjects = useMemo(() => {
    return projects
      .filter(p => {
        const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              p.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category);
        
        const matchesSubCategory = selectedSubCategories.length === 0 || 
                                   selectedSubCategories.some(sub => p.subCategoryIds.includes(sub));

        return matchesSearch && matchesCategory && matchesSubCategory;
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") return a.price - b.price;
        if (sortBy === "price_desc") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        // latest (default)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [projects, selectedCategories, selectedSubCategories, searchQuery, sortBy]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 py-8 md:py-12">
      <div className="mb-8 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold mb-2 text-glow text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-neon-purple)] to-[var(--color-neon-blue)]">
            Explore Projects
          </h1>
          <p className="text-gray-400">
            {filteredProjects.length} projects available based on your filters.
          </p>
        </div>
        
        <button 
          className="md:hidden flex items-center justify-center gap-2 glass px-4 py-2 rounded-lg text-white"
          onClick={() => setShowMobileFilters(!showMobileFilters)}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar */}
        <div className={`w-full md:w-72 flex-shrink-0 ${showMobileFilters ? "block" : "hidden md:block"}`}>
          <FilterSidebar 
            selectedCategories={selectedCategories}
            selectedSubCategories={selectedSubCategories}
            onToggleCategory={toggleCategory}
            onToggleSubCategory={toggleSubCategory}
            onClearAll={clearAll}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 w-full">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search projects by name, tech..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors"
              />
            </div>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[var(--color-dark-bg)] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors"
            >
              <option value="latest">Sort by Latest</option>
              <option value="rating">Highest Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {/* Active Filters Chips */}
          {(selectedCategories.length > 0 || selectedSubCategories.length > 0) && (
            <div className="flex flex-wrap gap-2 mb-6">
              {selectedCategories.map(catId => (
                <span key={catId} className="px-3 py-1 bg-[var(--color-neon-purple)]/20 text-[var(--color-neon-purple)] rounded-full text-xs flex items-center gap-1 border border-[var(--color-neon-purple)]/30">
                  {catId} <button onClick={() => toggleCategory(catId)}>&times;</button>
                </span>
              ))}
              {selectedSubCategories.map(subId => (
                <span key={subId} className="px-3 py-1 bg-[var(--color-neon-blue)]/20 text-[var(--color-neon-blue)] rounded-full text-xs flex items-center gap-1 border border-[var(--color-neon-blue)]/30">
                  {subId} <button onClick={() => toggleSubCategory(subId)}>&times;</button>
                </span>
              ))}
            </div>
          )}

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card glowOnHover className="flex flex-col h-full group/card">
                    <div className="relative h-48 rounded-lg mb-4 border border-white/10 overflow-hidden">
                      <img
                        src={project.thumbnail}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" />
                      <span className="absolute top-2 left-2 text-[10px] px-2 py-1 rounded-md bg-black/50 backdrop-blur-sm text-[var(--color-neon-blue)] border border-[var(--color-neon-blue)]/30 uppercase font-bold tracking-wider">
                        {project.category}
                      </span>
                    </div>
                    {(project as any).fromCustomRequest && (
                      <div className="mb-2">
                        <span className="text-[9px] px-2 py-0.5 rounded bg-[var(--color-neon-purple)]/20 text-[var(--color-neon-purple)] border border-[var(--color-neon-purple)]/30 uppercase font-bold tracking-wider inline-flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" /> Community Requested
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-white leading-tight">{project.title}</h3>
                      {(() => {
                        const rating = project.rating || 5.0;
                        const count = project.reviewsCount || 0;
                        return (
                          <span className="px-2 py-1 text-xs rounded bg-[var(--color-neon-blue)]/20 text-[var(--color-neon-blue)] ml-2 whitespace-nowrap">
                            ★ {rating.toFixed(1)} ({count})
                          </span>
                        );
                      })()}
                    </div>
                    <p className="text-gray-400 text-sm flex-1 mb-4 line-clamp-2">
                      {project.description}
                    </p>
                    <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-hide pb-1">
                      {project.techStack.map(tech => (
                        <span key={tech} className="text-[10px] px-2 py-1 bg-white/10 rounded text-gray-300 whitespace-nowrap">
                          {tech}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <span className="text-xl font-bold text-[var(--color-neon-purple)]">₹{project.price.toLocaleString("en-IN")}</span>
                      <Button size="sm" onClick={() => setSelectedProject(project)}>
                        <Eye className="w-4 h-4" />
                        View Details
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-20 text-gray-500">
              No projects found matching your criteria. Try adjusting your filters.
            </div>
          )}
        </div>
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <ProjectDetailModal 
          project={selectedProject} 
          onClose={() => setSelectedProject(null)} 
        />
      )}
    </div>
  );
}
