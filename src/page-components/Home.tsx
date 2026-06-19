'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, Search, X, SlidersHorizontal } from 'lucide-react';
import { useStore } from '@/store';
import AuctionCard from '@/components/auction/AuctionCard';
import CountdownTimer from '@/components/auction/CountdownTimer';
import CategoryPill from '@/components/auction/CategoryPill';
import type { CategoryId } from '@/types';

const CATEGORIES: CategoryId[] = ['electronics', 'watches', 'vehicles', 'art', 'collectibles', 'realestate', 'jewelry', 'fashion'];

const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

// ─── Skeleton components ──────────────────────────────────────────────────────

function SkeletonFeatured() {
    return (
        <div className="section-padding hero-section">
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <div className="h-3 w-32 rounded-full skeleton-shimmer" />
                </div>

                {/* Large hero card skeleton */}
                <div className="w-full aspect-[4/3] md:aspect-[16/9] rounded-3xl overflow-hidden skeleton-shimmer relative">
                    <div className="absolute bottom-0 left-0 right-0 p-5 space-y-2.5">
                        <div className="h-5 w-3/4 rounded-lg skeleton-shimmer-overlay" />
                        <div className="flex items-center justify-between">
                            <div className="space-y-1.5">
                                <div className="h-2.5 w-14 rounded-full skeleton-shimmer-overlay" />
                                <div className="h-5 w-20 rounded-lg skeleton-shimmer-overlay" />
                            </div>
                            <div className="h-8 w-24 rounded-xl skeleton-shimmer-overlay" />
                        </div>
                    </div>
                </div>

                {/* Pagination dots skeleton */}
                <div className="flex justify-center items-center gap-1.5 mt-1">
                    {[32, 8, 8, 8].map((w, i) => (
                        <div key={i} className="h-1 rounded-full skeleton-shimmer-overlay" style={{ width: w, background: 'rgba(255,255,255,0.12)' }} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function SkeletonCard() {
    return (
        <div className="group">
            {/* Image area */}
            <div className="relative aspect-square rounded-2xl overflow-hidden skeleton-shimmer">
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full skeleton-shimmer-overlay" />
                <div className="absolute bottom-3 right-3 h-5 w-14 rounded-full skeleton-shimmer-overlay" />
            </div>
            {/* Text area */}
            <div className="mt-2.5 px-0.5 space-y-2">
                <div className="h-3.5 w-full rounded-md skeleton-shimmer" />
                <div className="h-3 w-2/3 rounded-md skeleton-shimmer" />
                <div className="flex items-center justify-between mt-1">
                    <div className="h-4 w-16 rounded-md skeleton-shimmer" />
                    <div className="h-3 w-10 rounded-md skeleton-shimmer" />
                </div>
                <div className="h-3 w-24 rounded-md skeleton-shimmer" />
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function Home() {
    const router = useRouter();
    const {
        getFeaturedAuctions,
        getFilteredAuctions,
        filters,
        setFilters,
        resetFilters,
        searchQuery,
        setSearchQuery,
        openFilterPanel,
        auctionsLoading,
    } = useStore();

    const featured = getFeaturedAuctions();
    const filteredAuctions = getFilteredAuctions();

    const [activeIndex, setActiveIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const isInteracting = useRef(false);
    const autoPlayTimer = useRef<ReturnType<typeof setInterval> | null>(null);

    const startAutoPlay = useCallback(() => {
        if (autoPlayTimer.current) clearInterval(autoPlayTimer.current);
        if (featured.length <= 1) return;

        autoPlayTimer.current = setInterval(() => {
            if (isInteracting.current) return;
            setActiveIndex((prev) => {
                const next = (prev + 1) % featured.length;
                if (containerRef.current) {
                    const container = containerRef.current;
                    const slide = container.firstElementChild as HTMLElement;
                    if (slide) {
                        const slideWidth = slide.clientWidth + 16;
                        container.scrollTo({ left: next * slideWidth, behavior: 'smooth' });
                    }
                }
                return next;
            });
        }, 4500);
    }, [featured.length]);

    const stopAutoPlay = useCallback(() => {
        if (autoPlayTimer.current) {
            clearInterval(autoPlayTimer.current);
            autoPlayTimer.current = null;
        }
    }, []);

    useEffect(() => {
        startAutoPlay();
        return () => stopAutoPlay();
    }, [startAutoPlay, stopAutoPlay]);

    const handleScroll = () => {
        if (containerRef.current) {
            const container = containerRef.current;
            const slide = container.firstElementChild as HTMLElement;
            if (slide) {
                const slideWidth = slide.clientWidth + 16;
                const index = Math.round(container.scrollLeft / slideWidth);
                if (index !== activeIndex && index >= 0 && index < featured.length) {
                    setActiveIndex(index);
                }
            }
        }
    };

    const handleTouchStart = () => { isInteracting.current = true; stopAutoPlay(); };
    const handleTouchEnd = () => {
        isInteracting.current = false;
        setTimeout(() => { if (!isInteracting.current) startAutoPlay(); }, 2000);
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="pt-4 pb-8 space-y-6"
        >
            {/* ── Featured Showcase ── */}
            {auctionsLoading ? (
                <motion.div variants={itemVariants}>
                    <SkeletonFeatured />
                </motion.div>
            ) : featured.length > 0 && (
                <motion.section variants={itemVariants} className="section-padding hero-section">
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white/40 uppercase tracking-widest">Featured Showcase</span>
                        </div>

                        <div
                            ref={containerRef}
                            onScroll={handleScroll}
                            onTouchStart={handleTouchStart}
                            onTouchEnd={handleTouchEnd}
                            onMouseEnter={handleTouchStart}
                            onMouseLeave={handleTouchEnd}
                            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth hide-scrollbar px-4 -mx-4 pb-2"
                        >
                            {featured.map((auction, idx) => {
                                const isActive = idx === activeIndex;
                                return (
                                    <motion.div
                                        key={auction.id}
                                        onClick={() => router.push(`/auction/${auction.id}`)}
                                        className="w-[85vw] sm:w-[380px] md:w-[460px] flex-shrink-0 snap-center relative aspect-[4/3] md:aspect-[16/9] rounded-3xl overflow-hidden cursor-pointer group shadow-xl border border-white/[0.04]"
                                        animate={{ scale: isActive ? 1.0 : 0.95, opacity: isActive ? 1 : 0.6 }}
                                        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                                    >
                                        <img
                                            src={auction.images[0]}
                                            alt={auction.title}
                                            className="w-full h-full object-cover brightness-[0.7] group-hover:scale-105 transition-transform duration-700"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                                        <div className="absolute top-4 left-4 flex items-center gap-2">
                                            <div className="glass-surface h-6 px-2.5 rounded-full flex items-center justify-center gap-1.5">
                                                <Sparkles className="w-3.5 h-3.5 text-gold animate-pulse" />
                                                <span className="text-[10px] font-bold text-gold tracking-wider leading-none">FEATURED</span>
                                            </div>
                                        </div>

                                        <div className="absolute bottom-0 left-0 right-0 p-5 space-y-3">
                                            <h2 className="text-lg md:text-xl font-bold text-white line-clamp-2 text-shadow-safe">
                                                {auction.title}
                                            </h2>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-[10px] text-white/60 text-shadow-safe">Current Bid</p>
                                                    <p className="text-xl font-bold text-gold text-shadow-safe">${auction.currentBid.toLocaleString()}</p>
                                                </div>
                                                <CountdownTimer endTime={auction.endTime} size="sm" showLabels={false} />
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>

                        {featured.length > 1 && (
                            <div className="flex justify-center items-center gap-1.5 mt-2">
                                {featured.map((_, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => {
                                            setActiveIndex(idx);
                                            if (containerRef.current) {
                                                const slide = containerRef.current.firstElementChild as HTMLElement;
                                                if (slide) containerRef.current.scrollTo({ left: idx * (slide.clientWidth + 16), behavior: 'smooth' });
                                            }
                                        }}
                                        className="cursor-pointer py-2 px-1 relative"
                                    >
                                        <motion.div
                                            className="h-1 rounded-full bg-white/20 relative overflow-hidden"
                                            animate={{ width: idx === activeIndex ? 32 : 8 }}
                                            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                        >
                                            {idx === activeIndex && (
                                                <motion.div
                                                    className="absolute inset-0 bg-gold rounded-full origin-left"
                                                    initial={{ scaleX: 0 }}
                                                    animate={{ scaleX: 1 }}
                                                    transition={{ duration: 4.5, ease: 'linear' }}
                                                />
                                            )}
                                        </motion.div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.section>
            )}

            {/* ── Search Bar ── */}
            <motion.div variants={itemVariants} className="section-padding">
                <div className="glass-surface rounded-xl flex items-center px-4 focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                    <Search className="w-5 h-5 text-white/30 mr-3" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search auctions..."
                        className="flex-1 bg-transparent py-3.5 text-white placeholder:text-white/30 outline-none"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')}>
                            <X className="w-4 h-4 text-white/30 hover:text-white" />
                        </button>
                    )}
                </div>
            </motion.div>

            {/* ── Category Filter Bar ── */}
            <motion.div variants={itemVariants} className="section-padding flex items-center gap-2">
                <div className="flex-1 flex gap-2 overflow-x-auto hide-scrollbar">
                    <CategoryPill category="all" active={filters.category === 'all'} onClick={() => setFilters({ category: 'all' })} />
                    {CATEGORIES.map((cat, i) => (
                        <CategoryPill key={cat} category={cat} active={filters.category === cat} onClick={() => setFilters({ category: cat })} index={i} />
                    ))}
                </div>
                <button
                    onClick={openFilterPanel}
                    className="flex-shrink-0 p-3 glass-surface rounded-xl hover:bg-white/[0.12] transition-colors"
                >
                    <SlidersHorizontal className="w-5 h-5 text-white/60" />
                </button>
            </motion.div>

            {/* ── Sort / Results Count Bar ── */}
            <motion.div variants={itemVariants} className="section-padding">
                <div className="flex items-center justify-between">
                    {auctionsLoading ? (
                        <div className="h-3.5 w-28 rounded-full skeleton-shimmer" />
                    ) : (
                        <p className="text-sm text-white/50">
                            {filteredAuctions.length} auction{filteredAuctions.length !== 1 ? 's' : ''} found
                        </p>
                    )}
                    <div className="flex items-center gap-2">
                        {!auctionsLoading && (filters.category !== 'all' || filters.condition !== 'all' || filters.minPrice || filters.maxPrice) && (
                            <button onClick={resetFilters} className="text-xs text-status-red hover:text-status-red/80 transition-colors">
                                Clear Filters
                            </button>
                        )}
                        <span className="text-xs text-white/40 capitalize">Sort: {filters.sortBy.replace('_', ' ')}</span>
                    </div>
                </div>
            </motion.div>

            {/* ── Auction Grid: Skeletons → Real Cards ── */}
            {auctionsLoading ? (
                <div className="section-padding grid grid-cols-2 gap-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <motion.div key={i} variants={itemVariants}>
                            <SkeletonCard />
                        </motion.div>
                    ))}
                </div>
            ) : filteredAuctions.length > 0 ? (
                <div className="section-padding grid grid-cols-2 gap-3">
                    {filteredAuctions.map((auction, i) => (
                        <motion.div key={auction.id} variants={itemVariants}>
                            <AuctionCard auction={auction} index={i} />
                        </motion.div>
                    ))}
                </div>
            ) : (
                <motion.div variants={itemVariants} className="section-padding flex flex-col items-center justify-center py-16">
                    <Search className="w-16 h-16 text-white/10 mb-4" />
                    <h3 className="text-lg font-semibold text-white/50 mb-2">No auctions found</h3>
                    <p className="text-sm text-white/30 mb-6">Try adjusting your filters or search</p>
                    <button
                        onClick={resetFilters}
                        className="px-6 py-3 glass-surface rounded-xl text-gold hover:bg-gold/10 transition-colors"
                    >
                        Clear Filters
                    </button>
                </motion.div>
            )}
        </motion.div>
    );
}
