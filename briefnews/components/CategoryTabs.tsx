import React from 'react';
import { Category } from '../types';
import { CATEGORIES } from '../constants';
import clsx from 'clsx';

interface CategoryTabsProps {
  activeCategory: Category;
  onSelect: (cat: Category) => void;
  onPreload?: (cat: Category) => void; // New prop for prefetching
  disabled?: boolean;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ activeCategory, onSelect, onPreload, disabled }) => {
  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex overflow-x-auto no-scrollbar items-center space-x-8">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            
            return (
              <button
                key={cat}
                onClick={() => onSelect(cat)}
                onMouseEnter={() => onPreload?.(cat)} // Trigger prefetch on hover
                disabled={disabled}
                className={clsx(
                  "group relative py-5 text-xs font-bold uppercase tracking-widest transition-colors whitespace-nowrap",
                  isActive 
                    ? "text-news-accent" 
                    : "text-news-brown/70 hover:text-news-ink",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                {cat}
                {/* Active indicator line */}
                <span className={clsx(
                  "absolute bottom-0 left-0 w-full h-0.5 bg-news-accent transition-transform duration-300 origin-left",
                  isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50"
                )} />
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};