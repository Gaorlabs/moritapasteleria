import React from 'react';
import { motion } from 'motion/react';

interface CategoryTabsProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <nav
      aria-label="Categorías del menú"
      className="sticky top-[calc(60px+env(safe-area-inset-top,0px))] z-20 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-md transition-colors duration-200"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-2">
          {categories.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                aria-pressed={isActive}
                className={`relative min-h-[40px] rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'bg-[var(--chip)] text-[var(--ink)] hover:opacity-85'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeCategoryIndicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[var(--brand)]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
