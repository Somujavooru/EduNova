"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "./Button";
import { CircularLogo } from "./CircularLogo";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass py-2.5' : 'bg-transparent py-4'}`}>
      <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group relative z-10 transition-transform hover:scale-105 duration-300">
          <CircularLogo className="w-[40px] md:w-[48px] h-[40px] md:h-[48px]" />
          <div className="flex flex-col hidden sm:flex justify-center">
            <span className="text-lg md:text-xl font-black tracking-widest text-glow leading-none text-white mt-0.5">EduNova</span>
            <span className="text-[8px] md:text-[9px] text-[var(--color-neon-blue)] font-bold tracking-widest mt-1 uppercase opacity-90">Where Student Ideas Become Reality</span>
          </div>
        </Link>
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/marketplace" className="text-gray-300 hover:text-[var(--color-neon-blue)] transition-colors">Marketplace</Link>
          <Link href="/requests" className="text-gray-300 hover:text-[var(--color-neon-blue)] transition-colors">Custom Projects</Link>
          <Link href="/dashboard" className="text-gray-300 hover:text-[var(--color-neon-blue)] transition-colors">Dashboard</Link>
          <Link href="/contact" className="text-gray-300 hover:text-[var(--color-neon-blue)] transition-colors">Contact</Link>
          {user?.role === "admin" && <Link href="/admin" className="text-[var(--color-neon-purple)] hover:text-white transition-colors font-semibold">Admin</Link>}
        </nav>
        
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <Link href="/dashboard" className="text-gray-300 hover:text-[var(--color-neon-blue)] mr-2">
                Hi, {user.name}
              </Link>
              <Button variant="ghost" onClick={logout}>Logout</Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" as="div">Login</Button>
              </Link>
              <Link href="/signup">
                <Button variant="primary" as="div">Sign Up</Button>
              </Link>
            </>
          )}
        </div>
        
        {/* Mobile Menu Toggle */}
        <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>
      
      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-white/10 mt-3 overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-4">
              <Link href="/marketplace" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-[var(--color-neon-blue)] p-2">Marketplace</Link>
              <Link href="/requests" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-[var(--color-neon-blue)] p-2">Custom Projects</Link>
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-[var(--color-neon-blue)] p-2">Dashboard</Link>
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-[var(--color-neon-blue)] p-2">Contact</Link>
              {user?.role === "admin" && <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="text-[var(--color-neon-purple)] hover:text-white p-2 font-semibold">Admin Panel</Link>}
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-white/10">
                {user ? (
                  <>
                    <div className="text-center text-gray-400 mb-2">Logged in as {user.name}</div>
                    <Button variant="outline" fullWidth onClick={() => { logout(); setMobileMenuOpen(false); }}>Logout</Button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" fullWidth as="div">Login</Button>
                    </Link>
                    <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="primary" fullWidth as="div">Sign Up</Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
