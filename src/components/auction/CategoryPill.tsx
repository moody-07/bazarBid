'use client';
import { motion } from 'framer-motion';
import { Smartphone, Watch, Car, Palette, Gem, Home, Diamond, Shirt } from 'lucide-react';
import type { CategoryId } from '@/types';

const ICONS: Record<CategoryId, React.ElementType> = {
  electronics: Smartphone,
  watches: Watch,
  vehicles: Car,
  art: Palette,
  collectibles: Gem,
  realestate: Home,
  jewelry: Diamond,
  fashion: Shirt,
};

const LABELS: Record<CategoryId, string> = {
  electronics: 'Electronics',
  watches: 'Watches',
  vehicles: 'Vehicles',
  art: 'Art',
  collectibles: 'Collectibles',
  realestate: 'Real Estate',
  jewelry: 'Jewelry',
  fashion: 'Fashion',
};

interface CategoryPillProps {
  category: CategoryId | 'all';
  active?: boolean;
  onClick: () => void;
  index?: number;
}

export default function CategoryPill({ category, active = false, onClick, index = 0 }: CategoryPillProps) {
  if (category === 'all') {
    return (
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.03 }}
        onClick={onClick}
        className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
          active
            ? 'bg-gold text-black'
            : 'glass-surface text-white/70 hover:bg-white/[0.12]'
        }`}
      >
        All
      </motion.button>
    );
  }

  const Icon = ICONS[category];

  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      onClick={onClick}
      className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
        active
          ? 'bg-gold text-black'
          : 'glass-surface text-white/70 hover:bg-white/[0.12]'
      }`}
    >
      <Icon className="w-4 h-4" />
      {LABELS[category]}
    </motion.button>
  );
}
