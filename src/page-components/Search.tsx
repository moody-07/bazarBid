'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { useStore } from '@/store';

const TRENDING_SEARCHES = [
    'Rolex Submariner',
    'iPhone 15 Pro',
    'Vintage Watches',
    'Luxury Cars',
    'Diamond Ring',
    'Jordan 1',
];

const RECENT_SEARCHES = [
    'Omega Speedmaster',
    'MacBook Pro',
    'Fender Guitar',
];

export default function SearchPage() {
    const router = useRouter();
    const { auctions, setSearchQuery, closeSearchPanel } = useStore();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<typeof auctions>([]);

    const handleSearch = (q: string) => {
        setQuery(q);
        if (q.trim().length > 0) {
            const filtered = auctions.filter(a =>
                a.title.toLowerCase().includes(q.toLowerCase()) ||
                a.category.toLowerCase().includes(q.toLowerCase())
            );
            setResults(filtered);
        } else {
            setResults([]);
        }
    };

    const handleSelect = (auctionId: string) => {
        setSearchQuery(query);
        closeSearchPanel();
        router.push(`/auction/${auctionId}`);
    };

    return (
        <div className="fixed inset-0 z-[60] flex flex-col justify-start">
            {/* Backdrop overlay */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeSearchPanel}
                className="absolute inset-0 bg-black/35"
            />

            {/* Floating Spotlight Glass Panel */}
            <motion.div
                initial={{ y: '-100vh', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '-100vh', opacity: 0 }}
                transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                className="relative mx-3 mt-3 max-h-[80vh] z-10 navbar-glass rounded-3xl overflow-hidden flex flex-col shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Search Header */}
                <div className="pt-4 px-4 pb-2.5 flex items-center gap-3 flex-shrink-0">
                    <div className="flex-1 glass-surface rounded-xl flex items-center px-4 focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                        <Search className="w-5 h-5 text-white mr-3" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => handleSearch(e.target.value)}
                            placeholder="Search auctions, brands..."
                            className="flex-1 bg-transparent py-3 text-white placeholder:text-white/60 outline-none text-sm"
                            autoFocus
                        />
                        {query && (
                            <button onClick={() => handleSearch('')} className="focus:outline-none">
                                <X className="w-4 h-4 text-white/60 hover:text-white" />
                            </button>
                        )}
                    </div>
                    <button
                        onClick={closeSearchPanel}
                        className="text-sm text-white/70 hover:text-white transition-colors px-1 py-2 focus:outline-none"
                    >
                        Cancel
                    </button>
                </div>

                {/* Search Results / Suggestions Scrollable Area */}
                <div className="flex-1 overflow-y-auto px-4 pb-3 min-h-0 hide-scrollbar">
                    <AnimatePresence mode="wait">
                        {query.trim().length > 0 ? (
                            <motion.div
                                key="results"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-2 pb-3"
                            >
                                <p className="text-xs text-white/40 mb-2">{results.length} results</p>
                                {results.length > 0 ? (
                                    <div className="space-y-2">
                                        {results.map((auction) => (
                                            <button
                                                key={auction.id}
                                                onClick={() => handleSelect(auction.id)}
                                                className="w-full glass-surface rounded-xl p-3 flex items-center gap-3 hover:bg-white/[0.12] transition-colors text-left focus:outline-none"
                                            >
                                                <img
                                                    src={auction.images[0]}
                                                    alt={auction.title}
                                                    className="w-12 h-12 rounded-lg object-cover"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-white line-clamp-1">{auction.title}</p>
                                                    <p className="text-sm text-gold font-semibold">${auction.currentBid.toLocaleString()}</p>
                                                    <p className="text-xs text-white/30 capitalize">{auction.category}</p>
                                                </div>
                                                <ArrowRight className="w-4 h-4 text-white/20" />
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <Search className="w-10 h-10 text-white/10 mx-auto mb-2" />
                                        <p className="text-sm text-white/40">No results for &ldquo;{query}&rdquo;</p>
                                    </div>
                                )}
                            </motion.div>
                        ) : (
                            <motion.div
                                key="suggestions"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="pb-3 space-y-5"
                            >
                                {/* Recent Searches */}
                                <div className="space-y-2">
                                    <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">Recent</h3>
                                    <div className="space-y-1">
                                        {RECENT_SEARCHES.map((term) => (
                                            <button
                                                key={term}
                                                onClick={() => handleSearch(term)}
                                                className="w-full flex items-center gap-3 py-2 text-left hover:bg-white/[0.04] rounded-xl px-2 transition-colors focus:outline-none"
                                            >
                                                <Clock className="w-4 h-4 text-white/20" />
                                                <span className="text-sm text-white/60">{term}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Trending */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4 text-gold" />
                                        <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">Trending</h3>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {TRENDING_SEARCHES.map((term) => (
                                            <button
                                                key={term}
                                                onClick={() => handleSearch(term)}
                                                className="glass-surface px-4 py-2 rounded-full text-xs text-white/60 hover:bg-white/[0.12] transition-colors focus:outline-none"
                                            >
                                                {term}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Drag handle decoration */}
                <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-2 flex-shrink-0" />
            </motion.div>
        </div>
    );
}
