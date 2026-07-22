"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Rocket, Code, Cpu, ShieldCheck } from "lucide-react";
import { CategorySlider } from "@/components/ui/CategorySlider";
import { Project, getAllProjects } from "@/lib/data/mockProjects";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { HolographicCore } from "@/components/ui/HolographicCore";
import { useState, useEffect } from "react";

export default function Home() {
  const router = useRouter();
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  
  useEffect(() => {
    const fetchProjects = async () => {
      const projects = await getAllProjects();
      setFeaturedProjects([...projects].sort((a, b) => b.rating - a.rating).slice(0, 3));
    };
    fetchProjects();
  }, []);

  const handleCategorySelect = (categoryId: string) => {
    // Navigate to marketplace with pre-selected category
    // Note: Passing state via query param could be implemented later, routing is fine for now
    router.push('/marketplace');
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[75vh] flex flex-col items-center justify-start pt-8 md:pt-16 overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--color-neon-purple)]/20 rounded-full blur-[120px] -z-10" />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-neon-blue)]/20 rounded-full blur-[100px] -z-10" />
        
        <HolographicCore />
        
        <div className="text-center w-full max-w-5xl mx-auto px-4 md:px-8 xl:px-12 relative z-10 mt-12 md:mt-16">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Fuel Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-neon-purple)] to-[var(--color-neon-blue)] text-glow pb-2">
              Engineering Innovation
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            The futuristic student-focused ecosystem. Discover premium, curated IoT systems, AI/ML models, and software projects — handpicked for quality.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/marketplace" className="w-full sm:w-auto">
              <Button size="lg" fullWidth as="div">
                <Rocket className="w-5 h-5 mr-2" />
                Explore Projects
              </Button>
            </Link>
            <Link href="/marketplace" className="w-full sm:w-auto">
              <Button size="lg" variant="secondary" fullWidth as="div">
                <Cpu className="w-5 h-5 mr-2" />
                Browse Categories
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Stats/Features Banner */}
        <div className="w-full mt-12 md:mt-16 relative z-10">
          <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { icon: <Cpu className="text-[var(--color-neon-blue)] w-6 h-6" />, label: "500+ Projects", sub: "Ready to deploy" },
              { icon: <Code className="text-[var(--color-neon-purple)] w-6 h-6" />, label: "Clean Code", sub: "Production grade" },
              { icon: <Rocket className="text-[var(--color-neon-pink)] w-6 h-6" />, label: "Fast Delivery", sub: "Instant downloads" },
              { icon: <ShieldCheck className="text-[var(--color-neon-blue)] w-6 h-6" />, label: "Verified", sub: "Tested & secure" },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-4 flex flex-col items-center justify-center text-center">
                <div className="mb-2">{stat.icon}</div>
                <h3 className="font-bold text-white">{stat.label}</h3>
                <p className="text-xs text-gray-400">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 md:py-32 relative z-10">
        <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 mb-12 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-glow">Trending Categories</h2>
          <Link href="/marketplace" className="text-[var(--color-neon-blue)] hover:underline text-sm md:text-base md:mt-2">
            View All Categories
          </Link>
        </div>
        <CategorySlider onSelect={handleCategorySelect} />
      </section>

      {/* Featured Projects Section */}
      <section className="py-12 pb-24 relative z-10">
        <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-white mb-4 text-glow">Featured Projects</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Handpicked top-rated projects ready for you to explore and download.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 md:gap-8">
            {featuredProjects.map((project) => (
              <Card key={project.id} glowOnHover className="flex flex-col h-full group/card">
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
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-white leading-tight">{project.title}</h3>
                  <span className="px-2 py-1 text-xs rounded bg-[var(--color-neon-blue)]/20 text-[var(--color-neon-blue)] ml-2 whitespace-nowrap">
                    ★ {project.rating}
                  </span>
                </div>
                <p className="text-gray-400 text-sm flex-1 mb-4 line-clamp-2">
                  {project.description}
                </p>
                <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-hide pb-1" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
                  <style dangerouslySetInnerHTML={{__html: `
                    .scrollbar-hide::-webkit-scrollbar { display: none; }
                  `}} />
                  {project.techStack.slice(0, 3).map(tech => (
                    <span key={tech} className="text-[10px] px-2 py-1 bg-white/10 rounded text-gray-300 whitespace-nowrap">
                      {tech}
                    </span>
                  ))}
                  {project.techStack.length > 3 && (
                    <span className="text-[10px] px-2 py-1 bg-white/10 rounded text-gray-300">+{project.techStack.length - 3}</span>
                  )}
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-xl font-bold text-[var(--color-neon-purple)]">₹{project.price.toLocaleString("en-IN")}</span>
                  <Link href={`/marketplace`}>
                    <Button size="sm" as="div">View Details</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
