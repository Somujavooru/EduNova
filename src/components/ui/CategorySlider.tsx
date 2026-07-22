"use client";

import { motion } from "framer-motion";
import { categories, CategoryKey } from "@/lib/data/categories";

interface Props {
  activeCategory?: CategoryKey | null;
  onSelect?: (categoryId: CategoryKey) => void;
}

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: "easeOut" as const } },
};

export function CategorySlider({ activeCategory, onSelect }: Props) {
  return (
    <div className="w-full py-8 px-2 md:px-0">
      <motion.div
        variants={gridVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5"
      >
        {categories.map((category) => {
          const Icon = category.icon;
          const isActive = activeCategory === category.id;

          return (
            <motion.button
              key={category.id}
              variants={itemVariants}
              whileHover={{ y: -6, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect?.(category.id)}
              className={`group relative flex items-center gap-4 px-5 py-5 rounded-2xl border transition-all duration-400 overflow-hidden text-left ${
                isActive
                  ? "bg-gradient-to-r from-[var(--color-neon-purple)]/15 to-[var(--color-neon-blue)]/15 border-[var(--color-neon-blue)] shadow-[0_0_25px_rgba(0,240,255,0.35)]"
                  : "bg-white/[0.03] border-white/10 hover:border-[var(--color-neon-blue)]/40 hover:bg-white/[0.06] hover:shadow-[0_0_20px_rgba(0,240,255,0.15)]"
              }`}
            >
              {/* Glow blob */}
              <div
                className={`absolute -top-6 -right-6 w-20 h-20 rounded-full blur-2xl transition-opacity duration-500 ${
                  isActive ? "opacity-30" : "opacity-0 group-hover:opacity-20"
                }`}
                style={{ background: "linear-gradient(135deg, var(--color-neon-purple), var(--color-neon-blue))" }}
              />

              {/* Icon */}
              <div
                className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-400 ${
                  isActive
                    ? "bg-[var(--color-neon-blue)]/20 text-[var(--color-neon-blue)] shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                    : "bg-white/10 text-gray-400 group-hover:text-[var(--color-neon-blue)] group-hover:bg-[var(--color-neon-blue)]/10 group-hover:shadow-[0_0_10px_rgba(0,240,255,0.2)]"
                }`}
              >
                <Icon className="w-6 h-6" />
              </div>

              {/* Text */}
              <div className="relative z-10 flex-1 min-w-0">
                <h3
                  className={`font-bold text-sm md:text-base tracking-wide transition-colors duration-400 truncate ${
                    isActive ? "text-white" : "text-gray-300 group-hover:text-white"
                  }`}
                >
                  {category.name}
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {category.subCategories.length} specializations
                </p>
              </div>

              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="active-category"
                  className="absolute right-3 w-2 h-2 rounded-full bg-[var(--color-neon-blue)] shadow-[0_0_8px_rgba(0,240,255,0.8)]"
                />
              )}
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
