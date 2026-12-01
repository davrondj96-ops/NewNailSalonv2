import React from 'react';
import { useI18n, translateCategoryOrTag } from '../../lib/i18n';

interface CategoryChipsProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  allLabel: string;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  allLabel,
}) => {
  const { language } = useI18n();

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 px-1">
      <button
        onClick={() => onSelectCategory('all')}
        className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
          selectedCategory === 'all'
            ? 'neon text-white font-semibold shadow-md'
            : 'glass text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--glass-edge-top)]'
        }`}
      >
        {allLabel}
      </button>

      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelectCategory(cat)}
          className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === cat
              ? 'neon text-white font-semibold shadow-md'
              : 'glass text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--glass-edge-top)]'
          }`}
        >
          {translateCategoryOrTag(cat, language)}
        </button>
      ))}
    </div>
  );
};
