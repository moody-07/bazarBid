'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Gavel, Trophy, Heart, CreditCard, Truck, Settings, HelpCircle, LogOut, ChevronRight, Star, Edit3, X, Sun, Moon, ChevronLeft } from 'lucide-react';
import { useStore } from '@/store';

const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const iosSpring = {
    type: 'spring' as const,
    stiffness: 380,
    damping: 30,
    mass: 1
};

export default function Profile() {
    const router = useRouter();
    const { auctions, wonAuctions, user, isAuthenticated, authLoading, logout, openAuthModal, getWatchedAuctions, theme, toggleTheme, toggleWatchlist, openBidModal, setShowProfileSubview } = useStore();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [now, setNow] = useState(() => Date.now());
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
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

    // Sub-view page state
    const [subView, setSubView] = useState<'none' | 'active-bids' | 'won-auctions' | 'watchlist' | 'payment-methods' | 'shipping-addresses'>('none');

    // Paid won auctions tracker
    const [paidAuctions, setPaidAuctions] = useState<string[]>([]);

    // Payment Methods list local state (FIB, FastPay, or Cash)
    const [cards, setCards] = useState([
        { id: 'pm-cash', type: 'cash', provider: 'Cash on Delivery', number: 'Cash on Delivery', holder: 'Standard Delivery', isDefault: true }
    ]);


    // Shipping Address list local state (Can only be ONE address)
    const [addresses, setAddresses] = useState([
        { id: 'a1', name: 'Primary Residence', street: '128 Gulan Street', city: 'Erbil', country: 'Kurdistan, Iraq', phone: '+964 750 123 4567', isDefault: true }
    ]);
    const [showAddAddress, setShowAddAddress] = useState(false);
    const [editAddressId, setEditAddressId] = useState<string | null>(null);
    const [newAddressLabel, setNewAddressLabel] = useState('');
    const [newAddressStreet, setNewAddressStreet] = useState('');
    const [newAddressCity, setNewAddressCity] = useState('');
    const [newAddressCountry, setNewAddressCountry] = useState('');
    const [newAddressPhone, setNewAddressPhone] = useState('');

    if (authLoading) {
        return (
            <div className="section-padding py-20 text-center space-y-4">
                <div className="w-10 h-10 border-2 border-white/20 border-t-white/70 rounded-full animate-spin mx-auto" />
                <p className="text-sm text-white/40">Loading...</p>
            </div>
        );
    }

    if (!isAuthenticated || !user) {
        return (
            <div className="section-padding py-20 text-center space-y-4">
                <Star className="w-16 h-16 text-white/10 mx-auto" />
                <h2 className="text-xl font-bold text-white/50">Sign in to view your profile</h2>
                <p className="text-sm text-white/30">Access your bids, watchlist, and account settings</p>
                <button
                    onClick={() => router.push('/auth')}
                    className="px-6 py-3 bg-gradient-to-r from-gold to-gold-dark text-black font-semibold rounded-2xl"
                >
                    Get Started
                </button>
            </div>
        );
    }

    // Active Bids list calculations
    const activeBids = auctions.filter(a => a.bids.some(b => b.bidderName === 'Y***U') || a.id === 'a1' || a.id === 'a2');
    const watchedCount = getWatchedAuctions().length;

    const handleMenuClick = (label: string) => {
        if (label === 'Active Bids') { setSubView('active-bids'); setShowProfileSubview(true); }
        if (label === 'Won Auctions') { setSubView('won-auctions'); setShowProfileSubview(true); }
        if (label === 'Watchlist') { setSubView('watchlist'); setShowProfileSubview(true); }
        if (label === 'Payment Methods') { setSubView('payment-methods'); setShowProfileSubview(true); }
        if (label === 'Shipping Addresses') { setSubView('shipping-addresses'); setShowProfileSubview(true); }
        if (label === 'Settings') setShowSettings(true);
        if (label === 'Help Center') {
            const { showToast } = useStore.getState();
            showToast('Need help? Contact support at support@bidmaster.com', 'info');
        }
    };

    // Helpers
    const handlePayNow = (auctionId: string, amount: number) => {
        const { showToast } = useStore.getState();
        const defaultMethod = cards.find(c => c.isDefault) || cards[0];
        const methodName = defaultMethod ? defaultMethod.provider : 'Cash on Delivery';
        showToast(`Payment of $${amount.toLocaleString()} successful via ${methodName}!`, 'success');
        setPaidAuctions(prev => [...prev, auctionId]);
    };

    const handleDeleteCard = (cardId: string) => {
        const { showToast } = useStore.getState();
        const cardToDelete = cards.find(c => c.id === cardId);
        if (cardToDelete?.type === 'cash') {
            showToast('Cannot delete Cash on Delivery.', 'error');
            return;
        }
        setCards(prev => {
            const filtered = prev.filter(c => c.id !== cardId);
            const wasDefault = prev.find(c => c.id === cardId)?.isDefault;
            if (wasDefault) {
                return filtered.map(c => c.type === 'cash' ? { ...c, isDefault: true } : c);
            }
            return filtered;
        });
        showToast('Payment method removed successfully.', 'info');
    };

    const handleSetDefaultPayment = (id: string) => {
        const { showToast } = useStore.getState();
        setCards(prev => prev.map(c => ({
            ...c,
            isDefault: c.id === id
        })));
        showToast('Primary payment method updated.', 'success');
    };



    const handleDeleteAddress = (addressId: string) => {
        const { showToast } = useStore.getState();
        setAddresses(prev => prev.filter(a => a.id !== addressId));
        showToast('Address deleted successfully.', 'info');
    };

    const handleEditAddress = (address: typeof addresses[0]) => {
        setEditAddressId(address.id);
        setNewAddressLabel(address.name);
        setNewAddressStreet(address.street);
        setNewAddressCity(address.city);
        setNewAddressCountry(address.country);
        setNewAddressPhone(address.phone);
        setShowAddAddress(true);
    };

    const handleAddAddressSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const { showToast } = useStore.getState();
        if (editAddressId) {
            setAddresses(prev => prev.map(a => a.id === editAddressId ? {
                ...a,
                name: newAddressLabel,
                street: newAddressStreet,
                city: newAddressCity,
                country: newAddressCountry,
                phone: newAddressPhone
            } : a));
            showToast('Address updated successfully!', 'success');
        } else {
            if (addresses.length >= 1) {
                showToast('You can only have one shipping address.', 'error');
                return;
            }
            const newAddress = {
                id: `a-${Date.now()}`,
                name: newAddressLabel,
                street: newAddressStreet,
                city: newAddressCity,
                country: newAddressCountry,
                phone: newAddressPhone,
                isDefault: true
            };
            setAddresses([newAddress]);
            showToast('Address saved successfully!', 'success');
        }
        setShowAddAddress(false);
        setEditAddressId(null);
        setNewAddressLabel('');
        setNewAddressStreet('');
        setNewAddressCity('');
        setNewAddressCountry('');
        setNewAddressPhone('');
    };

    const getBadgeCount = (label: string) => {
        if (label === 'Active Bids') return activeBids.length;
        if (label === 'Won Auctions') return wonAuctions.length;
        if (label === 'Watchlist') return watchedCount;
        if (label === 'Payment Methods') return cards.length;
        if (label === 'Shipping Addresses') return addresses.length;
        return 0;
    };

    const MENU_SECTIONS = [
        {
            title: 'My Auctions',
            items: [
                { icon: Heart, label: 'Watchlist' },
            ],
        },
        {
            title: 'Account',
            items: [
                { icon: CreditCard, label: 'Payment Methods' },
                { icon: Truck, label: 'Shipping Addresses' },
                { icon: Settings, label: 'Settings' },
                { icon: HelpCircle, label: 'Help Center' },
            ],
        },
    ];

    // Render Sub-Views
    const renderActiveBids = () => {
        if (activeBids.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                    <Gavel className="w-12 h-12 text-white/10" />
                    <h3 className="text-lg font-bold text-white/50">No Active Bids</h3>
                    <p className="text-sm text-white/30 max-w-xs">You haven't bid on any active auctions yet. Start browsing to place your first bid!</p>
                    <button
                        onClick={() => { setSubView('none'); router.push('/'); }}
                        className="px-6 py-2.5 bg-gradient-to-r from-indigo-650 to-indigo-500 text-white font-semibold rounded-xl text-sm"
                    >
                        Browse Auctions
                    </button>
                </div>
            );
        }

        return (
            <motion.div layout className="space-y-3">
                <AnimatePresence initial={false}>
                    {activeBids.map((auction) => {
                        const userBids = auction.bids.filter(b => b.bidderName === 'Y***U');
                        const userHighestBid = userBids.length > 0 ? Math.max(...userBids.map(b => b.amount)) : auction.currentBid - 50;
                        const isHighest = auction.id === 'a2' || (auction.bids[auction.bids.length - 1]?.bidderName === 'Y***U');

                        return (
                            <motion.div
                                key={auction.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -15 }}
                                transition={iosSpring}
                                onClick={() => { setSubView('none'); router.push(`/auction/${auction.id}`); }}
                                className="bid-card group cursor-pointer relative pr-24 min-h-[85px] flex items-center"
                            >
                                <img
                                    src={auction.images[0]}
                                    alt={auction.title}
                                    className="w-14 h-14 rounded-2xl object-cover flex-shrink-0 shadow-sm border border-white/[0.06]"
                                />

                                <div className="flex-1 min-w-0 ml-3">
                                    <h3 className="bid-card-title text-sm font-bold tracking-tight pr-2">{auction.title}</h3>

                                    <div className="bid-card-meta-grid mt-1">
                                        <div className="bid-card-meta-col">
                                            <span className="bid-card-label text-[9px] uppercase font-semibold text-white/40">Your Bid</span>
                                            <span className="bid-card-value text-xs font-extrabold">${userHighestBid.toLocaleString()}</span>
                                        </div>
                                        <div className="bid-card-meta-col">
                                            <span className="bid-card-label text-[9px] uppercase font-semibold text-white/40">Current</span>
                                            <span className="bid-card-value text-xs font-extrabold text-indigo-400">${auction.currentBid.toLocaleString()}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`bid-card-badge ${isHighest ? 'bid-card-badge--green' : 'bid-card-badge--red'}`}>
                                            {isHighest ? '✓ Highest' : '▲ Outbid'}
                                        </span>
                                        <span className="bid-card-timer text-[10px] text-white/40">⏱ {formatTimeLeft(auction.endTime)}</span>
                                    </div>
                                </div>

                                <div className="absolute right-3 bottom-3 z-10">
                                    {!isHighest ? (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setSubView('none'); openBidModal(auction.id); }}
                                            className="bid-card-btn bid-card-btn--primary py-1 px-3.5 text-xs font-bold rounded-full transition-all"
                                        >
                                            Bid Now
                                        </button>
                                    ) : (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setSubView('none'); router.push(`/auction/${auction.id}`); }}
                                            className="bid-card-btn bid-card-btn--secondary py-1 px-3.5 text-xs font-bold rounded-full transition-all"
                                        >
                                            View
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </motion.div>
        );
    };

    const renderWonAuctions = () => {
        if (wonAuctions.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                    <Trophy className="w-12 h-12 text-white/10" />
                    <h3 className="text-lg font-bold text-white/50">No Won Auctions</h3>
                    <p className="text-sm text-white/30 max-w-xs">You haven't won any auctions yet. Start bidding to win exciting products!</p>
                </div>
            );
        }

        return (
            <motion.div layout className="space-y-3">
                <AnimatePresence initial={false}>
                    {wonAuctions.map((auction) => {
                        const isPaid = paidAuctions.includes(auction.id);

                        return (
                            <motion.div
                                key={auction.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -15 }}
                                transition={iosSpring}
                                onClick={() => { setSubView('none'); router.push(`/auction/${auction.id}`); }}
                                className="bid-card group cursor-pointer relative pr-24 min-h-[85px] flex items-center"
                            >
                                <img
                                    src={auction.images[0]}
                                    alt={auction.title}
                                    className="w-14 h-14 rounded-2xl object-cover flex-shrink-0 shadow-sm border border-white/[0.06]"
                                />

                                <div className="flex-1 min-w-0 ml-3">
                                    <h3 className="bid-card-title text-sm font-bold tracking-tight pr-2">{auction.title}</h3>
                                    <div className="bid-card-meta mt-1">
                                        <div className="bid-card-meta-row flex items-baseline gap-1.5">
                                            <span className="bid-card-label text-[10px] uppercase font-semibold text-white/40">Won For</span>
                                            <span className="bid-card-value text-xs font-extrabold text-gold">${auction.currentBid.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`bid-card-badge ${isPaid ? 'bid-card-badge--green' : 'bid-card-badge--orange'}`}>
                                            {isPaid ? '✓ Paid · Shipping' : '⚠ Payment Pending'}
                                        </span>
                                        <span className="bid-card-timer text-[10px] text-white/40">Ended {auction.endTime.toLocaleDateString()}</span>
                                    </div>
                                </div>

                                <div className="absolute right-3 bottom-3 z-10">
                                    {!isPaid ? (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handlePayNow(auction.id, auction.currentBid); }}
                                            className="bid-card-btn bid-card-btn--gold py-1 px-3.5 text-xs font-bold rounded-full transition-all"
                                        >
                                            Pay Now
                                        </button>
                                    ) : (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); alert(`Tracking info for ${auction.title}: Carrier: DHL Express, Status: In Transit`); }}
                                            className="bid-card-btn bid-card-btn--secondary py-1 px-3.5 text-xs font-bold rounded-full transition-all"
                                        >
                                            Track
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </motion.div>
        );
    };

    const renderWatchlist = () => {
        const watchedAuctions = getWatchedAuctions();

        if (watchedAuctions.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                    <Heart className="w-12 h-12 text-white/10" />
                    <h3 className="text-lg font-bold text-white/50">Watchlist is Empty</h3>
                    <p className="text-sm text-white/30 max-w-xs">Tap the heart icon on any auction listing to watch it and receive alerts.</p>
                    <button
                        onClick={() => { setSubView('none'); router.push('/'); }}
                        className="px-6 py-2.5 bg-gradient-to-r from-indigo-650 to-indigo-500 text-white font-semibold rounded-xl text-sm"
                    >
                        Browse Listings
                    </button>
                </div>
            );
        }

        return (
            <motion.div layout className="space-y-3">
                <AnimatePresence initial={false}>
                    {watchedAuctions.map((auction) => {
                        return (
                            <motion.div
                                key={auction.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -15 }}
                                transition={iosSpring}
                                onClick={() => { setSubView('none'); router.push(`/auction/${auction.id}`); }}
                                className="bid-card group cursor-pointer relative pr-[76px] min-h-[85px] flex items-center"
                            >
                                {/* Top-right Remove Button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleWatchlist(auction.id);
                                    }}
                                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/[0.04] hover:bg-status-red/10 text-white/40 hover:text-status-red transition-all z-20"
                                >
                                    <X className="w-3 h-3" />
                                </button>

                                <img
                                    src={auction.images[0]}
                                    alt={auction.title}
                                    className="w-14 h-14 rounded-2xl object-cover flex-shrink-0 shadow-sm border border-white/[0.06]"
                                />

                                <div className="flex-1 min-w-0 ml-3">
                                    <h3 className="bid-card-title text-sm font-bold tracking-tight pr-4">{auction.title}</h3>
                                    <div className="bid-card-meta mt-1">
                                        <div className="bid-card-meta-row flex items-baseline gap-1.5">
                                            <span className="bid-card-label text-[10px] uppercase font-semibold text-white/40">Current Bid</span>
                                            <span className="bid-card-value text-xs font-extrabold text-indigo-400">${auction.currentBid.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <span className="bid-card-timer mt-1 text-[10px] text-white/40 flex items-center gap-1">⏱ {formatTimeLeft(auction.endTime)}</span>
                                </div>

                                <div className="absolute bottom-2.5 right-2.5 z-10">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSubView('none');
                                            router.push(`/auction/${auction.id}`);
                                        }}
                                        className="bid-card-btn bid-card-btn--secondary py-1 px-4 text-xs font-bold rounded-full transition-all"
                                    >
                                        View
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </motion.div>
        );
    };

    const renderPaymentMethods = () => {
        return (
            <div className="space-y-6">
                <div className="space-y-3">
                    {cards.map((card) => {
                        let cardBg = '';
                        let typeLabel = '';
                        let detailLabel = '';
                        let iconText = '';

                        if (card.type === 'cash') {
                            cardBg = theme === 'light'
                                ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(20, 184, 166, 0.04) 50%, rgba(255, 255, 255, 0.8) 100%)'
                                : 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(20, 184, 166, 0.06) 50%, rgba(30, 41, 59, 0.3) 100%)';
                            typeLabel = 'Cash Payment';
                            detailLabel = 'Cash on Delivery (COD)';
                            iconText = '💵';
                        } else if (card.type === 'fib') {
                            cardBg = theme === 'light'
                                ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(220, 38, 38, 0.04) 50%, rgba(255, 255, 255, 0.8) 100%)'
                                : 'linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(220, 38, 38, 0.06) 50%, rgba(30, 41, 59, 0.3) 100%)';
                            typeLabel = 'First Iraqi Bank (FIB)';
                            detailLabel = card.number;
                            iconText = '🏦';
                        } else {
                            cardBg = theme === 'light'
                                ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(79, 70, 229, 0.04) 50%, rgba(255, 255, 255, 0.8) 100%)'
                                : 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(79, 70, 229, 0.06) 50%, rgba(30, 41, 59, 0.3) 100%)';
                            typeLabel = 'FastPay Wallet';
                            detailLabel = card.number;
                            iconText = '⚡';
                        }

                        return (
                            <motion.div
                                key={card.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -15 }}
                                transition={iosSpring}
                                onClick={() => {
                                    if (!card.isDefault) handleSetDefaultPayment(card.id);
                                }}
                                className={`relative p-5 rounded-[20px] border transition-all duration-300 cursor-pointer overflow-hidden ${card.isDefault
                                        ? 'border-gold shadow-md shadow-gold/5'
                                        : (theme === 'light' ? 'border-slate-200 hover:border-slate-300' : 'border-white/[0.08] hover:border-white/25')
                                    }`}
                                style={{ background: cardBg }}
                            >
                                <div className="absolute -top-10 -right-10 w-24 h-24 bg-white/5 rounded-full blur-xl" />
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3.5">
                                        <div className="w-10 h-10 rounded-full bg-white/[0.04] dark:bg-white/[0.08] border border-white/[0.08] flex items-center justify-center text-xl shadow-sm flex-shrink-0">
                                            {iconText}
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-extrabold text-gold uppercase tracking-widest block">{typeLabel}</span>
                                            <p className="text-sm font-semibold text-white tracking-tight mt-0.5">{detailLabel}</p>
                                        </div>
                                    </div>
                                    {card.type !== 'cash' && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteCard(card.id);
                                            }}
                                            className="p-1.5 rounded-full bg-white/[0.04] hover:bg-status-red/10 text-white/40 hover:text-status-red transition-all relative z-10"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                                <div className="flex justify-between items-end mt-5">
                                    {card.type !== 'cash' && (
                                        <div>
                                            <span className="text-[9px] text-white/35 block uppercase tracking-wider font-semibold">Account Holder</span>
                                            <span className="text-xs font-semibold text-white/70">{card.holder}</span>
                                        </div>
                                    )}
                                    {card.isDefault ? (
                                        <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-[10px] font-extrabold ml-auto">
                                            ✓ Active Default
                                        </span>
                                    ) : (
                                        <span className="text-[10px] text-white/40 hover:text-white/70 transition-colors font-medium ml-auto">
                                            Tap to set default
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const renderAddressFormFields = () => {
        return (
            <>
                <div className="space-y-1">
                    <label className="text-xs text-white/50">Address Label</label>
                    <input
                        type="text"
                        required
                        value={newAddressLabel}
                        onChange={(e) => setNewAddressLabel(e.target.value)}
                        placeholder="Office, Home, Primary Residence, etc."
                        className="w-full bg-slate-950 border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-white/20 outline-none focus:border-gold transition-colors"
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-xs text-white/50">Street Address</label>
                    <input
                        type="text"
                        required
                        value={newAddressStreet}
                        onChange={(e) => setNewAddressStreet(e.target.value)}
                        placeholder="128 Gulan Street, Suite A"
                        className="w-full bg-slate-950 border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-white/20 outline-none focus:border-gold transition-colors"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <label className="text-xs text-white/50">City</label>
                        <input
                            type="text"
                            required
                            value={newAddressCity}
                            onChange={(e) => setNewAddressCity(e.target.value)}
                            placeholder="Erbil"
                            className="w-full bg-slate-950 border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-white/20 outline-none focus:border-gold transition-colors"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs text-white/50">Country</label>
                        <input
                            type="text"
                            required
                            value={newAddressCountry}
                            onChange={(e) => setNewAddressCountry(e.target.value)}
                            placeholder="Iraq"
                            className="w-full bg-slate-950 border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-white/20 outline-none focus:border-gold transition-colors"
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-xs text-white/50">Phone Number</label>
                    <input
                        type="text"
                        required
                        value={newAddressPhone}
                        onChange={(e) => setNewAddressPhone(e.target.value)}
                        placeholder="+964 750 123 4567"
                        className="w-full bg-slate-950 border border-white/[0.08] rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-white/20 outline-none focus:border-gold transition-colors"
                    />
                </div>

                <div className="flex gap-2.5 pt-2">
                    <button
                        type="button"
                        onClick={() => {
                            setShowAddAddress(false);
                            setEditAddressId(null);
                            setNewAddressLabel('');
                            setNewAddressStreet('');
                            setNewAddressCity('');
                            setNewAddressCountry('');
                            setNewAddressPhone('');
                        }}
                        className="flex-1 py-2.5 bg-white/[0.06] hover:bg-white/[0.1] rounded-xl text-xs font-semibold text-white/80 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="flex-1 py-2.5 bg-gold hover:bg-gold-light force-text-white font-bold rounded-xl text-xs transition-colors"
                    >
                        {editAddressId ? 'Save Changes' : 'Save Address'}
                    </button>
                </div>
            </>
        );
    };

    const renderShippingAddresses = () => {
        return (
            <div className="space-y-6">
                <motion.div layout className="space-y-3">
                    <AnimatePresence initial={false}>
                        {addresses.map((address) => (
                            <motion.div
                                key={address.id}
                                layout
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                                transition={iosSpring}
                                className="space-y-3"
                            >
                                {/* The Address Card */}
                                <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] relative">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-sm font-semibold text-gold">{address.name}</h4>
                                            <p className="text-xs text-white/60 mt-1">{address.street}</p>
                                            <p className="text-xs text-white/60">{address.city}, {address.country}</p>
                                            <p className="text-xs text-white/40 mt-1.5">{address.phone}</p>
                                        </div>
                                        <div className="flex items-center gap-1 relative z-10">
                                            <button
                                                onClick={() => handleEditAddress(address)}
                                                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-white/70 hover:text-white transition-colors"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteAddress(address.id)}
                                                className="p-1.5 rounded-lg hover:bg-white/[0.08] text-white/40 hover:text-status-red transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    {address.isDefault && (
                                        <span className="absolute bottom-4 right-4 px-2 py-0.5 rounded bg-gold/20 text-gold text-[10px] font-bold">
                                            Shipping Destination
                                        </span>
                                    )}
                                </div>

                                {/* Edit Form Opening Directly Under the Card */}
                                <AnimatePresence>
                                    {editAddressId === address.id && showAddAddress && (
                                        <motion.form
                                            layout
                                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                            transition={iosSpring}
                                            onSubmit={handleAddAddressSubmit}
                                            className="glass-surface rounded-2xl p-5 space-y-4 border border-white/[0.08] overflow-hidden"
                                        >
                                            <h3 className="text-sm font-bold text-white">Edit Address Details</h3>
                                            {renderAddressFormFields()}
                                        </motion.form>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>

                {/* Add Address Button (only shown if no address exists) */}
                {addresses.length === 0 && !showAddAddress && (
                    <motion.button
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={iosSpring}
                        onClick={() => {
                            setEditAddressId(null);
                            setShowAddAddress(true);
                        }}
                        className="w-full py-4 border border-dashed border-white/[0.15] hover:border-gold/50 rounded-2xl text-sm font-semibold text-white/60 hover:text-white flex items-center justify-center gap-2 transition-colors"
                    >
                        + Add Shipping Address
                    </motion.button>
                )}

                {/* Add Form (only shown when adding a new address) */}
                <AnimatePresence>
                    {editAddressId === null && showAddAddress && (
                        <motion.form
                            layout
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={iosSpring}
                            onSubmit={handleAddAddressSubmit}
                            className="glass-surface rounded-2xl p-5 space-y-4 border border-white/[0.08] overflow-hidden"
                        >
                            <h3 className="text-sm font-bold text-white">New Address Details</h3>
                            {renderAddressFormFields()}
                        </motion.form>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="pt-4 pb-8 section-padding space-y-6"
        >
            {/* User Card */}
            <motion.div variants={itemVariants} className="glass-surface rounded-3xl p-6 text-center space-y-4">
                <div className="relative inline-block">
                    <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-20 h-20 rounded-full object-cover ring-2 ring-gold"
                    />
                    <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gold flex items-center justify-center">
                        <Edit3 className="w-4 h-4 text-black" />
                    </button>
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">{user.name}</h2>
                    <p className="text-sm text-white/40">Member since {user.memberSince.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                </div>

                <div className="flex items-center justify-center gap-1">
                    <Star className="w-4 h-4 fill-gold text-gold" />
                    <span className="text-sm text-gold font-medium">{user.rating}</span>
                    <span className="text-sm text-white/30">rating</span>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-around pt-4 border-t border-white/[0.08]">
                    <div className="text-center cursor-pointer font-body" onClick={() => router.push('/bids?tab=won')}>
                        <p className="text-xl font-bold text-gold">{wonAuctions.length}</p>
                        <p className="text-xs text-white/40 mt-0.5">Auctions Won</p>
                    </div>
                    <div className="w-px h-10 bg-white/[0.08]" />
                    <div className="text-center cursor-pointer font-body" onClick={() => router.push('/bids?tab=active')}>
                        <p className="text-xl font-bold text-gold">{activeBids.length}</p>
                        <p className="text-xs text-white/40 mt-0.5">Active Bids</p>
                    </div>
                    <div className="w-px h-10 bg-white/[0.08]" />
                    <div className="text-center cursor-pointer font-body" onClick={() => { setSubView('watchlist'); setShowProfileSubview(true); }}>
                        <p className="text-xl font-bold text-gold">{watchedCount}</p>
                        <p className="text-xs text-white/40 mt-0.5">Watchlist</p>
                    </div>
                </div>
            </motion.div>

            {/* Menu Sections */}
            {MENU_SECTIONS.map((section) => (
                <motion.div key={section.title} variants={itemVariants} className="space-y-2">
                    <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider px-1">{section.title}</h3>
                    <div className="glass-surface rounded-2xl overflow-hidden divide-y divide-white/[0.06]">
                        {section.items.map((item) => {
                            const Icon = item.icon;
                            const badge = getBadgeCount(item.label);
                            return (
                                <button
                                    key={item.label}
                                    onClick={() => handleMenuClick(item.label)}
                                    className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/[0.04] transition-colors text-left"
                                >
                                    <Icon className="w-5 h-5 text-white/55" />
                                    <span className="flex-1 text-sm text-white font-body">{item.label}</span>
                                    {badge > 0 && (
                                        <span className={`min-w-[20px] h-5 rounded-full text-[10px] font-bold flex items-center justify-center px-1 force-text-white ${theme === 'light' ? 'bg-indigo-600' : 'bg-indigo-500/30 text-indigo-300'}`}>
                                            {badge}
                                        </span>
                                    )}
                                    <ChevronRight className="w-4 h-4 text-white/20" />
                                </button>
                            );
                        })}
                    </div>
                </motion.div>
            ))}

            {/* Logout */}
            <motion.div variants={itemVariants}>
                <button
                    onClick={() => setShowLogoutConfirm(true)}
                    className="w-full flex items-center justify-center gap-2 py-4 glass-surface rounded-2xl text-status-red hover:bg-status-red/10 transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="text-sm font-medium">Log Out</span>
                </button>
            </motion.div>

            {/* Logout Confirmation */}
            {showLogoutConfirm && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[70] flex items-center justify-center px-6"
                    onClick={() => setShowLogoutConfirm(false)}
                >
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative glass-surface rounded-2xl p-6 w-full max-w-sm space-y-4"
                    >
                        <h3 className="text-lg font-bold text-white text-center">Log Out?</h3>
                        <p className="text-sm text-white/50 text-center">Are you sure you want to log out?</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                className="flex-1 py-3 glass-surface rounded-xl text-sm text-white/60 hover:bg-white/[0.12] transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => { logout(); setShowLogoutConfirm(false); }}
                                className="flex-1 py-3 bg-status-red/20 text-status-red rounded-xl text-sm font-medium hover:bg-status-red/30 transition-colors"
                            >
                                Log Out
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}

            {/* Settings Modal */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowSettings(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md glass-surface rounded-3xl p-6 space-y-6"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Settings className="w-5 h-5 text-indigo-400" />
                                    App Settings
                                </h3>
                                <button
                                    onClick={() => setShowSettings(false)}
                                    className="p-2 hover:bg-white/[0.08] rounded-xl text-white/60 hover:text-white transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                {/* Theme Toggle switch in settings */}
                                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.04] border border-white/[0.06]">
                                    <div>
                                        <span className="text-sm font-semibold text-white block">Theme Mode</span>
                                        <span className="text-xs text-white/40">Switch between light and dark backgrounds</span>
                                    </div>
                                    <button
                                        onClick={toggleTheme}
                                        className={`w-14 h-8 rounded-full transition-all duration-300 relative p-1 flex items-center justify-between ${theme === 'dark' ? 'bg-indigo-650' : 'bg-slate-300'
                                            }`}
                                    >
                                        <Sun className={`w-4 h-4 z-10 transition-colors ${theme === 'dark' ? 'text-white/40' : 'text-amber-500'}`} />
                                        <Moon className={`w-4 h-4 z-10 transition-colors ${theme === 'dark' ? 'text-indigo-650' : 'text-slate-500'}`} />
                                        <motion.div
                                            layout
                                            className="absolute w-6 h-6 rounded-full bg-white shadow-md top-1 left-1"
                                            animate={{ x: theme === 'dark' ? 24 : 0 }}
                                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                        />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.04] border border-white/[0.06] opacity-60">
                                    <div>
                                        <span className="text-sm font-semibold text-white block">Push Notifications</span>
                                        <span className="text-xs text-white/40">Get alerted for bidding outbid events</span>
                                    </div>
                                    <div className="w-11 h-6 rounded-full bg-white/20 p-0.5">
                                        <div className="w-5 h-5 rounded-full bg-black" />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowSettings(false)}
                                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 !text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/20 transition-all"
                            >
                                Save & Close
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Sub-page Overlay views — rendered via portal into document.body to escape stacking context */}
            {mounted && createPortal(
                <AnimatePresence mode="wait">
                    {subView !== 'none' && (
                        <motion.div
                            initial={{ opacity: 0, x: '100%' }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed inset-0 z-[9999] overflow-y-auto section-padding pt-4 pb-24 profile-subview"
                        >
                            {/* Header */}
                            <div className="subview-header">
                                <button
                                    onClick={() => { setSubView('none'); setShowProfileSubview(false); }}
                                    className="subview-back-btn"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                    <span className="text-sm font-semibold">Back</span>
                                </button>
                                <h2 className="subview-title">
                                    {subView === 'active-bids' && 'Active Bids'}
                                    {subView === 'won-auctions' && 'Won Auctions'}
                                    {subView === 'watchlist' && 'Watchlist'}
                                    {subView === 'payment-methods' && 'Payment Methods'}
                                    {subView === 'shipping-addresses' && 'Shipping Addresses'}
                                </h2>
                                <div className="w-12" />
                            </div>

                            {/* Content Container */}
                            <div className="space-y-4">
                                {subView === 'active-bids' && renderActiveBids()}
                                {subView === 'won-auctions' && renderWonAuctions()}
                                {subView === 'watchlist' && renderWatchlist()}
                                {subView === 'payment-methods' && renderPaymentMethods()}
                                {subView === 'shipping-addresses' && renderShippingAddresses()}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </motion.div>
    );
}
