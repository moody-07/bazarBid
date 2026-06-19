'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Heart, Share2, MapPin, Star, Clock, Gavel, Eye, ChevronRight, ChevronLeft, Shield, Truck, RotateCcw, AlertCircle, Award, Sparkles } from 'lucide-react';
import { useStore } from '@/store';
import type { CustomBadge } from '@/types';
import CountdownTimer from '@/components/auction/CountdownTimer';
import PriceComparison from '@/components/auction/PriceComparison';
import BidHistory from '@/components/auction/BidHistory';
import AuctionCard from '@/components/auction/AuctionCard';

const renderLucideIcon = (iconName: string) => {
    const icons: Record<string, React.ComponentType<{ className?: string }>> = {
        Truck,
        Shield,
        RotateCcw,
        Award,
        Sparkles,
        AlertCircle,
        Star
    };
    const IconComponent = icons[iconName] || Sparkles;
    return <IconComponent className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />;
};

export default function AuctionDetail() {
    const params = useParams(); const id = params?.id as string;
    const router = useRouter();
    const { getAuction, auctions, user, toggleWatchlist, openBidModal, customBadges } = useStore();
    const auction = id ? getAuction(id) : undefined;

    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isInteracting = useRef(false);

    const startAutoPlay = useCallback(() => {
        if (autoPlayRef.current) clearInterval(autoPlayRef.current);
        if (!auction || !auction.images || auction.images.length <= 1) return;

        autoPlayRef.current = setInterval(() => {
            if (isInteracting.current) return;
            setActiveImageIndex((prev) => {
                const next = (prev + 1) % auction.images.length;
                if (scrollContainerRef.current) {
                    const width = scrollContainerRef.current.clientWidth;
                    scrollContainerRef.current.scrollTo({
                        left: next * width,
                        behavior: 'smooth'
                    });
                }
                return next;
            });
        }, 4000);
    }, [auction]);

    useEffect(() => {
        startAutoPlay();
        return () => {
            if (autoPlayRef.current) clearInterval(autoPlayRef.current);
        };
    }, [startAutoPlay]);

    const handleScroll = () => {
        if (!scrollContainerRef.current || !auction) return;
        const { scrollLeft, clientWidth } = scrollContainerRef.current;
        const index = Math.round(scrollLeft / clientWidth);
        if (index !== activeImageIndex && index >= 0 && index < auction.images.length) {
            setActiveImageIndex(index);
        }
    };

    const handleStartDrag = () => {
        isInteracting.current = true;
    };

    const handleEndDrag = () => {
        setTimeout(() => {
            isInteracting.current = false;
        }, 5000);
    };

    if (!auction) {
        return (
            <div className="section-padding py-20 text-center">
                <h2 className="text-xl font-bold text-white/50">Auction not found</h2>
                <button
                    onClick={() => router.push('/')}
                    className="mt-4 px-6 py-3 glass-surface rounded-xl text-gold"
                >
                    Go Home
                </button>
            </div>
        );
    }

    const isWatched = user?.watchlist.includes(auction.id) ?? false;
    const similarAuctions = auctions
        .filter(a => a.category === auction.category && a.id !== auction.id)
        .slice(0, 4);

    const conditionLabel = {
        new: 'New',
        open_box: 'Open Box',
        used: 'Used',
        vintage: 'Vintage',
    }[auction.condition];

    const conditionColor = {
        new: 'text-status-green bg-status-green/10',
        open_box: 'text-status-blue bg-status-blue/10',
        used: 'text-status-orange bg-status-orange/10',
        vintage: 'text-gold bg-gold/10',
    }[auction.condition];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="pb-8 space-y-6 overflow-x-hidden"
        >
            {/* Hero Image / Carousel */}
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="relative w-full aspect-square bg-app-elevated overflow-hidden hero-section"
            >
                {/* Ambient background glow behind the image */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none scale-95 blur-2xl opacity-40 transition-all duration-700 ease-in-out">
                    <img
                        src={auction.images[activeImageIndex] || auction.images[0]}
                        alt=""
                        className="w-full h-full object-cover scale-150 transform-gpu"
                    />
                </div>

                {/* Snap Scroll Container */}
                <div
                    ref={scrollContainerRef}
                    onScroll={handleScroll}
                    onTouchStart={handleStartDrag}
                    onTouchEnd={handleEndDrag}
                    onMouseDown={handleStartDrag}
                    onMouseUp={handleEndDrag}
                    onMouseLeave={handleEndDrag}
                    className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scrollbar-none z-0 relative"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {auction.images && auction.images.length > 0 ? (
                        auction.images.map((imgUrl, idx) => (
                            <div key={idx} className="w-full h-full flex-shrink-0 snap-start relative">
                                <img
                                    src={imgUrl}
                                    alt={`${auction.title} - Image ${idx + 1}`}
                                    className="w-full h-full object-cover transition-transform duration-500"
                                    style={{ transform: activeImageIndex === idx ? 'scale(1)' : 'scale(0.96)' }}
                                />
                            </div>
                        ))
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/30">
                            No Image
                        </div>
                    )}
                </div>

                {/* Ambient shadow gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                {/* Navigation Dot Indicators - iOS 26 liquid style */}
                {auction.images && auction.images.length > 1 && (
                    <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 z-10">
                        {auction.images.map((_, idx) => {
                            const isActive = idx === activeImageIndex;
                            return (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        if (scrollContainerRef.current) {
                                            const width = scrollContainerRef.current.clientWidth;
                                            scrollContainerRef.current.scrollTo({
                                                left: idx * width,
                                                behavior: 'smooth',
                                            });
                                        }
                                        setActiveImageIndex(idx);
                                    }}
                                    className="h-1.5 focus:outline-none transition-all duration-300 rounded-full"
                                    style={{
                                        width: isActive ? '16px' : '6px',
                                        backgroundColor: isActive ? '#ff9f0a' : 'rgba(255, 255, 255, 0.4)',
                                    }}
                                    title={`Go to image ${idx + 1}`}
                                />
                            );
                        })}
                    </div>
                )}

                <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                    <div className="flex gap-2 items-center">
                        <button
                            onClick={() => router.back()}
                            className="p-3 rounded-full glass-surface hover:bg-white/[0.12] transition-colors flex items-center justify-center"
                        >
                            <ChevronLeft className="w-5 h-5 text-white" />
                        </button>
                        {auction.featured && (
                            <div className="glass-surface h-6 px-2.5 rounded-full flex items-center justify-center">
                                <span className="text-[10px] font-bold text-gold tracking-wider leading-none">FEATURED</span>
                            </div>
                        )}
                        <div className={`h-6 px-3 rounded-full flex items-center justify-center ${conditionColor}`}>
                            <span className="text-[10px] font-bold tracking-wider leading-none">{conditionLabel}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => toggleWatchlist(auction.id)}
                            className="p-3 rounded-full glass-surface hover:bg-white/[0.12] transition-colors"
                        >
                            <motion.div animate={isWatched ? { scale: [1, 1.3, 1] } : {}} transition={{ duration: 0.3 }}>
                                <Heart className={`w-5 h-5 ${isWatched ? 'fill-gold text-gold' : 'text-white'}`} />
                            </motion.div>
                        </button>
                        <button className="p-3 rounded-full glass-surface hover:bg-white/[0.12] transition-colors">
                            <Share2 className="w-5 h-5 text-white" />
                        </button>
                    </div>
                </div>

                <div className="absolute bottom-4 left-4 right-4 z-10">
                    <div className="flex items-center gap-2 text-white/70">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{auction.location}</span>
                    </div>
                </div>
            </motion.div>

            <div className="section-padding space-y-6">
                {/* Title & Category */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-3"
                >
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">{auction.title}</h1>
                        <p className="text-sm text-white/50 capitalize mt-1">{auction.category.replace('_', ' ')}</p>
                    </div>

                    {auction.conditionDetails && (
                        <div className="p-4 rounded-2xl bg-[#ff9f0a]/10 border border-[#ff9f0a]/20 flex gap-3">
                            <AlertCircle className="w-5 h-5 text-[#ff9f0a] flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-semibold text-[#ff9f0a]">Condition & Missing Items Notes</p>
                                <p className="text-xs text-white/75 mt-1 leading-relaxed">{auction.conditionDetails}</p>
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Price Comparison */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 }}
                >
                    <PriceComparison
                        amazonPrice={auction.amazonPrice}
                        amazonUrl={auction.amazonUrl}
                        websitePrice={auction.websitePrice}
                        websiteUrl={auction.websiteUrl}
                        currentBid={auction.currentBid}
                    />
                </motion.div>

                {/* Live Bidding Panel */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="glass-surface rounded-2xl p-5 space-y-4"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-white/50">Current Bid</p>
                            <p className="text-3xl font-bold text-gold">${auction.currentBid.toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-white/50">Time Left</p>
                            <CountdownTimer endTime={auction.endTime} size="sm" showLabels={false} />
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-white/50">
                        <div className="flex items-center gap-1">
                            <Gavel className="w-4 h-4" />
                            <span>{auction.bids.length} bids</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            <span>{auction.bidderCount} bidders</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{auction.viewCount} views</span>
                        </div>
                    </div>

                    <button
                        onClick={() => openBidModal(auction.id)}
                        className="w-full py-4 rounded-2xl bg-gradient-to-r from-gold to-gold-dark text-black font-bold text-lg hover:shadow-gold-glow active:scale-[0.98] transition-all"
                    >
                        Place Bid
                    </button>
                    <p className="text-center text-xs text-white/30">
                        Min bid: ${(auction.currentBid + auction.bidIncrement).toLocaleString()}
                    </p>
                </motion.div>

                {/* Seller Info */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.25 }}
                    className="glass-surface rounded-2xl p-4 flex items-center gap-4"
                >
                    <img
                        src={auction.seller.avatar}
                        alt={auction.seller.name}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-gold/30"
                    />
                    <div className="flex-1">
                        <h3 className="text-sm font-semibold text-white">{auction.seller.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                            <div className="flex items-center gap-0.5">
                                <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                                <span className="text-sm text-gold">{auction.seller.rating}</span>
                            </div>
                            <span className="text-xs text-white/30">|</span>
                            <span className="text-xs text-white/40">{auction.seller.auctionsCount} auctions</span>
                        </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/30" />
                </motion.div>

                {/* Description */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-3"
                >
                    <h2 className="text-lg font-bold text-white">Description</h2>
                    <p className="text-sm text-white/60 leading-relaxed">{auction.description}</p>
                </motion.div>

                {/* Shipping, Returns & Guarantees Badges */}
                {(() => {
                    const selectedBadges = (auction.customBadgeIds || [])
                        .map(badgeId => customBadges.find(cb => cb.id === badgeId))
                        .filter(Boolean) as CustomBadge[];

                    if (selectedBadges.length > 0) {
                        return (
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.35 }}
                                className="glass-surface rounded-2xl divide-y divide-white/[0.06]"
                            >
                                {selectedBadges.map((badge, idx) => (
                                    <div key={idx} className="flex items-start gap-3.5 p-4">
                                        {renderLucideIcon(badge.icon)}
                                        <div className="space-y-0.5">
                                            <p className="text-sm font-bold text-white">{badge.name}</p>
                                            <p className="text-xs text-white/50 leading-relaxed">{badge.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        );
                    }

                    // Fallback for compatibility
                    const resolvedBadges: { name: string; icon: string; description: string }[] = [];
                    if (auction.hasFreeShipping) {
                        resolvedBadges.push({
                            name: 'Free Shipping',
                            icon: 'Truck',
                            description: 'Estimated 5-7 business days'
                        });
                    }
                    if (auction.hasAuthenticityGuarantee) {
                        resolvedBadges.push({
                            name: 'Authenticity Guaranteed',
                            icon: 'Shield',
                            description: 'Verified by our expert team'
                        });
                    }
                    if (auction.hasEasyReturns) {
                        resolvedBadges.push({
                            name: '7-Day Returns',
                            icon: 'RotateCcw',
                            description: 'Full refund if not as described'
                        });
                    }

                    if (resolvedBadges.length === 0) return null;

                    return (
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.35 }}
                            className="glass-surface rounded-2xl divide-y divide-white/[0.06]"
                        >
                            {resolvedBadges.map((badge, idx) => (
                                <div key={idx} className="flex items-start gap-3.5 p-4">
                                    {renderLucideIcon(badge.icon)}
                                    <div className="space-y-0.5">
                                        <p className="text-sm font-bold text-white">{badge.name}</p>
                                        <p className="text-xs text-white/50 leading-relaxed">{badge.description}</p>
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    );
                })()}

                {/* Bid History */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-3"
                >
                    <h2 className="text-lg font-bold text-white">Bid History</h2>
                    <div className="glass-surface rounded-2xl p-4">
                        <BidHistory bids={auction.bids} />
                    </div>
                </motion.div>

                {/* Similar Auctions */}
                {similarAuctions.length > 0 && (
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.45 }}
                        className="space-y-3"
                    >
                        <h2 className="text-lg font-bold text-white">You May Also Like</h2>
                        <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-1 -mx-4 px-4">
                            {similarAuctions.map((a, i) => (
                                <AuctionCard key={a.id} auction={a} variant="compact" index={i} />
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}
