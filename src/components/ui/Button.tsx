"use client";
import { motion } from "framer-motion";
import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  as?: "button" | "div" | "span";
}

export function Button({ 
  children, 
  variant = "primary", 
  size = "md", 
  fullWidth = false,
  className = "",
  as = "button",
  ...props 
}: ButtonProps) {
  
  const baseStyles = "relative inline-flex items-center justify-center font-medium transition-all duration-300 rounded-lg overflow-hidden";
  
  const variants = {
    primary: "bg-gradient-to-r from-[var(--color-neon-purple)] to-[var(--color-neon-blue)] text-white shadow-[0_0_15px_rgba(176,38,255,0.4)] hover:shadow-[0_0_25px_rgba(0,240,255,0.6)] border-none",
    secondary: "bg-white/10 text-white backdrop-blur-md border border-white/20 hover:bg-white/20",
    outline: "bg-transparent text-[var(--color-neon-blue)] border border-[var(--color-neon-blue)] hover:shadow-[0_0_15px_rgba(0,240,255,0.4)]",
    ghost: "bg-transparent text-gray-300 hover:text-white hover:bg-white/5"
  };
  
  const sizes = {
    sm: "text-sm px-4 py-2",
    md: "text-base px-6 py-3",
    lg: "text-lg px-8 py-4 font-bold"
  };

  const Component = as === "div" ? motion.div : as === "span" ? motion.span : motion.button;

  return (
    <Component
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      suppressHydrationWarning
      {...(props as any)}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      {variant === "primary" && (
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out pointer-events-none z-0" />
      )}
    </Component>
  );
}
