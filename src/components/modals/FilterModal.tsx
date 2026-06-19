'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, SlidersHorizontal } from 'lucide-react';
import { useStore } from '@/store';
import type { CategoryId, Condition } from '@/types';

const CATEGORIES: { id: CategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Categories' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'watches', label: 'Watches' },
  { id: 'vehicles', label: 'Vehicles' },
  { id: 'art', label: 'Art' },
  { id: 'collectibles', label: 'Collectibles' },
  { id: 'realestate', label: 'Real Estate' },
  { id: 'jewelry', label: 'Jewelry' },
  { id: 'fashion', label: 'Fashion' },
];

const CONDITIONS: { id: Condition | 'all'; label: string }[] = [
  { id: 'all', label: 'All Conditions' },
  { id: 'new', label: 'New' },
  { id: 'open_box', label: 'Open Box' },
  { id: 'used', label: 'Used' },
  { id: 'vintage', label: 'Vintage' },
];

const SORT_OPTIONS = [
  { id: 'ending_soon', label: 'Ending Soon' },
  { id: 'newest', label: 'Newest' },
  { id: 'price_low', label: 'Price: Low to High' },
  { id: 'price_high', label: 'Price: High to Low' },
  { id: 'most_bids', label: 'Most Bids' },
];

export default function FilterModal() {
  const { showFilterPanel, closeFilterPanel, filters, setFilters, resetFilters } = useStore();

  return (
    <AnimatePresence>
      {showFilterPanel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-end justify-center"
          onClick={closeFilterPanel}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg glass-surface rounded-t-3xl p-6 space-y-6 max-h-[75vh] overflow-y-auto"
          >
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-gold" />
                <h2 className="text-xl font-bold text-white">Filters</h2>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={resetFilters} className="text-sm text-white/50 hover:text-white transition-colors">
                  Reset
                </button>
                <button onClick={closeFilterPanel} className="p-2 rounded-full hover:bg-white/[0.08]">
                  <X className="w-5 h-5 text-white/60" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-white/60">Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setFilters({ category: cat.id as CategoryId | 'all' })}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                      filters.category === cat.id
                        ? 'bg-gold text-black font-medium'
                        : 'glass-surface text-white/60 hover:bg-white/[0.12]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-white/60">Condition</label>
              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map((cond) => (
                  <button
                    key={cond.id}
                    onClick={() => setFilters({ condition: cond.id as Condition | 'all' })}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                      filters.condition === cond.id
                        ? 'bg-gold text-black font-medium'
                        : 'glass-surface text-white/60 hover:bg-white/[0.12]'
                    }`}
                  >
                    {cond.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-white/60">Price Range</label>
              <div className="flex gap-3">
                <div className="flex-1 glass-surface rounded-xl px-4 flex items-center">
                  <span className="text-white/30 mr-1">$</span>
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice || ''}
                    onChange={(e) => setFilters({ minPrice: e.target.value ? Number(e.target.value) : null })}
                    className="w-full bg-transparent py-3 text-white placeholder:text-white/20 outline-none"
                  />
                </div>
                <div className="flex-1 glass-surface rounded-xl px-4 flex items-center">
                  <span className="text-white/30 mr-1">$</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice || ''}
                    onChange={(e) => setFilters({ maxPrice: e.target.value ? Number(e.target.value) : null })}
                    className="w-full bg-transparent py-3 text-white placeholder:text-white/20 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-white/60">Sort By</label>
              <div className="space-y-1.5">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setFilters({ sortBy: opt.id as typeof filters.sortBy })}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all ${
                      filters.sortBy === opt.id
                        ? 'bg-gold/20 text-gold font-medium'
                        : 'text-white/60 hover:bg-white/[0.04]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={closeFilterPanel}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-gold to-gold-dark text-black font-semibold hover:shadow-gold-glow transition-all"
            >
              Apply Filters
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
