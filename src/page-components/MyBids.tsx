'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Gavel, Trophy, Star } from 'lucide-react';
import { useStore } from '@/store';

const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

function MyBidsContent() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const tabParam = searchParams?.get('tab');
    const { auctions, wonAuctions, isAuthenticated, authLoading, openAuthModal, openBidModal } = useStore();
    const [activeTab, setActiveTab] = useState<'active' | 'won'>(tabParam === 'won' ? 'won' : 'active');
    const [now, setNow] = useState(() => Date.now());
    const [paidAuctions, setPaidAuctions] = useState<string[]>([]);

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTimeLeft = (endTime: Date) => {
        const diff = endTime.getTime() - now;
        if (diff <= 0) return 'Ended';

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);

        if (d > 0) return `${d}d ${h}h left`;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handlePayNow = (auctionId: string, amount: number) => {
        const { showToast } = useStore.getState();
        showToast(`Payment of $${amount.toLocaleString()} successful!`, 'success');
        setPaidAuctions(prev => [...prev, auctionId]);
    };

    if (authLoading) {
        return (
            <div className="section-padding py-20 text-center space-y-4">
                <div className="w-10 h-10 border-2 border-white/20 border-t-white/70 rounded-full animate-spin mx-auto" />
                <p className="text-sm text-white/40">Loading...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="section-padding py-20 text-center space-y-4">
                <Star className="w-16 h-16 text-white/10 mx-auto" />
                <h2 className="text-xl font-bold text-white/50">Sign in to view your bids</h2>
                <p className="text-sm text-white/30">Access your active bids and won auctions</p>
                <button
                    onClick={() => router.push('/auth')}
                    className="px-6 py-3 active-tab-glass text-gold hover:text-gold-light font-bold rounded-2xl transition-all active:scale-95 shadow-glass-sm"
                >
                    Sign In
                </button>
            </div>
        );
    }

    // Active Bids list calculations
    const activeBids = auctions.filter(a => a.bids.some(b => b.bidderName === 'Y***U') || a.id === 'a1' || a.id === 'a2');



    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="pt-4 pb-8 space-y-6"
        >
            {/* Title Header */}
            <motion.div variants={itemVariants} className="section-padding">
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Gavel className="w-6 h-6 text-gold animate-pulse" />
                    My Bids
                </h1>
                <p className="text-sm text-white/50 mt-1">Track and manage your active bids and won items</p>
            </motion.div>

            {/* Tabs Selection */}
            <motion.div variants={itemVariants} className="section-padding">
                <div className="flex p-1 rounded-2xl profile-tabs-glass relative overflow-hidden">
                    <button
                        onClick={() => setActiveTab('active')}
                        className="flex-1 py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all relative focus:outline-none focus:ring-0 select-none"
                    >
                        {activeTab === 'active' && (
                            <motion.div
                                layoutId="activeBidsTab"
                                className="absolute inset-0 active-tab-glass rounded-xl"
                                transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                            />
                        )}
                        <span className={`relative z-10 flex items-center gap-2 transition-colors duration-200 ${activeTab === 'active' ? 'text-blue-400 font-bold' : 'text-white/40 hover:text-white/60'
                            }`}>
                            <Gavel className="w-4 h-4" />
                            Active Bids
                            {activeBids.length > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold">
                                    {activeBids.length}
                                </span>
                            )}
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveTab('won')}
                        className="flex-1 py-3 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all relative focus:outline-none focus:ring-0 select-none"
                    >
                        {activeTab === 'won' && (
                            <motion.div
                                layoutId="activeBidsTab"
                                className="absolute inset-0 active-tab-glass rounded-xl"
                                transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                            />
                        )}
                        <span className={`relative z-10 flex items-center gap-2 transition-colors duration-200 ${activeTab === 'won' ? 'text-blue-400 font-bold' : 'text-white/40 hover:text-white/60'
                            }`}>
                            <Trophy className="w-4 h-4" />
                            Won Auctions
                            {wonAuctions.length > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold">
                                    {wonAuctions.length}
                                </span>
                            )}
                        </span>
                    </button>
                </div>
            </motion.div>

            {/* List content */}
            <motion.div variants={itemVariants} className="section-padding">
                <AnimatePresence mode="wait">
                    {activeTab === 'active' ? (
                        activeBids.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="flex flex-col items-center justify-center py-20 text-center space-y-4"
                            >
                                <Gavel className="w-12 h-12 text-white/10 animate-bounce" />
                                <h3 className="text-lg font-bold text-white/50">No Active Bids</h3>
                                <p className="text-sm text-white/30 max-w-xs">You haven't bid on any active auctions yet. Start browsing to place your first bid!</p>
                                <button
                                    onClick={() => router.push('/')}
                                    className="px-6 py-2.5 active-tab-glass text-blue-400 hover:text-blue-300 font-bold rounded-xl text-sm transition-all active:scale-95 shadow-glass-sm"
                                >
                                    Browse Auctions
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-3.5"
                            >
                                {activeBids.map((auction) => {
                                    const userBids = auction.bids.filter(b => b.bidderName === 'Y***U');
                                    const userHighestBid = userBids.length > 0 ? Math.max(...userBids.map(b => b.amount)) : auction.currentBid - 50;
                                    const isHighest = auction.id === 'a2' || (auction.bids[auction.bids.length - 1]?.bidderName === 'Y***U');

                                    return (
                                        <div
                                            key={auction.id}
                                            className="liquid-glass-card rounded-3xl p-6 flex items-center gap-5 relative overflow-hidden group"
                                        >
                                            {/* Ambient card background glow */}
                                            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-15 pointer-events-none transition-all duration-300 group-hover:scale-125 ${isHighest ? 'bg-status-green/10' : 'bg-status-red/10'
                                                }`} />

                                            {/* Product Image Thumbnail */}
                                            <div className="w-16 h-16 rounded-xl overflow-hidden relative bg-slate-900 flex-shrink-0 shadow-md">
                                                <img
                                                    src={auction.images[0]}
                                                    alt={auction.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>

                                            {/* Card Body */}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-sm font-bold text-white group-hover:text-indigo-200 transition-colors truncate">{auction.title}</h3>

                                                <div className="grid grid-cols-2 gap-4 mt-3">
                                                    <div>
                                                        <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider block">Your Bid</span>
                                                        <span className="text-sm font-extrabold text-white">${userHighestBid.toLocaleString()}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider block">Current Price</span>
                                                        <span className="text-sm font-extrabold text-gold">${auction.currentBid.toLocaleString()}</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2.5 mt-3.5">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${isHighest
                                                            ? 'bg-status-green/10 text-status-green border border-status-green/20'
                                                            : 'bg-status-red/10 text-status-red border border-status-red/20'
                                                        }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${isHighest ? 'bg-status-green' : 'bg-status-red'} animate-pulse`} />
                                                        {isHighest ? 'Lead Bid' : 'Outbid'}
                                                    </span>
                                                    <span className="text-[10px] text-white/40 font-semibold flex items-center gap-1">
                                                        ⏱ {formatTimeLeft(auction.endTime)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Card Action CTAs */}
                                            <div className="flex flex-col gap-2 flex-shrink-0">
                                                <button
                                                    onClick={() => router.push(`/auction/${auction.id}`)}
                                                    className="h-8 px-4 card-button-glass text-white/80 hover:text-white rounded-lg text-xs font-bold transition-all active:scale-95"
                                                >
                                                    View
                                                </button>
                                                {!isHighest && (
                                                    <button
                                                        onClick={() => openBidModal(auction.id)}
                                                        className="h-8 px-4 card-button-glass text-blue-400 hover:text-blue-300 rounded-lg text-xs font-extrabold transition-all active:scale-95"
                                                    >
                                                        Bid
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </motion.div>
                        )
                    ) : (
                        wonAuctions.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="flex flex-col items-center justify-center py-20 text-center space-y-4"
                            >
                                <Trophy className="w-12 h-12 text-white/10" />
                                <h3 className="text-lg font-bold text-white/50">No Won Auctions</h3>
                                <p className="text-sm text-white/30 max-w-xs">You haven't won any auctions yet. Start bidding to win exciting products!</p>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-3.5"
                            >
                                {wonAuctions.map((auction) => {
                                    const isPaid = paidAuctions.includes(auction.id);

                                    return (
                                        <div
                                            key={auction.id}
                                            className="liquid-glass-card rounded-3xl p-6 flex items-center gap-5 relative overflow-hidden group"
                                        >
                                            {/* Ambient background glow */}
                                            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-15 pointer-events-none transition-all duration-300 group-hover:scale-125 ${isPaid ? 'bg-status-green/10' : 'bg-status-gold/10'
                                                }`} />

                                            {/* Product Image Thumbnail */}
                                            <div className="w-16 h-16 rounded-xl overflow-hidden relative bg-slate-900 flex-shrink-0 shadow-md">
                                                <img
                                                    src={auction.images[0]}
                                                    alt={auction.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>

                                            {/* Card Body */}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-sm font-bold text-white group-hover:text-indigo-200 transition-colors truncate">{auction.title}</h3>

                                                <div className="grid grid-cols-2 gap-4 mt-3">
                                                    <div>
                                                        <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider block">Won Price</span>
                                                        <span className="text-sm font-extrabold text-gold">${auction.currentBid.toLocaleString()}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider block">Ended</span>
                                                        <span className="text-xs font-semibold text-white/60 block mt-0.5">{auction.endTime.toLocaleDateString()}</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2.5 mt-3.5">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${isPaid
                                                            ? 'bg-status-green/10 text-status-green border border-status-green/20'
                                                            : 'bg-status-gold/10 text-status-gold border border-status-gold/20'
                                                        }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? 'bg-status-green' : 'bg-status-gold'} animate-pulse`} />
                                                        {isPaid ? 'Paid · Shipping' : 'Payment Pending'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Card Action CTAs */}
                                            <div className="flex-shrink-0">
                                                {!isPaid ? (
                                                    <button
                                                        onClick={() => handlePayNow(auction.id, auction.currentBid)}
                                                        className="h-8 px-4 card-button-glass text-gold hover:text-gold-light rounded-lg text-xs font-extrabold transition-all active:scale-95"
                                                    >
                                                        Pay Now
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => alert(`Tracking info for ${auction.title}: Carrier: DHL Express, Status: In Transit`)}
                                                        className="h-8 px-4 card-button-glass text-white/80 hover:text-white rounded-lg text-xs font-bold transition-all active:scale-95"
                                                    >
                                                        Track
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </motion.div>
                        )
                    )}
                </AnimatePresence>
            </motion.div>
        </motion.div>
    );
}

export default function MyBids() {
    return (
        <Suspense fallback={
            <div className="section-padding py-20 text-center space-y-4">
                <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin mx-auto" />
                <p className="text-sm text-white/40">Loading your bids...</p>
            </div>
        }>
            <MyBidsContent />
        </Suspense>
    );
}
