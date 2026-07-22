"use client";
import { ReactNode } from "react";
import { motion } from "framer-motion";

interface CardProps {
  children: ReactNode;
  className?: string;
  glowOnHover?: boolean;
}

export function Card({ children, className = "", glowOnHover = false }: CardProps) {
  return (
    <motion.div
      whileHover={glowOnHover ? { y: -5 } : {}}
      className={`glass-card rounded-2xl p-6 transition-all duration-300 ${glowOnHover ? 'hover:box-glow' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}
