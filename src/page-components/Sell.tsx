'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, X, Tag, DollarSign, MapPin, Calendar, ChevronDown, ShieldAlert, Link2 } from 'lucide-react';
import { useStore } from '@/store';
import type { CategoryId, Condition } from '@/types';

const CATEGORIES: { id: CategoryId; label: string }[] = [
    { id: 'electronics', label: 'Electronics' },
    { id: 'watches', label: 'Watches' },
    { id: 'vehicles', label: 'Vehicles' },
    { id: 'art', label: 'Art' },
    { id: 'collectibles', label: 'Collectibles' },
    { id: 'realestate', label: 'Real Estate' },
    { id: 'jewelry', label: 'Jewelry' },
    { id: 'fashion', label: 'Fashion' },
];

const CONDITIONS: { id: Condition; label: string }[] = [
    { id: 'new', label: 'New' },
    { id: 'open_box', label: 'Like New' },
    { id: 'used', label: 'Used' },
    { id: 'vintage', label: 'Vintage' },
];

const DURATIONS = ['3 days', '7 days', '14 days'];

export default function Sell() {
    const { isAuthenticated, user, openAuthModal, addAuction } = useStore();
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState<CategoryId>('electronics');
    const [condition, setCondition] = useState<Condition>('new');
    const [description, setDescription] = useState('');
    const [startingBid, setStartingBid] = useState('');
    const [reservePrice, setReservePrice] = useState('');
    const [amazonPrice, setAmazonPrice] = useState('');
    const [amazonUrl, setAmazonUrl] = useState('');
    const [websitePrice, setWebsitePrice] = useState('');
    const [websiteUrl, setWebsiteUrl] = useState('');
    const [duration, setDuration] = useState('7 days');
    const [location, setLocation] = useState('');
    const [showCategorySheet, setShowCategorySheet] = useState(false);
    const [showDurationSheet, setShowDurationSheet] = useState(false);

    if (!isAuthenticated || !user) {
        return (
            <div className="section-padding py-20 text-center space-y-4">
                <Tag className="w-16 h-16 text-white/10 mx-auto" />
                <h2 className="text-xl font-bold text-white/50">Sign in to Sell</h2>
                <p className="text-sm text-white/30">Please sign in with your administrator account.</p>
                <button
                    onClick={openAuthModal}
                    className="px-6 py-3 bg-gradient-to-r from-gold to-gold-dark text-black font-semibold rounded-2xl"
                >
                    Sign In
                </button>
            </div>
        );
    }

    if (!user.isAdmin) {
        return (
            <div className="section-padding py-20 text-center space-y-4">
                <ShieldAlert className="w-16 h-16 text-status-red/30 mx-auto" />
                <h2 className="text-xl font-bold text-white/50">Access Denied</h2>
                <p className="text-sm text-white/30">Only administrators are authorized to add new items.</p>
            </div>
        );
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const durationDays = duration === '3 days' ? 3 : duration === '14 days' ? 14 : 7;

        addAuction({
            title,
            description,
            category,
            condition,
            startingBid: Number(startingBid),
            currentBid: Number(startingBid),
            reservePrice: reservePrice ? Number(reservePrice) : undefined,
            amazonPrice: amazonPrice ? Number(amazonPrice) : undefined,
            amazonUrl: amazonUrl || undefined,
            websitePrice: websitePrice ? Number(websitePrice) : undefined,
            websiteUrl: websiteUrl || undefined,
            bidIncrement: Number(startingBid) > 1000 ? 100 : Number(startingBid) > 100 ? 25 : 5,
            images: ['/images/product-watch-1.jpg'],
            location: location || 'Dubai, UAE',
            endTime: new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000),
            featured: false,
        });

        setTitle('');
        setDescription('');
        setStartingBid('');
        setReservePrice('');
        setAmazonPrice('');
        setAmazonUrl('');
        setWebsitePrice('');
        setWebsiteUrl('');
        setLocation('');
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-4 pb-8 section-padding space-y-6"
        >
            <div className="flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-gold" />
                <h1 className="text-2xl font-bold text-white">Admin Control: Create Listing</h1>
            </div>

            {/* Photo Upload */}
            <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                    <button
                        key={i}
                        type="button"
                        className="aspect-square glass-surface rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/[0.12] transition-colors"
                    >
                        <Camera className="w-6 h-6 text-white/30" />
                        <span className="text-[10px] text-white/30">{i === 0 ? 'Main Photo' : 'Add Photo'}</span>
                    </button>
                ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title */}
                <div className="space-y-1.5">
                    <label className="text-sm text-white/60">Title</label>
                    <div className="glass-surface rounded-xl px-4 focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="What is the item's name?"
                            className="w-full bg-transparent py-3.5 text-white placeholder:text-white/20 outline-none"
                        />
                    </div>
                </div>

                {/* Category & Condition */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <label className="text-sm text-white/60">Category</label>
                        <button
                            type="button"
                            onClick={() => setShowCategorySheet(true)}
                            className="w-full glass-surface rounded-xl px-4 py-3.5 flex items-center justify-between text-left"
                        >
                            <span className="text-white truncate">{CATEGORIES.find(c => c.id === category)?.label}</span>
                            <ChevronDown className="w-4 h-4 text-white/30 flex-shrink-0" />
                        </button>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm text-white/60">Condition</label>
                        <div className="relative">
                            <select
                                value={condition}
                                onChange={(e) => setCondition(e.target.value as Condition)}
                                className="w-full glass-surface rounded-xl px-4 py-3.5 text-white outline-none appearance-none"
                            >
                                {CONDITIONS.map((cond) => (
                                    <option key={cond.id} value={cond.id} className="bg-[#12121a]">
                                        {cond.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-white/30 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                    <label className="text-sm text-white/60">Description</label>
                    <div className="glass-surface rounded-xl px-4 focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                        <textarea
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe the item in detail..."
                            rows={3}
                            className="w-full bg-transparent py-3.5 text-white placeholder:text-white/20 outline-none resize-none"
                        />
                    </div>
                </div>

                {/* Pricing Rows */}
                <div className="space-y-1.5">
                    <label className="text-sm text-white/60">Starting Bid</label>
                    <div className="glass-surface rounded-xl px-4 flex items-center focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                        <DollarSign className="w-4 h-4 text-gold mr-1 flex-shrink-0" />
                        <input
                            type="number"
                            required
                            value={startingBid}
                            onChange={(e) => setStartingBid(e.target.value)}
                            placeholder="0"
                            className="w-full bg-transparent py-3 text-white placeholder:text-white/20 outline-none"
                        />
                    </div>
                </div>

                {/* COMPARISON SECTIONS (Amazon & Original Website) */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.05] space-y-4">
                    <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider">Comparative Pricing (for Bidders)</h3>

                    {/* Amazon Fields */}
                    <div className="space-y-2">
                        <span className="text-xs text-white/50 block">Amazon Details</span>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="col-span-1 glass-surface rounded-xl px-3 flex items-center focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                                <DollarSign className="w-3.5 h-3.5 text-white/30 mr-1" />
                                <input
                                    type="number"
                                    value={amazonPrice}
                                    onChange={(e) => setAmazonPrice(e.target.value)}
                                    placeholder="Price"
                                    className="w-full bg-transparent py-2.5 text-sm text-white outline-none"
                                />
                            </div>
                            <div className="col-span-2 glass-surface rounded-xl px-3 flex items-center focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                                <Link2 className="w-3.5 h-3.5 text-white/30 mr-1.5" />
                                <input
                                    type="url"
                                    value={amazonUrl}
                                    onChange={(e) => setAmazonUrl(e.target.value)}
                                    placeholder="https://amazon.com/..."
                                    className="w-full bg-transparent py-2.5 text-sm text-white outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Original Website Fields */}
                    <div className="space-y-2">
                        <span className="text-xs text-white/50 block">Original Website Details</span>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="col-span-1 glass-surface rounded-xl px-3 flex items-center focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                                <DollarSign className="w-3.5 h-3.5 text-white/30 mr-1" />
                                <input
                                    type="number"
                                    value={websitePrice}
                                    onChange={(e) => setWebsitePrice(e.target.value)}
                                    placeholder="Price"
                                    className="w-full bg-transparent py-2.5 text-sm text-white outline-none"
                                />
                            </div>
                            <div className="col-span-2 glass-surface rounded-xl px-3 flex items-center focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                                <Link2 className="w-3.5 h-3.5 text-white/30 mr-1.5" />
                                <input
                                    type="url"
                                    value={websiteUrl}
                                    onChange={(e) => setWebsiteUrl(e.target.value)}
                                    placeholder="https://brand.com/..."
                                    className="w-full bg-transparent py-2.5 text-sm text-white outline-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Duration & Location */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <label className="text-sm text-white/60">Duration</label>
                        <button
                            type="button"
                            onClick={() => setShowDurationSheet(true)}
                            className="w-full glass-surface rounded-xl px-4 py-3.5 flex items-center justify-between text-left"
                        >
                            <span className="text-white">{duration}</span>
                            <Calendar className="w-4 h-4 text-white/30" />
                        </button>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm text-white/60">Location</label>
                        <div className="glass-surface rounded-xl px-4 flex items-center focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                            <MapPin className="w-4 h-4 text-white/30 mr-1 flex-shrink-0" />
                            <input
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="E.g., London, UK"
                                className="w-full bg-transparent py-3 text-white placeholder:text-white/20 outline-none"
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-gold to-gold-dark text-black font-bold text-lg hover:shadow-gold-glow active:scale-[0.98] transition-all mt-2"
                >
                    Publish Auction listing
                </button>
            </form>

            {/* Category Sheet */}
            {showCategorySheet && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[70] flex items-end justify-center"
                    onClick={() => setShowCategorySheet(false)}
                >
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-lg glass-surface rounded-t-3xl p-6 space-y-4"
                    >
                        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto" />
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-white">Select Category</h3>
                            <button type="button" onClick={() => setShowCategorySheet(false)} className="p-2 rounded-full hover:bg-white/[0.08]">
                                <X className="w-5 h-5 text-white/60" />
                            </button>
                        </div>
                        <div className="space-y-1 max-h-60 overflow-y-auto">
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => { setCategory(cat.id); setShowCategorySheet(false); }}
                                    className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all ${category === cat.id ? 'bg-gold/20 text-gold font-medium' : 'text-white/60 hover:bg-white/[0.04]'
                                        }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>
            )}

            {/* Duration Sheet */}
            {showDurationSheet && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[70] flex items-end justify-center"
                    onClick={() => setShowDurationSheet(false)}
                >
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-lg glass-surface rounded-t-3xl p-6 space-y-4"
                    >
                        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto" />
                        <h3 className="text-lg font-bold text-white text-center">Select Duration</h3>
                        <div className="space-y-1">
                            {DURATIONS.map((d) => (
                                <button
                                    key={d}
                                    type="button"
                                    onClick={() => { setDuration(d); setShowDurationSheet(false); }}
                                    className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all ${duration === d ? 'bg-gold/20 text-gold font-medium' : 'text-white/60 hover:bg-white/[0.04]'
                                        }`}
                                >
                                    {d}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </motion.div>
    );
}
