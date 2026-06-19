'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Package,
    Plus,
    Search,
    Edit,
    Trash2,
    ArrowLeftRight,
    LayoutDashboard,
    ExternalLink,
    ShieldCheck,
    Moon,
    Sun,
    X,
    Settings,
    Star,
    Clock,
    RotateCcw,
    Percent,
    PlusCircle,
    Users,
    Shield,
    Award,
    Sparkles,
    AlertCircle,
    Truck,
    Info
} from 'lucide-react';
import { useStore } from '@/store';
import type { Auction, CategoryId, Condition } from '@/types';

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

const renderBadgeIcon = (iconName: string) => {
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
    return <IconComponent className="w-4 h-4 text-amber-500" />;
};

export default function AdminDashboard() {
    const router = useRouter();
    const { auctions, wonAuctions, addAuction, updateAuction, deleteAuction, endAuctionEarly, extendAuction, resetAuctionBids, deleteBid, theme, toggleTheme, user, bidOptions, setBidOptions, customBadges, addCustomBadge, deleteCustomBadge, updateCustomBadge, users, toggleUserAdmin, deleteUser, defaultDurationValue, defaultDurationUnit, setDefaultDuration } = useStore();

    const [activeTab, setActiveTab] = useState<'overview' | 'listings' | 'users' | 'settings'>('overview');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    // Modal states
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingAuction, setEditingAuction] = useState<Auction | null>(null);
    const [uploadedImages, setUploadedImages] = useState<string[]>([]);

    // Form states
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
    const [location, setLocation] = useState('');
    const [durationValue, setDurationValue] = useState('7');
    const [durationUnit, setDurationUnit] = useState<'hours' | 'days'>('days');
    const [minBidIncrementDisabled, setMinBidIncrementDisabled] = useState(false);
    const [customBidIncrement, setCustomBidIncrement] = useState('');
    const [featured, setFeatured] = useState(false);
    const [hasFreeShipping, setHasFreeShipping] = useState(false);
    const [hasAuthenticityGuarantee, setHasAuthenticityGuarantee] = useState(false);
    const [hasEasyReturns, setHasEasyReturns] = useState(false);
    const [conditionDetails, setConditionDetails] = useState('');
    const [cost, setCost] = useState('');
    const [selectedBadgeIds, setSelectedBadgeIds] = useState<string[]>([]);
    const [newBadgeName, setNewBadgeName] = useState('');
    const [newBadgeIcon, setNewBadgeIcon] = useState('Truck');
    const [newBadgeDescription, setNewBadgeDescription] = useState('');
    const [editingBadgeId, setEditingBadgeId] = useState<string | null>(null);
    const [newBidOptionInput, setNewBidOptionInput] = useState('');
    const [showOperationsModal, setShowOperationsModal] = useState(false);
    const [userSearchQuery, setUserSearchQuery] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [operationsAuctionId, setOperationsAuctionId] = useState<string | null>(null);

    const [customAlert, setCustomAlert] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        isConfirm: boolean;
        onConfirm?: () => void;
        onCancel?: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        isConfirm: false,
    });

    const showAlert = (title: string, message: string) => {
        return new Promise<void>((resolve) => {
            setCustomAlert({
                isOpen: true,
                title,
                message,
                isConfirm: false,
                onConfirm: () => {
                    setCustomAlert(prev => ({ ...prev, isOpen: false }));
                    resolve();
                }
            });
        });
    };

    const showConfirm = (title: string, message: string) => {
        return new Promise<boolean>((resolve) => {
            setCustomAlert({
                isOpen: true,
                title,
                message,
                isConfirm: true,
                onConfirm: () => {
                    setCustomAlert(prev => ({ ...prev, isOpen: false }));
                    resolve(true);
                },
                onCancel: () => {
                    setCustomAlert(prev => ({ ...prev, isOpen: false }));
                    resolve(false);
                }
            });
        });
    };

    if (!user || !user.isAdmin) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl">
                    <ShieldCheck className="w-16 h-16 text-rose-500 mx-auto mb-4 animate-bounce" />
                    <h1 className="text-2xl font-bold text-slate-100 mb-2">Access Restrained</h1>
                    <p className="text-slate-400 mb-6">You must be logged in as an administrator to access this area.</p>
                    <button
                        onClick={() => router.push('/')}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all"
                    >
                        Return to Storefront
                    </button>
                </div>
            </div>
        );
    }



    // Financial Stats
    const activeListings = auctions.filter(a => a.status !== 'ended');
    const soldListings = [...auctions.filter(a => a.status === 'ended'), ...wonAuctions];

    const realizedRevenue = soldListings.reduce((acc, curr) => acc + curr.currentBid, 0);
    const realizedCost = soldListings.reduce((acc, curr) => acc + (curr.cost || 0), 0);
    const realizedProfit = realizedRevenue - realizedCost;
    const realizedMargin = realizedRevenue > 0 ? (realizedProfit / realizedRevenue) * 100 : 0;

    const activeRevenue = activeListings.reduce((acc, curr) => acc + curr.currentBid, 0);
    const activeCost = activeListings.reduce((acc, curr) => acc + (curr.cost || 0), 0);
    const activeProfit = activeRevenue - activeCost;
    const activeMargin = activeRevenue > 0 ? (activeProfit / activeRevenue) * 100 : 0;

    const totalRevenue = realizedRevenue + activeRevenue;
    const totalCost = realizedCost + activeCost;
    const totalProfit = totalRevenue - totalCost;
    const totalMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

    // Category statistics breakdown
    const categoryStats = CATEGORIES.map(cat => {
        const catSold = soldListings.filter(a => a.category === cat.id);
        const catActive = activeListings.filter(a => a.category === cat.id);

        const sRevenue = catSold.reduce((acc, curr) => acc + curr.currentBid, 0);
        const sCost = catSold.reduce((acc, curr) => acc + (curr.cost || 0), 0);
        const sProfit = sRevenue - sCost;

        const aRevenue = catActive.reduce((acc, curr) => acc + curr.currentBid, 0);
        const aCost = catActive.reduce((acc, curr) => acc + (curr.cost || 0), 0);
        const aProfit = aRevenue - aCost;

        const totalCatRevenue = sRevenue + aRevenue;
        const totalCatCost = sCost + aCost;
        const totalCatProfit = totalCatRevenue - totalCatCost;
        const totalCatMargin = totalCatRevenue > 0 ? (totalCatProfit / totalCatRevenue) * 100 : 0;

        return {
            id: cat.id,
            label: cat.label,
            soldCount: catSold.length,
            activeCount: catActive.length,
            realizedRevenue: sRevenue,
            realizedCost: sCost,
            realizedProfit: sProfit,
            activeRevenue: aRevenue,
            activeCost: aCost,
            activeProfit: aProfit,
            totalRevenue: totalCatRevenue,
            totalCost: totalCatCost,
            totalProfit: totalCatProfit,
            margin: totalCatMargin,
        };
    });

    // Filter listings
    const filteredListings = auctions.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleImageFiles = (files: FileList) => {
        Array.from(files).forEach((file) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    setUploadedImages((prev) => [...prev, reader.result as string]);
                }
            };
            reader.readAsDataURL(file);
        });
    };

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const durVal = Number(durationValue) || 7;
        const offsetMs = durationUnit === 'days'
            ? durVal * 24 * 60 * 60 * 1000
            : durVal * 60 * 60 * 1000;

        const finalImages = uploadedImages.length > 0 ? uploadedImages : ['/images/product-watch-1.jpg'];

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
            minBidIncrementDisabled,
            customBidIncrement: customBidIncrement ? Number(customBidIncrement) : undefined,
            images: finalImages,
            location: location || 'Dubai, UAE',
            endTime: new Date(Date.now() + offsetMs),
            featured,
            hasFreeShipping,
            hasAuthenticityGuarantee,
            hasEasyReturns,
            customBadgeIds: selectedBadgeIds,
            conditionDetails: conditionDetails || undefined,
            cost: cost ? Number(cost) : undefined,
        });

        // Reset Form
        setTitle('');
        setDescription('');
        setStartingBid('');
        setReservePrice('');
        setAmazonPrice('');
        setAmazonUrl('');
        setWebsitePrice('');
        setWebsiteUrl('');
        setLocation('');
        setDurationValue(defaultDurationValue.toString());
        setDurationUnit(defaultDurationUnit);
        setMinBidIncrementDisabled(false);
        setCustomBidIncrement('');
        setFeatured(false);
        setHasFreeShipping(false);
        setHasAuthenticityGuarantee(false);
        setHasEasyReturns(false);
        setConditionDetails('');
        setCost('');
        setSelectedBadgeIds([]);
        setUploadedImages([]);
        setShowAddModal(false);
    };

    const handleEditClick = (item: Auction) => {
        setEditingAuction(item);
        setTitle(item.title);
        setCategory(item.category);
        setCondition(item.condition);
        setDescription(item.description);
        setStartingBid(item.startingBid.toString());
        setReservePrice(item.reservePrice?.toString() || '');
        setCost(item.cost?.toString() || '');
        setAmazonPrice(item.amazonPrice?.toString() || '');
        setAmazonUrl(item.amazonUrl || '');
        setWebsitePrice(item.websitePrice?.toString() || '');
        setWebsiteUrl(item.websiteUrl || '');
        setLocation(item.location);
        setMinBidIncrementDisabled(item.minBidIncrementDisabled ?? false);
        setCustomBidIncrement(item.customBidIncrement?.toString() || '');
        setFeatured(item.featured);
        setHasFreeShipping(item.hasFreeShipping ?? false);
        setHasAuthenticityGuarantee(item.hasAuthenticityGuarantee ?? false);
        setHasEasyReturns(item.hasEasyReturns ?? false);
        setConditionDetails(item.conditionDetails || '');
        setSelectedBadgeIds(item.customBadgeIds || []);
        setUploadedImages(item.images);
    };

    const handleUpdateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingAuction) return;

        const finalImages = uploadedImages.length > 0 ? uploadedImages : ['/images/product-watch-1.jpg'];

        updateAuction(editingAuction.id, {
            title,
            category,
            condition,
            description,
            startingBid: Number(startingBid),
            reservePrice: reservePrice ? Number(reservePrice) : undefined,
            amazonPrice: amazonPrice ? Number(amazonPrice) : undefined,
            amazonUrl: amazonUrl || undefined,
            websitePrice: websitePrice ? Number(websitePrice) : undefined,
            websiteUrl: websiteUrl || undefined,
            location,
            minBidIncrementDisabled,
            customBidIncrement: customBidIncrement ? Number(customBidIncrement) : undefined,
            featured,
            hasFreeShipping,
            hasAuthenticityGuarantee,
            hasEasyReturns,
            images: finalImages,
            customBadgeIds: selectedBadgeIds,
            conditionDetails: conditionDetails || undefined,
            cost: cost ? Number(cost) : undefined,
        });

        setEditingAuction(null);
        setTitle('');
        setDescription('');
        setStartingBid('');
        setReservePrice('');
        setAmazonPrice('');
        setAmazonUrl('');
        setWebsitePrice('');
        setWebsiteUrl('');
        setLocation('');
        setMinBidIncrementDisabled(false);
        setCustomBidIncrement('');
        setFeatured(false);
        setHasFreeShipping(false);
        setHasAuthenticityGuarantee(false);
        setHasEasyReturns(false);
        setConditionDetails('');
        setCost('');
        setSelectedBadgeIds([]);
        setUploadedImages([]);
    };

    return (
        <div className="min-h-screen bg-[#07080e] text-slate-100 flex admin-dashboard-container">
            {/* Sidebar - Desktop Layout */}
            <aside className="w-64 bg-[#0c0d16] border-r border-white/[0.06] flex flex-col justify-between flex-shrink-0">
                <div>
                    <div className="p-6 flex items-center gap-3 border-b border-slate-800">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
                            <ShieldCheck className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg leading-tight">BidMaster</h1>
                            <span className="text-xs text-indigo-400 font-semibold tracking-wider uppercase">Admin Panel</span>
                        </div>
                    </div>

                    <nav className="p-4 space-y-1">
                        <button
                            onClick={() => setActiveTab('overview')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'overview'
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                                }`}
                        >
                            <LayoutDashboard className="w-5 h-5" />
                            Overview
                        </button>
                        <button
                            onClick={() => setActiveTab('listings')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'listings'
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                                }`}
                        >
                            <Package className="w-5 h-5" />
                            Manage Listings
                        </button>
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'users'
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                                }`}
                        >
                            <Users className="w-5 h-5" />
                            Manage Users
                        </button>
                        <button
                            onClick={() => setActiveTab('settings')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'settings'
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                                }`}
                        >
                            <Settings className="w-5 h-5" />
                            Settings
                        </button>
                    </nav>
                </div>

                <div className="p-4 border-t border-slate-800 space-y-3">
                    <div className="flex items-center gap-3 px-2">
                        <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500" />
                        <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{user.name}</p>
                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.push('/profile')}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 transition-all"
                    >
                        <ArrowLeftRight className="w-4 h-4" />
                        Switch to Mobile App View
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto p-8 bg-[#07080e]">
                {/* Top Header */}
                <header className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight">
                            {activeTab === 'overview'
                                ? 'Dashboard Overview'
                                : activeTab === 'listings'
                                    ? 'Manage Auction Listings'
                                    : activeTab === 'users'
                                        ? 'Manage User Accounts'
                                        : 'Global Store Settings'}
                        </h2>
                        <p className="text-slate-400 mt-1">Welcome back, {user.name.split(' ')[0]}. Here is your store status.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:bg-slate-850 transition-colors text-slate-400 hover:text-slate-100"
                            title="Toggle theme light/dark"
                        >
                            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                        <button
                            onClick={() => {
                                // Reset form and open add modal
                                setTitle('');
                                setDescription('');
                                setStartingBid('');
                                setReservePrice('');
                                setAmazonPrice('');
                                setAmazonUrl('');
                                setWebsitePrice('');
                                setWebsiteUrl('');
                                setLocation('');
                                setDurationValue(defaultDurationValue.toString());
                                setDurationUnit(defaultDurationUnit);
                                setMinBidIncrementDisabled(false);
                                setCustomBidIncrement('');
                                setHasFreeShipping(false);
                                setHasAuthenticityGuarantee(false);
                                setHasEasyReturns(false);
                                setConditionDetails('');
                                setShowAddModal(true);
                            }}
                            className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/25 transition-all"
                        >
                            <Plus className="w-5 h-5" />
                            Add New Item
                        </button>
                    </div>
                </header>

                {/* TAB 1: OVERVIEW */}
                {activeTab === 'overview' && (
                    <div className="space-y-8 animate-fadeIn">
                        {/* Executive Financial Summary */}
                        <div>
                            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-4">Executive Financial Summary</h3>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                                {/* CARD 1: Realized Results */}
                                <div className="bg-[#0b0c15] border border-white/[0.05] rounded-3xl p-6 relative overflow-hidden shadow-2xl">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -mr-8 -mt-8" />
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Realized Results</span>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-500 uppercase">Sold Auctions</span>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-xs text-slate-450">Net Profit (Realized)</span>
                                        <div className="flex items-baseline gap-2">
                                            <span className={`text-3xl font-black tracking-tight ${realizedProfit >= 0 ? 'text-emerald-450' : 'text-rose-500'}`}>
                                                {realizedProfit >= 0 ? '+' : ''}${realizedProfit.toLocaleString()}
                                            </span>
                                            <span className="text-xs font-bold text-slate-500">USD</span>
                                        </div>
                                    </div>

                                    <div className="h-px bg-slate-800/60 my-5" />

                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                        <div>
                                            <span className="text-slate-505 block mb-1">Revenue</span>
                                            <span className="font-semibold text-slate-200">${realizedRevenue.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-505 block mb-1">Cost</span>
                                            <span className="font-semibold text-slate-200">${realizedCost.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-505 block mb-1">Margin</span>
                                            <span className="font-bold text-emerald-450 inline-flex items-center gap-0.5">
                                                <Percent className="w-3 h-3 text-emerald-450" />
                                                {realizedMargin.toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* CARD 2: Active Projections */}
                                <div className="bg-[#0b0c15] border border-white/[0.05] rounded-3xl p-6 relative overflow-hidden shadow-2xl">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-8 -mt-8" />
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Projections</span>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-500 uppercase">Live Auctions</span>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-xs text-slate-450">Projected Net Profit</span>
                                        <div className="flex items-baseline gap-2">
                                            <span className={`text-3xl font-black tracking-tight ${activeProfit >= 0 ? 'text-indigo-400' : 'text-rose-500'}`}>
                                                {activeProfit >= 0 ? '+' : ''}${activeProfit.toLocaleString()}
                                            </span>
                                            <span className="text-xs font-bold text-slate-500">USD</span>
                                        </div>
                                    </div>

                                    <div className="h-px bg-slate-800/60 my-5" />

                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                        <div>
                                            <span className="text-slate-505 block mb-1">Proj. Rev</span>
                                            <span className="font-semibold text-slate-200">${activeRevenue.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-505 block mb-1">Proj. Cost</span>
                                            <span className="font-semibold text-slate-200">${activeCost.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-505 block mb-1">Est. Margin</span>
                                            <span className="font-bold text-indigo-400 inline-flex items-center gap-0.5">
                                                <Percent className="w-3 h-3 text-indigo-400" />
                                                {activeMargin.toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* CARD 3: Combined Portfolio */}
                                <div className="bg-[#0b0c15] border border-indigo-500/[0.15] rounded-3xl p-6 relative overflow-hidden shadow-2xl ring-1 ring-indigo-500/10">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-8 -mt-8" />
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Portfolio</span>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 uppercase">Combined</span>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-xs text-slate-450">Total Profit (Combined)</span>
                                        <div className="flex items-baseline gap-2">
                                            <span className={`text-3xl font-black tracking-tight ${totalProfit >= 0 ? 'text-indigo-400' : 'text-rose-500'}`}>
                                                {totalProfit >= 0 ? '+' : ''}${totalProfit.toLocaleString()}
                                            </span>
                                            <span className="text-xs font-bold text-slate-500">USD</span>
                                        </div>
                                    </div>

                                    <div className="h-px bg-slate-800/60 my-5" />

                                    <div className="grid grid-cols-3 gap-4 text-xs">
                                        <div>
                                            <span className="text-slate-505 block mb-1">Total Rev</span>
                                            <span className="font-semibold text-slate-200">${totalRevenue.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-505 block mb-1">Total Cost</span>
                                            <span className="font-semibold text-slate-200">${totalCost.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-505 block mb-1">Total Margin</span>
                                            <span className="font-bold text-indigo-400 inline-flex items-center gap-0.5">
                                                <Percent className="w-3 h-3 text-indigo-400" />
                                                {totalMargin.toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Category Performance Breakdown */}
                        <div>
                            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-4">Profitability by Category</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {categoryStats.map(cat => {
                                    const hasSales = cat.totalRevenue > 0;
                                    return (
                                        <div key={cat.id} className="bg-[#0c0d16] border border-white/[0.04] p-5 rounded-2xl space-y-3 shadow-md hover:border-white/[0.08] transition-all">
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-sm text-slate-200 truncate">{cat.label}</span>
                                                <span className="text-[10px] text-slate-500 font-semibold uppercase">
                                                    {cat.soldCount} Sold • {cat.activeCount} Live
                                                </span>
                                            </div>

                                            {/* Simple progress bar representing profit vs cost */}
                                            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden flex">
                                                {hasSales ? (
                                                    <>
                                                        <div className="h-full bg-slate-700" style={{ width: `${Math.min(100, (cat.realizedCost / Math.max(1, cat.realizedRevenue)) * 100)}%` }} />
                                                        <div className="h-full bg-emerald-550" style={{ width: `${Math.max(0, 100 - (cat.realizedCost / Math.max(1, cat.realizedRevenue)) * 100)}%` }} />
                                                    </>
                                                ) : (
                                                    <div className="h-full bg-slate-800 w-full" />
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                                                <div>
                                                    <span className="text-slate-500 block">Revenue</span>
                                                    <span className="font-semibold text-slate-300">${cat.totalRevenue.toLocaleString()}</span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-500 block">Profit</span>
                                                    <span className={`font-bold ${cat.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                                                        ${cat.totalProfit.toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Financial Ledger & Control */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Financial Ledger & Auction Controls</h3>
                                <span className="text-xs text-slate-500 font-medium">All database listings & financial margins</span>
                            </div>

                            <div className="bg-[#0b0c15] border border-white/[0.05] rounded-3xl overflow-hidden shadow-2xl">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-900/40 border-b border-slate-800 text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                                                <th className="p-4">Item Details</th>
                                                <th className="p-4">Status</th>
                                                <th className="p-4">Current/Final Bid</th>
                                                <th className="p-4">Acquisition Cost</th>
                                                <th className="p-4">Net Profit</th>
                                                <th className="p-4">Margin</th>
                                                <th className="p-4 text-center">Controls</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-850 text-xs">
                                            {[...auctions, ...wonAuctions].map((item) => {
                                                const itemCost = item.cost || 0;
                                                const itemProfit = item.currentBid - itemCost;
                                                const itemMargin = item.currentBid > 0 ? (itemProfit / item.currentBid) * 100 : 0;

                                                return (
                                                    <tr key={item.id} className="hover:bg-slate-900/10 group transition-colors">
                                                        <td className="p-4 flex items-center gap-3">
                                                            <img src={item.images[0]} alt={item.title} className="w-10 h-10 rounded-xl object-cover" />
                                                            <div className="min-w-0">
                                                                <span className="font-semibold block truncate max-w-[200px] text-slate-100">{item.title}</span>
                                                                <span className="text-[10px] text-slate-500 font-medium capitalize mt-0.5 block">{item.category} • {item.condition.replace('_', ' ')}</span>
                                                            </div>
                                                        </td>
                                                        <td className="p-4">
                                                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide uppercase ${item.status === 'ended'
                                                                    ? 'bg-slate-800 text-slate-400'
                                                                    : item.status === 'ending_soon'
                                                                        ? 'bg-amber-500/10 text-amber-500 animate-pulse'
                                                                        : 'bg-emerald-550/10 text-emerald-450'
                                                                }`}>
                                                                {item.status.replace('_', ' ')}
                                                            </span>
                                                        </td>
                                                        <td className="p-4 text-slate-200 font-semibold">${item.currentBid.toLocaleString()}</td>
                                                        <td className="p-4 text-slate-400">${itemCost ? itemCost.toLocaleString() : '—'}</td>
                                                        <td className={`p-4 font-bold ${itemProfit >= 0 ? 'text-emerald-450' : 'text-rose-500'}`}>
                                                            {itemProfit >= 0 ? '+' : ''}${itemProfit.toLocaleString()}
                                                        </td>
                                                        <td className={`p-4 font-bold ${itemProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                            {itemMargin.toFixed(0)}%
                                                        </td>
                                                        <td className="p-4">
                                                            <div className="flex items-center justify-center gap-2">
                                                                <button
                                                                    onClick={() => {
                                                                        setOperationsAuctionId(item.id);
                                                                        setShowOperationsModal(true);
                                                                    }}
                                                                    className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/25 border border-indigo-500/20 rounded-xl text-indigo-400 hover:text-indigo-300 font-bold transition-all text-[11px]"
                                                                    title="Manage Bids & Actions"
                                                                >
                                                                    Operations
                                                                </button>
                                                                <button
                                                                    onClick={() => handleEditClick(item)}
                                                                    className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-750 rounded-xl text-slate-400 hover:text-slate-205 transition-all"
                                                                    title="Edit Item details"
                                                                >
                                                                    <Edit className="w-3.5 h-3.5" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: MANAGE LISTINGS */}
                {activeTab === 'listings' && (
                    <div className="space-y-6">
                        {/* Filters bar */}
                        <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center gap-4">
                            {/* Search */}
                            <div className="relative w-full md:w-80">
                                <Search className="w-5 h-5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Search listings..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                />
                            </div>

                            {/* Category */}
                            <div className="w-full md:w-56">
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 outline-none focus:border-indigo-650 transition-colors capitalize"
                                >
                                    <option value="all">All Categories</option>
                                    {CATEGORIES.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="text-xs text-slate-500 font-semibold md:ml-auto">
                                Showing {filteredListings.length} of {auctions.length} listings
                            </div>
                        </div>

                        {/* listings table */}
                        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-900/60 border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider font-semibold">
                                            <th className="p-4">Listing Details</th>
                                            <th className="p-4">Category</th>
                                            <th className="p-4">Starting Bid</th>
                                            <th className="p-4">Current Bid</th>
                                            <th className="p-4">Amazon Ref</th>
                                            <th className="p-4">Brand Website</th>
                                            <th className="p-4 text-center">Featured</th>
                                            <th className="p-4 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-850 text-sm">
                                        {filteredListings.length > 0 ? (
                                            filteredListings.map((item) => (
                                                <tr key={item.id} className="hover:bg-slate-900/20 group transition-colors">
                                                    <td className="p-4 flex items-center gap-3">
                                                        <img src={item.images[0]} alt={item.title} className="w-12 h-12 rounded-xl object-cover" />
                                                        <div className="min-w-0">
                                                            <span className="font-semibold block truncate max-w-[200px] text-slate-100">{item.title}</span>
                                                            <span className="text-xs text-slate-500 font-medium capitalize mt-0.5 block">{item.condition.replace('_', ' ')}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-4 text-slate-300 capitalize">{item.category}</td>
                                                    <td className="p-4 text-slate-300 font-semibold">${item.startingBid.toLocaleString()}</td>
                                                    <td className="p-4 text-indigo-400 font-extrabold">${item.currentBid.toLocaleString()}</td>
                                                    <td className="p-4">
                                                        {item.amazonPrice ? (
                                                            <div className="flex flex-col">
                                                                <span className="font-semibold text-slate-300">${item.amazonPrice.toLocaleString()}</span>
                                                                {item.amazonUrl && (
                                                                    <a href={item.amazonUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-indigo-400 hover:underline inline-flex items-center gap-0.5 mt-0.5">
                                                                        Amazon Link <ExternalLink className="w-2.5 h-2.5" />
                                                                    </a>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-500">—</span>
                                                        )}
                                                    </td>
                                                    <td className="p-4">
                                                        {item.websitePrice ? (
                                                            <div className="flex flex-col">
                                                                <span className="font-semibold text-slate-300">${item.websitePrice.toLocaleString()}</span>
                                                                {item.websiteUrl && (
                                                                    <a href={item.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-indigo-400 hover:underline inline-flex items-center gap-0.5 mt-0.5">
                                                                        Brand Link <ExternalLink className="w-2.5 h-2.5" />
                                                                    </a>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-500">—</span>
                                                        )}
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex justify-center">
                                                            <button
                                                                onClick={() => updateAuction(item.id, { featured: !item.featured })}
                                                                className={`p-2 rounded-xl transition-all ${item.featured
                                                                        ? 'bg-amber-500/10 text-amber-500'
                                                                        : 'bg-slate-900 text-slate-500 hover:text-slate-300'
                                                                    }`}
                                                                title={item.featured ? "Remove from Featured" : "Mark as Featured"}
                                                            >
                                                                <Star className={`w-4 h-4 ${item.featured ? 'fill-amber-500' : ''}`} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button
                                                                onClick={() => handleEditClick(item)}
                                                                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg text-slate-400 hover:text-indigo-400 transition-all"
                                                                title="Edit Listing"
                                                            >
                                                                <Edit className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={async () => {
                                                                    const confirmed = await showConfirm(
                                                                        "Delete Auction",
                                                                        `Are you sure you want to delete "${item.title}"?`
                                                                    );
                                                                    if (confirmed) {
                                                                        deleteAuction(item.id);
                                                                    }
                                                                }}
                                                                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-rose-900/50 rounded-lg text-slate-400 hover:text-rose-450 transition-all"
                                                                title="Delete Listing"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={7} className="p-8 text-center text-slate-500 font-semibold">
                                                    No listings matching search parameters.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: USERS */}
                {activeTab === 'users' && (
                    <div className="space-y-6 animate-fadeIn">
                        {/* Header controls */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950 border border-slate-800 rounded-3xl p-6">
                            <div>
                                <h3 className="text-xl font-bold text-slate-100">Registered Accounts</h3>
                                <p className="text-sm text-slate-400 mt-1">Manage system users, toggle administrative privileges, and review bidder portfolios.</p>
                            </div>
                            <div className="relative w-full sm:w-72">
                                <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search by name or email..."
                                    value={userSearchQuery}
                                    onChange={(e) => setUserSearchQuery(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                />
                            </div>
                        </div>

                        {/* Users grid list */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {users
                                .filter(u =>
                                    u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                                    u.email.toLowerCase().includes(userSearchQuery.toLowerCase())
                                )
                                .map((account) => {
                                    const isCurrent = account.id === user?.id;
                                    return (
                                        <div
                                            key={account.id}
                                            className={`relative overflow-hidden bg-slate-950 border rounded-3xl p-6 transition-all duration-300 ${isCurrent
                                                    ? 'border-indigo-600/50 shadow-lg shadow-indigo-950/20'
                                                    : 'border-slate-800 hover:border-slate-700'
                                                }`}
                                        >
                                            {/* Top profile snippet */}
                                            <div className="flex items-center gap-4">
                                                <img
                                                    src={account.avatar}
                                                    alt={account.name}
                                                    className={`w-14 h-14 rounded-full object-cover ring-2 ${account.isAdmin ? 'ring-amber-500' : 'ring-indigo-600/40'
                                                        }`}
                                                />
                                                <div className="min-w-0">
                                                    <h4 className="font-bold text-slate-100 truncate flex items-center gap-1.5">
                                                        {account.name}
                                                        {account.isAdmin && (
                                                            <span className="px-2 py-0.5 text-[9px] font-extrabold bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20">
                                                                ADMIN
                                                            </span>
                                                        )}
                                                    </h4>
                                                    <p className="text-xs text-slate-400 truncate mt-0.5">{account.email}</p>
                                                    <p className="text-[10px] text-slate-500 mt-1">Joined {new Date(account.memberSince).toLocaleDateString()}</p>
                                                </div>
                                            </div>

                                            {/* Stat summary */}
                                            <div className="grid grid-cols-3 gap-2 mt-6 py-3 px-4 bg-slate-900/50 border border-slate-900 rounded-2xl text-center">
                                                <div>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Bids</p>
                                                    <p className="text-base font-bold text-indigo-400 mt-1">{account.totalBids}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Won</p>
                                                    <p className="text-base font-bold text-emerald-400 mt-1">{account.auctionsWon}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rating</p>
                                                    <p className="text-base font-bold text-amber-400 mt-1">★ {account.rating}</p>
                                                </div>
                                            </div>

                                            {/* Action buttons footer */}
                                            <div className="flex gap-2 mt-6">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleUserAdmin(account.id)}
                                                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${account.isAdmin
                                                            ? 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20 text-amber-500'
                                                            : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                                                        }`}
                                                >
                                                    <ShieldCheck className="w-3.5 h-3.5" />
                                                    {account.isAdmin ? 'Demote Admin' : 'Make Admin'}
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={isCurrent}
                                                    onClick={async () => {
                                                        const confirmed = await showConfirm(
                                                            "Delete User",
                                                            `Are you sure you want to permanently delete user "${account.name}"?`
                                                        );
                                                        if (confirmed) {
                                                            deleteUser(account.id);
                                                        }
                                                    }}
                                                    className={`p-2.5 rounded-xl border transition-all ${isCurrent
                                                            ? 'bg-slate-900/50 border-slate-900 text-slate-650 cursor-not-allowed'
                                                            : 'bg-slate-900 hover:bg-rose-950/20 border-slate-800 hover:border-rose-900/30 text-slate-400 hover:text-rose-450'
                                                        }`}
                                                    title={isCurrent ? "Cannot delete yourself" : "Delete Account"}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}

                            {users.filter(u =>
                                u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                                u.email.toLowerCase().includes(userSearchQuery.toLowerCase())
                            ).length === 0 && (
                                    <div className="col-span-full py-12 text-center text-slate-500 bg-slate-950 border border-slate-800 rounded-3xl">
                                        No registered accounts matching query.
                                    </div>
                                )}
                        </div>
                    </div>
                )}

                {/* TAB 3: SETTINGS */}
                {activeTab === 'settings' && (
                    <div className="max-w-2xl space-y-6">
                        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-6">
                            <div>
                                <h3 className="text-xl font-bold text-slate-100">Bidding Settings</h3>
                                <p className="text-sm text-slate-400 mt-1">Configure user-facing increments and options for the auction room.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-350 block">Quick Bid Shortcut Options</label>
                                    <p className="text-xs text-slate-500">These values will be shown as quick bidding option buttons under the current bid.</p>

                                    {/* Options List */}
                                    <div className="flex flex-wrap gap-2.5 p-3.5 bg-slate-900/40 border border-slate-900 rounded-2xl">
                                        {bidOptions.map((opt) => (
                                            <div
                                                key={opt}
                                                className="group flex items-center gap-1.5 px-3.5 py-2 bg-indigo-950/20 hover:bg-indigo-950/40 border border-indigo-900/30 rounded-xl text-indigo-400 font-bold transition-all text-xs"
                                            >
                                                <span>+${opt.toLocaleString()}</span>
                                                <button
                                                    type="button"
                                                    onClick={async () => {
                                                        if (bidOptions.length <= 1) {
                                                            await showAlert('Shortcut Limit', 'You must maintain at least one bid shortcut option.');
                                                            return;
                                                        }
                                                        setBidOptions(bidOptions.filter(x => x !== opt));
                                                    }}
                                                    className="text-indigo-400/50 hover:text-rose-500 transition-colors p-0.5"
                                                    title="Remove Option"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                        {bidOptions.length === 0 && (
                                            <span className="text-xs text-slate-500">No options defined. Add one below.</span>
                                        )}
                                    </div>
                                </div>

                                {/* Add Option Control */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400">Add New Bid Shortcut ($)</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="number"
                                            placeholder="E.g., 250"
                                            value={newBidOptionInput}
                                            onChange={(e) => setNewBidOptionInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    const val = Math.floor(Number(newBidOptionInput));
                                                    if (isNaN(val) || val <= 0) return;
                                                    if (bidOptions.includes(val)) return;
                                                    setBidOptions([...bidOptions, val].sort((a, b) => a - b));
                                                    setNewBidOptionInput('');
                                                }
                                            }}
                                            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                        />
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                const val = Math.floor(Number(newBidOptionInput));
                                                if (isNaN(val) || val <= 0) {
                                                    await showAlert('Invalid Input', 'Please enter a valid positive increment value.');
                                                    return;
                                                }
                                                if (bidOptions.includes(val)) {
                                                    await showAlert('Duplicate Option', 'This bid increment option already exists.');
                                                    return;
                                                }
                                                setBidOptions([...bidOptions, val].sort((a, b) => a - b));
                                                setNewBidOptionInput('');
                                            }}
                                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center gap-1.5"
                                        >
                                            <Plus className="w-4 h-4" />
                                            Add Increment
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Default Auction Duration Settings */}
                        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-6">
                            <div>
                                <h3 className="text-xl font-bold text-slate-100">Default Auction Duration</h3>
                                <p className="text-sm text-slate-400 mt-1">Configure the default duration automatically pre-filled when creating new listings.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 block">Default Duration</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="number"
                                            min="1"
                                            value={defaultDurationValue}
                                            onChange={(e) => {
                                                const val = Math.max(1, Number(e.target.value) || 1);
                                                setDefaultDuration(val, defaultDurationUnit);
                                            }}
                                            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-indigo-650 transition-colors"
                                        />
                                        <select
                                            value={defaultDurationUnit}
                                            onChange={(e) => setDefaultDuration(defaultDurationValue, e.target.value as 'hours' | 'days')}
                                            className="w-32 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-indigo-650 transition-colors capitalize"
                                        >
                                            <option value="days">Days</option>
                                            <option value="hours">Hours</option>
                                        </select>
                                    </div>
                                    <span className="text-xs text-slate-500 block">
                                        Currently set to: <span className="text-indigo-400 font-semibold">{defaultDurationValue} {defaultDurationUnit}</span>
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-6">
                            <div>
                                <h3 className="text-xl font-bold text-slate-100">Product Badges & Guarantees Options</h3>
                                <p className="text-sm text-slate-400 mt-1">Create and manage the custom badges available to select when listing/editing products (e.g. Free Shipping, 7 Day Return).</p>
                            </div>

                            {/* Add/Edit Badge Form */}
                            <div className="space-y-4 p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                                <h4 className="text-sm font-bold text-slate-300">
                                    {editingBadgeId ? 'Edit Badge Option' : 'Create New Badge Option'}
                                </h4>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-slate-400">Badge Title</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Lifetime Warranty"
                                            value={newBadgeName}
                                            onChange={(e) => setNewBadgeName(e.target.value)}
                                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors text-sm"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-slate-400">Select Icon</label>
                                        <select
                                            value={newBadgeIcon}
                                            onChange={(e) => setNewBadgeIcon(e.target.value)}
                                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 outline-none focus:border-indigo-650 transition-colors text-sm"
                                        >
                                            <option value="Truck">Truck (Shipping / Delivery)</option>
                                            <option value="Shield">Shield (Security / Authenticity)</option>
                                            <option value="RotateCcw">RotateCcw (Returns / Refunds)</option>
                                            <option value="Award">Award (Warranty / Quality)</option>
                                            <option value="Sparkles">Sparkles (Special / Featured)</option>
                                            <option value="AlertCircle">AlertCircle (Important Alert)</option>
                                            <option value="Star">Star (Premium Choice)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400">Badge Description</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Full warranty coverage included with every purchase."
                                        value={newBadgeDescription}
                                        onChange={(e) => setNewBadgeDescription(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors text-sm"
                                    />
                                </div>

                                {editingBadgeId ? (
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                if (!newBadgeName.trim() || !newBadgeDescription.trim()) {
                                                    await showAlert('Incomplete Form', 'Please specify both a badge title and description.');
                                                    return;
                                                }
                                                updateCustomBadge(editingBadgeId, newBadgeName.trim(), newBadgeIcon, newBadgeDescription.trim());
                                                setEditingBadgeId(null);
                                                setNewBadgeName('');
                                                setNewBadgeDescription('');
                                                setNewBadgeIcon('Truck');
                                            }}
                                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-1.5"
                                        >
                                            <Edit className="w-4 h-4" />
                                            Save Changes
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingBadgeId(null);
                                                setNewBadgeName('');
                                                setNewBadgeDescription('');
                                                setNewBadgeIcon('Truck');
                                            }}
                                            className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold rounded-xl transition-all text-sm"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            if (!newBadgeName.trim() || !newBadgeDescription.trim()) {
                                                await showAlert('Incomplete Form', 'Please specify both a badge title and description.');
                                                return;
                                            }
                                            addCustomBadge(newBadgeName.trim(), newBadgeIcon, newBadgeDescription.trim());
                                            setNewBadgeName('');
                                            setNewBadgeDescription('');
                                            setNewBadgeIcon('Truck');
                                        }}
                                        className="w-full py-2.5 bg-emerald-650 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-1.5"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Add Custom Badge Option
                                    </button>
                                )}
                            </div>

                            {/* Badges List */}
                            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                                {customBadges.map((badge) => (
                                    <div key={badge.id} className="flex items-start justify-between p-3.5 bg-slate-900/50 border border-slate-850 rounded-xl gap-4">
                                        <div className="flex gap-2.5 items-start">
                                            <div className="p-2 bg-slate-950/80 border border-slate-800 rounded-lg mt-0.5">
                                                {renderBadgeIcon(badge.icon)}
                                            </div>
                                            <div>
                                                <span className="text-sm font-semibold text-slate-205 block">{badge.name}</span>
                                                <span className="text-xs text-slate-500 block mt-0.5 leading-relaxed">{badge.description}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1 flex-shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingBadgeId(badge.id);
                                                    setNewBadgeName(badge.name);
                                                    setNewBadgeIcon(badge.icon);
                                                    setNewBadgeDescription(badge.description);
                                                }}
                                                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-indigo-400 rounded-lg transition-colors"
                                                title="Edit Badge Option"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => deleteCustomBadge(badge.id)}
                                                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-rose-450 rounded-lg transition-colors"
                                                title="Delete Badge Option"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {customBadges.length === 0 && (
                                    <p className="text-sm text-slate-500 text-center py-4">No custom badges defined yet.</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* CREATE LISTING MODAL */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <PlusCircle className="w-6 h-6 text-indigo-500" />
                                Add Auction Listing
                            </h3>
                            <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-100 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubmit} className="p-6 space-y-6">
                            {/* Title */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300">Product Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="E.g., Rolex Submariner Date 126610LN"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                />
                            </div>

                            {/* Category & Condition */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Category *</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value as CategoryId)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-650 transition-colors capitalize"
                                    >
                                        {CATEGORIES.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Condition *</label>
                                    <select
                                        value={condition}
                                        onChange={(e) => setCondition(e.target.value as Condition)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-650 transition-colors capitalize"
                                    >
                                        {CONDITIONS.map(cond => (
                                            <option key={cond.id} value={cond.id}>{cond.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300">Product Description *</label>
                                <textarea
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Provide comprehensive details about the item's features, packaging, warranty status..."
                                    rows={4}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors resize-none"
                                />
                            </div>

                            {/* Condition Details & Damages */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300 block">Condition & Damage Details (Optional)</label>
                                <span className="text-xs text-slate-500 block -mt-1">Specify any damages, missing parts, or usage details (e.g., "Screen is damaged", "No charger included")</span>
                                <textarea
                                    value={conditionDetails}
                                    onChange={(e) => setConditionDetails(e.target.value)}
                                    placeholder="E.g., Screen is slightly scratched on the top right, charging cable is missing..."
                                    rows={2}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors resize-none"
                                />
                            </div>

                            {/* Product Images Drag & Drop Upload */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300 block">Product Images *</label>
                                <span className="text-xs text-slate-500 block -mt-1">Upload multiple photos via drag & drop or selection.</span>

                                <div
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        if (e.dataTransfer.files) {
                                            handleImageFiles(e.dataTransfer.files);
                                        }
                                    }}
                                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${isDragging
                                            ? 'border-indigo-500 bg-indigo-950/20'
                                            : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950/60'
                                        }`}
                                >
                                    <label htmlFor="file-upload-create" className="cursor-pointer block w-full h-full">
                                        <input
                                            id="file-upload-create"
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                if (e.target.files) {
                                                    handleImageFiles(e.target.files);
                                                }
                                            }}
                                        />
                                        <PlusCircle className="w-10 h-10 text-indigo-500/80 mx-auto mb-2.5 transition-transform hover:scale-110" />
                                        <span className="text-sm font-semibold text-slate-300 block">
                                            Drag & drop images here, or <span className="text-indigo-400 hover:underline">browse</span>
                                        </span>
                                        <span className="text-[11px] text-slate-500 block mt-1">
                                            Supports JPG, PNG, WEBP, GIF
                                        </span>
                                    </label>
                                </div>

                                {/* Uploaded thumbnails grid */}
                                {uploadedImages.length > 0 && (
                                    <div className="grid grid-cols-4 gap-3 mt-4 pt-1">
                                        {uploadedImages.map((imgUrl, index) => (
                                            <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-800 bg-slate-950/80">
                                                <img src={imgUrl} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setUploadedImages((prev) => prev.filter((_, i) => i !== index));
                                                    }}
                                                    className="absolute top-1.5 right-1.5 p-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Base pricing */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Starting Bid ($) *</label>
                                    <input
                                        type="number"
                                        required
                                        value={startingBid}
                                        onChange={(e) => setStartingBid(e.target.value)}
                                        placeholder="7500"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Reserve Price ($)</label>
                                    <input
                                        type="number"
                                        value={reservePrice}
                                        onChange={(e) => setReservePrice(e.target.value)}
                                        placeholder="Optional reserve"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Item Acquisition Cost ($)</label>
                                    <input
                                        type="number"
                                        value={cost}
                                        onChange={(e) => setCost(e.target.value)}
                                        placeholder="E.g., 5000"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Minimum Bid Options */}
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <label className="text-sm font-semibold text-slate-350 block">Disable Minimum Increment Requirement</label>
                                        <span className="text-xs text-slate-500">Allows users to bid any amount greater than the current bid</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setMinBidIncrementDisabled(!minBidIncrementDisabled)}
                                        className={`w-11 h-6 rounded-full transition-all duration-300 relative p-0.5 ${minBidIncrementDisabled ? 'bg-indigo-600' : 'bg-slate-850'
                                            }`}
                                    >
                                        <div
                                            className={`w-5 h-5 rounded-full bg-slate-200 shadow-md transition-transform duration-300 transform ${minBidIncrementDisabled ? 'translate-x-5' : 'translate-x-0'
                                                }`}
                                        />
                                    </button>
                                </div>

                                {!minBidIncrementDisabled && (
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-slate-300">Custom Bid Increment ($)</label>
                                        <input
                                            type="number"
                                            value={customBidIncrement}
                                            onChange={(e) => setCustomBidIncrement(e.target.value)}
                                            placeholder="Leave blank for automatic calculation"
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Comparative Pricing */}
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Outbound Comparison Links</h4>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="space-y-1.5 md:col-span-1">
                                        <label className="text-xs text-slate-400">Amazon Retail Price ($)</label>
                                        <input
                                            type="number"
                                            value={amazonPrice}
                                            onChange={(e) => setAmazonPrice(e.target.value)}
                                            placeholder="Amazon Price"
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
                                        />
                                    </div>
                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-xs text-slate-400">Amazon Listing URL</label>
                                        <input
                                            type="url"
                                            value={amazonUrl}
                                            onChange={(e) => setAmazonUrl(e.target.value)}
                                            placeholder="https://amazon.com/dp/..."
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="space-y-1.5 md:col-span-1">
                                        <label className="text-xs text-slate-400">Official Brand Price ($)</label>
                                        <input
                                            type="number"
                                            value={websitePrice}
                                            onChange={(e) => setWebsitePrice(e.target.value)}
                                            placeholder="Brand Price"
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
                                        />
                                    </div>
                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-xs text-slate-400">Official Brand URL</label>
                                        <input
                                            type="url"
                                            value={websiteUrl}
                                            onChange={(e) => setWebsiteUrl(e.target.value)}
                                            placeholder="https://rolex.com/products/..."
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Guarantees & Custom Badges */}
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider text-left">Guarantees & Custom Badges</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {customBadges.map((badge) => {
                                        const isChecked = selectedBadgeIds.includes(badge.id);
                                        return (
                                            <label key={badge.id} className="flex items-center gap-2.5 cursor-pointer p-2 hover:bg-slate-900 rounded-xl transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedBadgeIds([...selectedBadgeIds, badge.id]);
                                                        } else {
                                                            setSelectedBadgeIds(selectedBadgeIds.filter(id => id !== badge.id));
                                                        }
                                                    }}
                                                    className="rounded border-slate-800 bg-slate-950 text-indigo-650 focus:ring-indigo-650"
                                                />
                                                <span className="text-sm font-semibold text-slate-300">{badge.name}</span>
                                            </label>
                                        );
                                    })}
                                    {customBadges.length === 0 && (
                                        <span className="text-xs text-slate-500 col-span-3">No custom badges defined yet. Go to Settings to create them.</span>
                                    )}
                                </div>
                            </div>

                            {/* Featured Item */}
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
                                <div>
                                    <label className="text-sm font-semibold text-slate-300 block">Mark as Featured Item</label>
                                    <span className="text-xs text-slate-500">Featured items are displayed in the showcase carousel on the Discover tab</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFeatured(!featured)}
                                    className={`w-11 h-6 rounded-full transition-all duration-300 relative p-0.5 ${featured ? 'bg-indigo-600' : 'bg-slate-850'
                                        }`}
                                >
                                    <div
                                        className={`w-5 h-5 rounded-full bg-slate-200 shadow-md transition-transform duration-300 transform ${featured ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                    />
                                </button>
                            </div>

                            {/* Location & Duration */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Auction Location</label>
                                    <input
                                        type="text"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        placeholder="E.g., London, UK"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Auction Duration *</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            value={durationValue}
                                            onChange={(e) => setDurationValue(e.target.value)}
                                            placeholder="e.g. 7"
                                            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                        />
                                        <select
                                            value={durationUnit}
                                            onChange={(e) => setDurationUnit(e.target.value as 'hours' | 'days')}
                                            className="w-32 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-650 transition-colors capitalize"
                                        >
                                            <option value="days">Days</option>
                                            <option value="hours">Hours</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Submit */}
                            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-855">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-5 py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-850 rounded-xl text-sm font-semibold text-slate-300 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-600 rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-650/25 transition-all"
                                >
                                    Publish Listing
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* EDIT LISTING MODAL */}
            {editingAuction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <Edit className="w-6 h-6 text-indigo-550" />
                                Edit Auction Listing
                            </h3>
                            <button onClick={() => setEditingAuction(null)} className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-100 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateSubmit} className="p-6 space-y-6">
                            {/* Title */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300">Product Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                />
                            </div>

                            {/* Category & Condition */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Category *</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value as CategoryId)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-650 transition-colors capitalize"
                                    >
                                        {CATEGORIES.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Condition *</label>
                                    <select
                                        value={condition}
                                        onChange={(e) => setCondition(e.target.value as Condition)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-650 transition-colors capitalize"
                                    >
                                        {CONDITIONS.map(cond => (
                                            <option key={cond.id} value={cond.id}>{cond.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300">Product Description *</label>
                                <textarea
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={4}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors resize-none"
                                />
                            </div>

                            {/* Condition Details & Damages */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300 block">Condition & Damage Details (Optional)</label>
                                <span className="text-xs text-slate-500 block -mt-1">Specify any damages, missing parts, or usage details (e.g., "Screen is damaged", "No charger included")</span>
                                <textarea
                                    value={conditionDetails}
                                    onChange={(e) => setConditionDetails(e.target.value)}
                                    placeholder="E.g., Screen is slightly scratched on the top right, charging cable is missing..."
                                    rows={2}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors resize-none"
                                />
                            </div>

                            {/* Product Images Drag & Drop Upload */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300 block">Product Images *</label>
                                <span className="text-xs text-slate-500 block -mt-1">Upload multiple photos via drag & drop or selection.</span>

                                <div
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        if (e.dataTransfer.files) {
                                            handleImageFiles(e.dataTransfer.files);
                                        }
                                    }}
                                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${isDragging
                                            ? 'border-indigo-500 bg-indigo-950/20'
                                            : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950/60'
                                        }`}
                                >
                                    <label htmlFor="file-upload-edit" className="cursor-pointer block w-full h-full">
                                        <input
                                            id="file-upload-edit"
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                if (e.target.files) {
                                                    handleImageFiles(e.target.files);
                                                }
                                            }}
                                        />
                                        <PlusCircle className="w-10 h-10 text-indigo-550/80 mx-auto mb-2.5 transition-transform hover:scale-110" />
                                        <span className="text-sm font-semibold text-slate-300 block">
                                            Drag & drop images here, or <span className="text-indigo-400 hover:underline">browse</span>
                                        </span>
                                        <span className="text-[11px] text-slate-500 block mt-1">
                                            Supports JPG, PNG, WEBP, GIF
                                        </span>
                                    </label>
                                </div>

                                {/* Uploaded thumbnails grid */}
                                {uploadedImages.length > 0 && (
                                    <div className="grid grid-cols-4 gap-3 mt-4 pt-1">
                                        {uploadedImages.map((imgUrl, index) => (
                                            <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-800 bg-slate-950/80">
                                                <img src={imgUrl} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setUploadedImages((prev) => prev.filter((_, i) => i !== index));
                                                    }}
                                                    className="absolute top-1.5 right-1.5 p-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Base pricing */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Starting Bid ($) *</label>
                                    <input
                                        type="number"
                                        required
                                        value={startingBid}
                                        onChange={(e) => setStartingBid(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-650 transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Reserve Price ($)</label>
                                    <input
                                        type="number"
                                        value={reservePrice}
                                        onChange={(e) => setReservePrice(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-650 transition-colors"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-300">Item Acquisition Cost ($)</label>
                                    <input
                                        type="number"
                                        value={cost}
                                        onChange={(e) => setCost(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-indigo-650 transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Minimum Bid Options */}
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <label className="text-sm font-semibold text-slate-355 block">Disable Minimum Increment Requirement</label>
                                        <span className="text-xs text-slate-500">Allows users to bid any amount greater than the current bid</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setMinBidIncrementDisabled(!minBidIncrementDisabled)}
                                        className={`w-11 h-6 rounded-full transition-all duration-300 relative p-0.5 ${minBidIncrementDisabled ? 'bg-indigo-600' : 'bg-slate-850'
                                            }`}
                                    >
                                        <div
                                            className={`w-5 h-5 rounded-full bg-slate-200 shadow-md transition-transform duration-300 transform ${minBidIncrementDisabled ? 'translate-x-5' : 'translate-x-0'
                                                }`}
                                        />
                                    </button>
                                </div>

                                {!minBidIncrementDisabled && (
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-slate-300">Custom Bid Increment ($)</label>
                                        <input
                                            type="number"
                                            value={customBidIncrement}
                                            onChange={(e) => setCustomBidIncrement(e.target.value)}
                                            placeholder="Leave blank for automatic calculation"
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-650 transition-colors"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Comparative Pricing */}
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Outbound Comparison Links</h4>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="space-y-1.5 md:col-span-1">
                                        <label className="text-xs text-slate-400">Amazon Retail Price ($)</label>
                                        <input
                                            type="number"
                                            value={amazonPrice}
                                            onChange={(e) => setAmazonPrice(e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 outline-none"
                                        />
                                    </div>
                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-xs text-slate-400">Amazon Listing URL</label>
                                        <input
                                            type="url"
                                            value={amazonUrl}
                                            onChange={(e) => setAmazonUrl(e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="space-y-1.5 md:col-span-1">
                                        <label className="text-xs text-slate-400">Official Brand Price ($)</label>
                                        <input
                                            type="number"
                                            value={websitePrice}
                                            onChange={(e) => setWebsitePrice(e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 outline-none"
                                        />
                                    </div>
                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-xs text-slate-400">Official Brand URL</label>
                                        <input
                                            type="url"
                                            value={websiteUrl}
                                            onChange={(e) => setWebsiteUrl(e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Guarantees & Custom Badges */}
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider text-left">Guarantees & Custom Badges</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {customBadges.map((badge) => {
                                        const isChecked = selectedBadgeIds.includes(badge.id);
                                        return (
                                            <label key={badge.id} className="flex items-center gap-2.5 cursor-pointer p-2 hover:bg-slate-900 rounded-xl transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedBadgeIds([...selectedBadgeIds, badge.id]);
                                                        } else {
                                                            setSelectedBadgeIds(selectedBadgeIds.filter(id => id !== badge.id));
                                                        }
                                                    }}
                                                    className="rounded border-slate-800 bg-slate-950 text-indigo-650 focus:ring-indigo-650"
                                                />
                                                <span className="text-sm font-semibold text-slate-300">{badge.name}</span>
                                            </label>
                                        );
                                    })}
                                    {customBadges.length === 0 && (
                                        <span className="text-xs text-slate-500 col-span-3">No custom badges defined yet. Go to Settings to create them.</span>
                                    )}
                                </div>
                            </div>

                            {/* Featured Item */}
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
                                <div>
                                    <label className="text-sm font-semibold text-slate-300 block">Mark as Featured Item</label>
                                    <span className="text-xs text-slate-500">Featured items are displayed in the showcase carousel on the Discover tab</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFeatured(!featured)}
                                    className={`w-11 h-6 rounded-full transition-all duration-300 relative p-0.5 ${featured ? 'bg-indigo-600' : 'bg-slate-850'
                                        }`}
                                >
                                    <div
                                        className={`w-5 h-5 rounded-full bg-slate-200 shadow-md transition-transform duration-300 transform ${featured ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                    />
                                </button>
                            </div>

                            {/* Location */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300">Auction Location</label>
                                <input
                                    type="text"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none"
                                />
                            </div>

                            {/* Submit */}
                            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-850">
                                <button
                                    type="button"
                                    onClick={() => setEditingAuction(null)}
                                    className="px-5 py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-850 rounded-xl text-sm font-semibold text-slate-300 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-600 rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-650/25 transition-all"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* OPERATIONS MODAL */}
            {showOperationsModal && operationsAuctionId && (() => {
                const item = auctions.find(a => a.id === operationsAuctionId) || wonAuctions.find(a => a.id === operationsAuctionId);
                if (!item) return null;

                return (
                    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
                        <div className="bg-[#0c0d16] border border-white/[0.08] w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col my-8">
                            {/* Modal Header */}
                            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-650/10 border border-indigo-500/25 flex items-center justify-center">
                                        <Settings className="w-5 h-5 text-indigo-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-100">Auction Operations Panel</h3>
                                        <p className="text-xs text-slate-400 truncate max-w-[250px] sm:max-w-[500px]">Listing ID: {item.id} • {item.title}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowOperationsModal(false);
                                        setOperationsAuctionId(null);
                                    }}
                                    className="p-2 bg-slate-950 border border-slate-800 rounded-xl hover:bg-slate-850 text-slate-400 hover:text-slate-205 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/20 max-h-[60vh] overflow-y-auto">
                                {/* Left side: Operations */}
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">Operational Status & Actions</h4>
                                        <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 space-y-4">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400">Current Status:</span>
                                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide uppercase ${item.status === 'ended'
                                                        ? 'bg-slate-800 text-slate-400'
                                                        : 'bg-emerald-550/10 text-emerald-450'
                                                    }`}>
                                                    {item.status.toUpperCase()}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400">Current Price:</span>
                                                <span className="font-bold text-slate-200">${item.currentBid.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400">Unique Bidders:</span>
                                                <span className="font-bold text-slate-200">{item.bidderCount}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-slate-400">Acquisition Cost:</span>
                                                <span className="font-bold text-slate-200">${(item.cost || 0).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Fast Adjustments</h4>

                                        <button
                                            onClick={async () => {
                                                if (await showConfirm("End Auction Early", "Are you sure you want to end this auction early?")) {
                                                    endAuctionEarly(item.id);
                                                }
                                            }}
                                            disabled={item.status === 'ended'}
                                            className="w-full flex items-center justify-between p-3.5 bg-rose-950/10 hover:bg-rose-950/20 border border-rose-900/30 hover:border-rose-900/50 disabled:opacity-40 disabled:pointer-events-none rounded-xl text-rose-450 font-bold transition-all text-xs text-left"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Clock className="w-4 h-4" />
                                                <div>
                                                    <span>End Auction Early</span>
                                                    <span className="text-[10px] text-slate-500 block font-normal mt-0.5">Closes the bidding immediately and locks final price</span>
                                                </div>
                                            </div>
                                        </button>

                                        <button
                                            onClick={() => {
                                                extendAuction(item.id, 24);
                                            }}
                                            disabled={item.status === 'ended'}
                                            className="w-full flex items-center justify-between p-3.5 bg-indigo-650/10 hover:bg-indigo-650/20 border border-indigo-500/20 hover:border-indigo-500/40 disabled:opacity-40 disabled:pointer-events-none rounded-xl text-indigo-400 font-bold transition-all text-xs text-left"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Clock className="w-4 h-4" />
                                                <div>
                                                    <span>Extend Time (+24 Hours)</span>
                                                    <span className="text-[10px] text-slate-500 block font-normal mt-0.5">Adds 24 hours to the countdown timer</span>
                                                </div>
                                            </div>
                                        </button>

                                        <button
                                            onClick={async () => {
                                                if (await showConfirm("Reset Bids History", "Are you sure you want to reset all bids for this auction? This will clear the bids ledger and revert the current bid to the starting bid.")) {
                                                    resetAuctionBids(item.id);
                                                }
                                            }}
                                            disabled={item.status === 'ended'}
                                            className="w-full flex items-center justify-between p-3.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 disabled:opacity-40 disabled:pointer-events-none rounded-xl text-slate-300 font-bold transition-all text-xs text-left"
                                        >
                                            <div className="flex items-center gap-3">
                                                <RotateCcw className="w-4 h-4" />
                                                <div>
                                                    <span>Reset Bids History</span>
                                                    <span className="text-[10px] text-slate-500 block font-normal mt-0.5 font-sans">Clears all placed bids, resetting to ${item.startingBid.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                {/* Right side: Bid ledger */}
                                <div className="flex flex-col h-full border-t md:border-t-0 md:border-l border-slate-800/80 md:pl-6 pt-6 md:pt-0">
                                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">Placed Bids History ({item.bids.length})</h4>

                                    <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[40vh] pr-1">
                                        {item.bids.length > 0 ? (
                                            [...item.bids].sort((a, b) => b.amount - a.amount).map((bid) => (
                                                <div key={bid.id} className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex items-center justify-between text-xs">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-slate-200">{bid.bidderName}</span>
                                                            {bid.isHighest && (
                                                                <span className="text-[9px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded font-black tracking-wide uppercase">
                                                                    Highest
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] text-slate-500 mt-1 block">
                                                            {new Date(bid.timestamp).toLocaleString()}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-3">
                                                        <span className="font-extrabold text-indigo-400">${bid.amount.toLocaleString()}</span>
                                                        <button
                                                            onClick={async () => {
                                                                if (await showConfirm("Delete Bid", `Are you sure you want to delete this bid of $${bid.amount} by ${bid.bidderName}?`)) {
                                                                    deleteBid(item.id, bid.id);
                                                                }
                                                            }}
                                                            className="p-1.5 bg-slate-900 hover:bg-rose-950/20 border border-slate-850 hover:border-rose-900/30 rounded-lg text-slate-500 hover:text-rose-500 transition-colors"
                                                            title="Delete particular bid"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-8 text-slate-500 text-xs">
                                                No bids placed on this item yet.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex justify-end">
                                <button
                                    onClick={() => {
                                        setShowOperationsModal(false);
                                        setOperationsAuctionId(null);
                                    }}
                                    className="px-5 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-200 transition-colors"
                                >
                                    Close Operations
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
            {/* CUSTOM POPUP ALERT MODAL */}
            {customAlert.isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
                    <div className={`w-full max-w-md border rounded-3xl p-6 shadow-2xl transition-all transform scale-100 ${theme === 'light'
                            ? 'bg-white border-slate-200 text-slate-800'
                            : 'bg-slate-900 border-slate-800 text-slate-100'
                        }`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`p-2.5 rounded-xl ${customAlert.isConfirm
                                    ? (theme === 'light' ? 'bg-amber-100 text-amber-600' : 'bg-amber-500/10 text-amber-400')
                                    : (theme === 'light' ? 'bg-indigo-100 text-indigo-600' : 'bg-indigo-500/10 text-indigo-400')
                                }`}>
                                {customAlert.isConfirm ? <AlertCircle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                            </div>
                            <h3 className="text-lg font-bold">{customAlert.title}</h3>
                        </div>

                        <p className={`text-sm mb-6 leading-relaxed ${theme === 'light' ? 'text-slate-650' : 'text-slate-400'
                            }`}>
                            {customAlert.message}
                        </p>

                        <div className="flex justify-end gap-3">
                            {customAlert.isConfirm && (
                                <button
                                    type="button"
                                    onClick={customAlert.onCancel}
                                    className={`px-4.5 py-2 rounded-xl text-sm font-semibold transition-colors ${theme === 'light'
                                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                            : 'bg-slate-800 hover:bg-slate-750 text-slate-300'
                                        }`}
                                >
                                    Cancel
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={customAlert.onConfirm}
                                className="px-5 py-2 bg-indigo-650 hover:bg-indigo-600 rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-650/25 transition-all"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
