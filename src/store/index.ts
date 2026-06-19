import { create } from 'zustand';
import type { Auction, User, Notification, Bid, FilterState, CustomBadge } from '@/types';
import { api } from '@/lib/api';

const NOW = new Date();
const HOURS = (n: number) => n * 60 * 60 * 1000;
const DAYS = (n: number) => n * 24 * 60 * 60 * 1000;

const SELLERS = [
  { id: 's1', name: 'LuxuryTimepieces', avatar: '/images/avatar-1.jpg', rating: 4.9, memberSince: new Date('2021-03-15'), location: 'Dubai, UAE', auctionsCount: 156 },
  { id: 's2', name: 'TechVault', avatar: '/images/avatar-4.jpg', rating: 4.7, memberSince: new Date('2022-01-10'), location: 'Erbil, Iraq', auctionsCount: 89 },
  { id: 's3', name: 'AutoElite', avatar: '/images/avatar-3.jpg', rating: 4.8, memberSince: new Date('2020-07-22'), location: 'Beirut, Lebanon', auctionsCount: 203 },
  { id: 's4', name: 'ArtisanGallery', avatar: '/images/avatar-2.jpg', rating: 5.0, memberSince: new Date('2021-11-05'), location: 'Sulaymaniyah, Iraq', auctionsCount: 67 },
  { id: 's5', name: 'CollectorsHub', avatar: '/images/avatar-5.jpg', rating: 4.6, memberSince: new Date('2023-02-18'), location: 'Amman, Jordan', auctionsCount: 45 },
];

const createBids = (auctionId: string, baseAmount: number, count: number): Bid[] => {
  const names = ['A***R', 'M***D', 'S***N', 'K***H', 'J***L', 'R***A', 'T***M', 'B***K', 'N***S', 'F***I'];
  const bids: Bid[] = [];
  for (let i = 0; i < count; i++) {
    bids.push({
      id: `bid-${auctionId}-${i}`,
      auctionId,
      bidderName: names[i % names.length],
      amount: baseAmount - (count - i) * 50,
      timestamp: new Date(NOW.getTime() - (count - i) * HOURS(2)),
      isHighest: i === count - 1,
    });
  }
  return bids;
};

const MOCK_AUCTIONS: Auction[] = [
  {
    id: 'a1', title: 'Rolex Submariner Date 126610LN', description: 'Brand new 2024 Rolex Submariner Date with black dial and ceramic bezel. Complete set with box, papers, and warranty card. Never worn, all stickers intact. This iconic diver\'s watch features a 41mm Oystersteel case, Caliber 3235 movement with 70-hour power reserve, and 300m water resistance.',
    category: 'watches', condition: 'new', images: ['/images/product-watch-1.jpg', '/images/product-watch-2.jpg', '/images/product-ring.jpg'], amazonPrice: 12400, amazonUrl: 'https://www.amazon.com/s?k=Rolex+Submariner+126610LN', websitePrice: 9850, websiteUrl: 'https://www.rolex.com', cost: 6500, currentBid: 9800, startingBid: 7500, bidIncrement: 100,
    bids: createBids('a1', 9800, 8), bidderCount: 5, seller: SELLERS[0], location: 'Dubai, UAE', startTime: new Date(NOW.getTime() - DAYS(5)), endTime: new Date(NOW.getTime() + HOURS(2)), status: 'ending_soon', watchCount: 234, viewCount: 1890, featured: true,
    hasFreeShipping: true, hasAuthenticityGuarantee: true, hasEasyReturns: true, customBadgeIds: ['cb1', 'cb2', 'cb3']
  },
  {
    id: 'a2', title: 'iPhone 15 Pro Max 256GB Natural Titanium', description: 'Sealed, factory-unlocked iPhone 15 Pro Max in Natural Titanium. 256GB storage. Never opened, original Apple warranty. A17 Pro chip, titanium design, and groundbreaking camera system.',
    category: 'electronics', condition: 'new', images: ['/images/product-iphone.jpg', '/images/product-macbook.jpg', '/images/product-camera.jpg'], amazonPrice: 1149, amazonUrl: 'https://www.amazon.com/s?k=iPhone+15+Pro+Max', websitePrice: 1199, websiteUrl: 'https://www.apple.com', cost: 700, currentBid: 980, startingBid: 800, bidIncrement: 20,
    bids: createBids('a2', 980, 6), bidderCount: 4, seller: SELLERS[1], location: 'Erbil, Iraq', startTime: new Date(NOW.getTime() - DAYS(3)), endTime: new Date(NOW.getTime() + HOURS(8)), status: 'live', watchCount: 156, viewCount: 920, featured: false,
    customBadgeIds: ['cb1', 'cb3']
  },
  {
    id: 'a3', title: 'Porsche 911 GT3 (992) 2023', description: '2023 Porsche 911 GT3 with only 3,200 km. GT Silver Metallic over Black leather/Race-Tex interior. Carbon fiber roof, front axle lift, LED matrix headlights, Bose surround sound. Full service history, under manufacturer warranty.',
    category: 'vehicles', condition: 'used', images: ['/images/product-car.jpg', '/images/product-watch-2.jpg', '/images/product-guitar.jpg'], amazonPrice: 245000, amazonUrl: 'https://www.amazon.com/s?k=Porsche+911+GT3+diecast', websitePrice: 223000, websiteUrl: 'https://www.porsche.com', cost: 160000, currentBid: 198000, startingBid: 180000, bidIncrement: 1000,
    bids: createBids('a3', 198000, 5), bidderCount: 3, seller: SELLERS[2], location: 'Beirut, Lebanon', startTime: new Date(NOW.getTime() - DAYS(7)), endTime: new Date(NOW.getTime() + HOURS(48)), status: 'live', watchCount: 89, viewCount: 2100, featured: true,
    hasAuthenticityGuarantee: true, conditionDetails: 'Minor paint chip on the front bumper. Otherwise in pristine showroom condition.',
    customBadgeIds: ['cb2']
  },
  {
    id: 'a4', title: 'Omega Speedmaster Moonwatch Professional', description: 'Legendary Omega Speedmaster Moonwatch with black dial and hesalite crystal. 42mm stainless steel case, manual-winding Caliber 3861 movement. Includes original box, papers, NATO strap, and velcro strap. Vintage 2022 piece in excellent condition.',
    category: 'watches', condition: 'used', images: ['/images/product-watch-2.jpg'], amazonPrice: 6800, amazonUrl: 'https://www.amazon.com/s?k=Omega+Speedmaster', websitePrice: 7200, websiteUrl: 'https://www.omegawatches.com', cost: 3500, currentBid: 5200, startingBid: 4000, bidIncrement: 100,
    bids: createBids('a4', 5200, 7), bidderCount: 4, seller: SELLERS[0], location: 'Dubai, UAE', startTime: new Date(NOW.getTime() - DAYS(4)), endTime: new Date(NOW.getTime() + HOURS(14)), status: 'live', watchCount: 178, viewCount: 1340, featured: false,
  },
  {
    id: 'a5', title: 'Sony A7 IV Mirrorless Camera Body', description: 'Sony A7 IV full-frame mirrorless camera body. 33MP sensor, 4K 60p video, real-time eye autofocus. Shutter count under 5,000. Includes original box, charger, battery, strap, and receipt. Mint condition, no scratches or marks.',
    category: 'electronics', condition: 'used', images: ['/images/product-camera.jpg'], amazonPrice: 2298, amazonUrl: 'https://www.amazon.com/s?k=Sony+A7+IV', websitePrice: 2498, websiteUrl: 'https://www.sony.com', cost: 1000, currentBid: 1650, startingBid: 1200, bidIncrement: 50,
    bids: createBids('a5', 1650, 9), bidderCount: 6, seller: SELLERS[1], location: 'Erbil, Iraq', startTime: new Date(NOW.getTime() - DAYS(6)), endTime: new Date(NOW.getTime() + HOURS(20)), status: 'live', watchCount: 112, viewCount: 780, featured: false,
  },
  {
    id: 'a6', title: '2.5ct Solitaire Diamond Platinum Ring GIA Certified', description: 'Stunning 2.5 carat round brilliant cut diamond set in platinum. GIA certified: F color, VS1 clarity, Excellent cut. Triple Excellent grading. GIA certificate number included. Appraised value $42,000. Perfect engagement ring or investment piece.',
    category: 'jewelry', condition: 'new', images: ['/images/product-ring.jpg'], amazonPrice: 38500, amazonUrl: 'https://www.amazon.com/s?k=2.5ct+Diamond+Platinum+Ring', websitePrice: 42000, websiteUrl: 'https://www.bluenile.com', cost: 18000, currentBid: 28900, startingBid: 22000, bidIncrement: 500,
    bids: createBids('a6', 28900, 4), bidderCount: 3, seller: SELLERS[3], location: 'Sulaymaniyah, Iraq', startTime: new Date(NOW.getTime() - DAYS(8)), endTime: new Date(NOW.getTime() + HOURS(36)), status: 'live', watchCount: 245, viewCount: 3200, featured: true,
  },
  {
    id: 'a7', title: 'Nike Air Jordan 1 Retro High Chicago (2015)', description: 'Deadstock, never worn Air Jordan 1 Retro High OG Chicago from the 2015 release. Size US 10.5. Original box, tissue paper, and receipt included. One of the most iconic sneaker colorways ever produced. Graded 9.8/10 by sneaker authentication service.',
    category: 'collectibles', condition: 'new', images: ['/images/product-sneakers.jpg'], amazonPrice: 210, amazonUrl: 'https://www.amazon.com/s?k=Air+Jordan+1+Chicago', websitePrice: 160, websiteUrl: 'https://www.nike.com', cost: 800, currentBid: 2200, startingBid: 1500, bidIncrement: 50,
    bids: createBids('a7', 2200, 10), bidderCount: 7, seller: SELLERS[4], location: 'Amman, Jordan', startTime: new Date(NOW.getTime() - DAYS(2)), endTime: new Date(NOW.getTime() + HOURS(4)), status: 'ending_soon', watchCount: 567, viewCount: 4500, featured: false,
  },
  {
    id: 'a8', title: 'Louis Vuitton Neverfull MM Monogram Canvas', description: 'Authentic Louis Vuitton Neverfull MM tote in classic Monogram Canvas. Interior in beige lining. Includes dust bag, original box, and receipt from Dubai Mall boutique. Barely used, excellent condition with no stains, odors, or damage. Date code SD2187.',
    category: 'fashion', condition: 'used', images: ['/images/product-bag.jpg'], amazonPrice: 1850, amazonUrl: 'https://www.amazon.com/s?k=Louis+Vuitton+Neverfull', websitePrice: 2030, websiteUrl: 'https://www.louisvuitton.com', cost: 600, currentBid: 1200, startingBid: 800, bidIncrement: 25,
    bids: createBids('a8', 1200, 8), bidderCount: 5, seller: SELLERS[3], location: 'Sulaymaniyah, Iraq', startTime: new Date(NOW.getTime() - DAYS(5)), endTime: new Date(NOW.getTime() + HOURS(18)), status: 'live', watchCount: 89, viewCount: 650, featured: false,
  },
  {
    id: 'a9', title: '1962 Fender Stratocaster Sunburst (Vintage)', description: 'Original 1962 Fender Stratocaster in 3-tone sunburst finish. All original parts including pickups, frets, and hardware. Brazilian rosewood fingerboard. Clay dot inlays. Neck date pencil marked 10-62. Body date stamped JUN 1962. Includes original hardshell case. Serious collectors piece.',
    category: 'collectibles', condition: 'vintage', images: ['/images/product-guitar.jpg'], amazonPrice: 28000, amazonUrl: 'https://www.amazon.com/s?k=1962+Fender+Stratocaster+reissue', websitePrice: 25000, websiteUrl: 'https://www.fender.com', cost: 15000, currentBid: 28000, startingBid: 20000, bidIncrement: 500,
    bids: createBids('a9', 28000, 6), bidderCount: 4, seller: SELLERS[2], location: 'Beirut, Lebanon', startTime: new Date(NOW.getTime() - DAYS(10)), endTime: new Date(NOW.getTime() + HOURS(72)), status: 'live', watchCount: 134, viewCount: 2800, featured: false,
  },
  {
    id: 'a10', title: 'Chateau Margaux 1982 Premier Cru Classe', description: 'One bottle of legendary Chateau Margaux 1982, 1er Cru Classe from Margaux. Perfect provenance, stored in temperature-controlled cellar since purchase. Level: into neck. Label: very slightly bin-soiled but intact. Capsule: pristine. A Robert Parker 100-point wine and one of the greatest vintages ever produced.',
    category: 'collectibles', condition: 'vintage', images: ['/images/product-wine.jpg'], amazonPrice: 999, amazonUrl: 'https://www.amazon.com/s?k=Chateau+Margaux+1982', websitePrice: 850, websiteUrl: 'https://www.chateau-margaux.com', cost: 450, currentBid: 950, startingBid: 600, bidIncrement: 25,
    bids: createBids('a10', 950, 7), bidderCount: 5, seller: SELLERS[0], location: 'Dubai, UAE', startTime: new Date(NOW.getTime() - DAYS(12)), endTime: new Date(NOW.getTime() + HOURS(56)), status: 'live', watchCount: 78, viewCount: 890, featured: false,
  },
  {
    id: 'a11', title: 'MacBook Pro 16-inch M3 Max 36GB RAM 1TB', description: 'Brand new sealed MacBook Pro 16-inch with M3 Max chip (14-core CPU, 30-core GPU), 36GB unified memory, 1TB SSD storage. Space Black finish. Still sealed in original Apple packaging with full 1-year warranty. Latest model, purchased January 2024.',
    category: 'electronics', condition: 'new', images: ['/images/product-macbook.jpg'], amazonPrice: 3299, amazonUrl: 'https://www.amazon.com/s?k=MacBook+Pro+16+M3+Max', websitePrice: 3499, websiteUrl: 'https://www.apple.com', cost: 2000, currentBid: 2850, startingBid: 2200, bidIncrement: 50,
    bids: createBids('a11', 2850, 8), bidderCount: 5, seller: SELLERS[1], location: 'Erbil, Iraq', startTime: new Date(NOW.getTime() - DAYS(3)), endTime: new Date(NOW.getTime() + HOURS(10)), status: 'live', watchCount: 201, viewCount: 1560, featured: false,
  },
  {
    id: 'a12', title: 'Contemporary Abstract Oil Painting - Blue & Gold', description: 'Large-scale contemporary abstract oil painting on canvas by acclaimed artist. Rich textures of blue, gold, and white create a mesmerizing composition. Gallery-wrapped, ready to hang. 120cm x 150cm. Includes certificate of authenticity. Purchased from Dubai Art Fair 2023.',
    category: 'art', condition: 'new', images: ['/images/product-art.jpg'], amazonPrice: 15000, amazonUrl: 'https://www.amazon.com/s?k=Contemporary+Abstract+Oil+Painting', websitePrice: 18000, websiteUrl: 'https://www.saatchiart.com', cost: 5000, currentBid: 11200, startingBid: 8000, bidIncrement: 200,
    bids: createBids('a12', 11200, 5), bidderCount: 3, seller: SELLERS[3], location: 'Sulaymaniyah, Iraq', startTime: new Date(NOW.getTime() - DAYS(9)), endTime: new Date(NOW.getTime() + HOURS(40)), status: 'live', watchCount: 67, viewCount: 1120, featured: false,
  },
  {
    id: 'a13', title: 'Luxury Penthouse Apartment - Downtown Dubai', description: 'Stunning 3-bedroom penthouse in Downtown Dubai with panoramic Burj Khalifa and fountain views. 4,200 sq ft of living space, floor-to-ceiling windows, Italian marble floors, smart home system. Building amenities include infinity pool, gym, concierge. Freehold ownership.',
    category: 'realestate', condition: 'new', images: ['/images/product-realestate.jpg'], amazonPrice: 4800000, amazonUrl: 'https://www.amazon.com/s?k=Dubai+Real+Estate+Book', websitePrice: 4500000, websiteUrl: 'https://www.emaar.com', cost: 3000000, currentBid: 3850000, startingBid: 3500000, bidIncrement: 25000,
    bids: createBids('a13', 3850000, 4), bidderCount: 2, seller: SELLERS[2], location: 'Dubai, UAE', startTime: new Date(NOW.getTime() - DAYS(14)), endTime: new Date(NOW.getTime() + DAYS(3)), status: 'live', watchCount: 312, viewCount: 5600, featured: true,
  },
];

const WON_AUCTIONS: Auction[] = [
  {
    id: 'w1', title: 'Vintage Omega Seamaster 300 1964', description: 'Beautiful vintage diver', category: 'watches', condition: 'vintage', images: ['/images/product-watch-2.jpg'], amazonPrice: 7999, amazonUrl: 'https://www.amazon.com/s?k=Vintage+Omega+Seamaster', websitePrice: 8500, websiteUrl: 'https://www.omegawatches.com', cost: 2500, currentBid: 4800, startingBid: 3000, bidIncrement: 100,
    bids: createBids('w1', 4800, 6), bidderCount: 4, seller: SELLERS[0], location: 'Dubai, UAE', startTime: new Date(NOW.getTime() - DAYS(20)), endTime: new Date(NOW.getTime() - DAYS(2)), status: 'ended', watchCount: 89, viewCount: 1200, featured: false,
  },
  {
    id: 'w2', title: 'iPad Pro 12.9 M2 Cellular 512GB', description: 'Latest iPad Pro', category: 'electronics', condition: 'new', images: ['/images/product-macbook.jpg'], amazonPrice: 1699, amazonUrl: 'https://www.amazon.com/s?k=iPad+Pro+12.9+M2', websitePrice: 1799, websiteUrl: 'https://www.apple.com', cost: 750, currentBid: 1100, startingBid: 800, bidIncrement: 25,
    bids: createBids('w2', 1100, 8), bidderCount: 5, seller: SELLERS[1], location: 'Erbil, Iraq', startTime: new Date(NOW.getTime() - DAYS(15)), endTime: new Date(NOW.getTime() - DAYS(1)), status: 'ended', watchCount: 45, viewCount: 560, featured: false,
  },
];

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'outbid', title: "You've been outbid!", message: 'Someone placed a higher bid on Rolex Submariner Date 126610LN. The current bid is now $10,200.', auctionId: 'a1', read: false, timestamp: new Date(NOW.getTime() - HOURS(2)) },
  { id: 'n2', type: 'ending_soon', title: 'Auction ending in 2 hours', message: 'Your watched auction "Rolex Submariner Date" is ending soon. Don\'t miss your chance!', auctionId: 'a1', read: false, timestamp: new Date(NOW.getTime() - HOURS(4)) },
  { id: 'n3', type: 'won', title: 'You won an auction!', message: 'Congratulations! You won "Vintage Omega Seamaster 300 1964" for $4,800. Complete your payment to proceed.', auctionId: 'w1', read: false, timestamp: new Date(NOW.getTime() - HOURS(8)) },
  { id: 'n4', type: 'bid_placed', title: 'Bid placed successfully', message: 'Your bid of $9,800 on "Rolex Submariner Date" has been placed. You are currently the highest bidder.', auctionId: 'a1', read: true, timestamp: new Date(NOW.getTime() - HOURS(12)) },
  { id: 'n5', type: 'new_listing', title: 'New featured auction', message: 'A Porsche 911 GT3 (992) 2023 has just been listed. Starting bid $180,000.', auctionId: 'a3', read: true, timestamp: new Date(NOW.getTime() - HOURS(16)) },
  { id: 'n6', type: 'ending_soon', title: 'Auction ending in 4 hours', message: '"Nike Air Jordan 1 Retro High Chicago" is ending soon. Current bid: $2,200.', auctionId: 'a7', read: true, timestamp: new Date(NOW.getTime() - HOURS(20)) },
];

const MOCK_USERS: User[] = [
  {
    id: 'u1', name: 'Ahmad Khalil (Admin)', email: 'ahmad@example.com', avatar: '/images/avatar-1.jpg',
    memberSince: new Date('2023-06-15'), location: 'Erbil, Kurdistan',
    rating: 4.9, auctionsWon: 12, totalBids: 87, watchlist: ['a1', 'a3', 'a6', 'a7'], isAdmin: true,
  },
  {
    id: 'u2', name: 'Dana Rauf', email: 'dana@example.com', avatar: '/images/avatar-2.jpg',
    memberSince: new Date('2023-08-10'), location: 'Sulaymaniyah, Iraq',
    rating: 4.7, auctionsWon: 5, totalBids: 45, watchlist: ['a2', 'a4'], isAdmin: false,
  },
  {
    id: 'u3', name: 'Sarkawt Omer', email: 'sarkawt@example.com', avatar: '/images/avatar-3.jpg',
    memberSince: new Date('2023-09-01'), location: 'Duhok, Iraq',
    rating: 4.5, auctionsWon: 3, totalBids: 29, watchlist: ['a3'], isAdmin: false,
  },
  {
    id: 'u4', name: 'Zainab Ali', email: 'zainab@example.com', avatar: '/images/avatar-4.jpg',
    memberSince: new Date('2023-11-20'), location: 'Baghdad, Iraq',
    rating: 4.8, auctionsWon: 9, totalBids: 64, watchlist: ['a1', 'a5'], isAdmin: false,
  },
  {
    id: 'u5', name: 'Mustafa Hassan', email: 'mustafa@example.com', avatar: '/images/avatar-5.jpg',
    memberSince: new Date('2024-01-05'), location: 'Basra, Iraq',
    rating: 4.6, auctionsWon: 1, totalBids: 12, watchlist: ['a8'], isAdmin: false,
  }
];

const CURRENT_USER: User = MOCK_USERS[0];

interface AppState {
  auctions: Auction[];
  wonAuctions: Auction[];
  user: User | null;
  users: User[];
  notifications: Notification[];
  isAuthenticated: boolean;
  authLoading: boolean;
  activeTab: string;
  selectedAuctionId: string | null;
  filters: FilterState;
  searchQuery: string;
  showSearchPanel: boolean;
  showProfileSubview: boolean;
  showAuthModal: boolean;
  showBidModal: boolean;
  bidModalAuctionId: string | null;
  showFilterPanel: boolean;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  theme: 'dark' | 'light';
  bidOptions: number[];
  setBidOptions: (options: number[]) => void;
  defaultDurationValue: number;
  defaultDurationUnit: 'hours' | 'days';
  setDefaultDuration: (val: number, unit: 'hours' | 'days') => void;
  customBadges: CustomBadge[];
  addCustomBadge: (name: string, icon: string, description: string) => void;
  deleteCustomBadge: (id: string) => void;
  updateCustomBadge: (id: string, name: string, icon: string, description: string) => void;
  toggleUserAdmin: (userId: string) => void;
  deleteUser: (userId: string) => void;
  // Actions
  toggleTheme: () => void;
  toggleAdminMode: () => void;
  setActiveTab: (tab: string) => void;
  selectAuction: (id: string | null) => void;
  toggleWatchlist: (auctionId: string) => void;
  placeBid: (auctionId: string, amount: number) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  setSearchQuery: (query: string) => void;
  openSearchPanel: () => void;
  closeSearchPanel: () => void;
  setShowProfileSubview: (visible: boolean) => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  login: (phone?: string, password?: string, countryCode?: string) => Promise<boolean>;
  register: (username: string, phone: string, password: string, countryCode: string) => Promise<boolean>;
  logout: () => void;
  openBidModal: (auctionId: string) => void;
  closeBidModal: () => void;
  openFilterPanel: () => void;
  closeFilterPanel: () => void;
  markNotificationRead: (id: string) => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
  getAuction: (id: string) => Auction | undefined;
  getFilteredAuctions: () => Auction[];
  getFeaturedAuctions: () => Auction[];
  getLiveAuctions: () => Auction[];
  getEndingSoon: () => Auction[];
  getWatchedAuctions: () => Auction[];
  getUnreadCount: () => number;
  addAuction: (auction: Omit<Auction, 'id' | 'bids' | 'bidderCount' | 'watchCount' | 'viewCount' | 'status' | 'startTime' | 'seller'>) => void;
  updateAuction: (id: string, updatedData: Partial<Auction>) => void;
  deleteAuction: (id: string) => void;
  endAuctionEarly: (id: string) => void;
  extendAuction: (id: string, hours: number) => void;
  resetAuctionBids: (id: string) => void;
  deleteBid: (auctionId: string, bidId: string) => void;
  auctionsLoading: boolean;
  fetchAuctions: () => Promise<void>;
  loadUser: () => Promise<void>;
}

const DEFAULT_FILTERS: FilterState = {
  category: 'all',
  minPrice: null,
  maxPrice: null,
  condition: 'all',
  sortBy: 'ending_soon',
};

export const useStore = create<AppState>((set, get) => ({
  auctions: [],
  wonAuctions: WON_AUCTIONS,
  user: null,
  users: MOCK_USERS,
  notifications: [],
  isAuthenticated: false,
  authLoading: true,
  auctionsLoading: true,
  activeTab: '/',
  selectedAuctionId: null,
  filters: { ...DEFAULT_FILTERS },
  searchQuery: '',
  showSearchPanel: false,
  showProfileSubview: false,
  showAuthModal: false,
  showBidModal: false,
  bidModalAuctionId: null,
  showFilterPanel: false,
  toast: null,
  theme: 'dark',
  bidOptions: [10, 50, 100, 500],
  setBidOptions: (options) => set({ bidOptions: options }),
  defaultDurationValue: 7,
  defaultDurationUnit: 'days',
  setDefaultDuration: (val, unit) => set({ defaultDurationValue: val, defaultDurationUnit: unit }),
  customBadges: [
    { id: 'cb1', name: 'Free Shipping', icon: 'Truck', description: 'Enjoy complimentary express shipping direct to your door.' },
    { id: 'cb2', name: 'Authenticity Guaranteed', icon: 'Shield', description: 'Verified and certified authentic by expert authenticators.' },
    { id: 'cb3', name: '7-Day Refund', icon: 'RotateCcw', description: 'Hassle-free 100% money back refund within 7 days of delivery.' }
  ],
  addCustomBadge: async (name, icon, description) => {
    const { showToast } = get();
    try {
      const badge = await api.createCustomBadge(name, icon, description);
      set(state => ({ customBadges: [...state.customBadges, badge] }));
      showToast('Badge created successfully!', 'success');
    } catch {
      const newBadge = { id: `cb-${Date.now()}`, name, icon, description };
      set(state => ({ customBadges: [...state.customBadges, newBadge] }));
    }
  },
  deleteCustomBadge: async (id) => {
    const { showToast } = get();
    try {
      await api.deleteCustomBadge(id);
      set(state => ({ customBadges: state.customBadges.filter(badge => badge.id !== id) }));
      showToast('Badge deleted successfully!', 'success');
    } catch {
      set(state => ({ customBadges: state.customBadges.filter(badge => badge.id !== id) }));
    }
  },
  updateCustomBadge: (id, name, icon, description) => {
    set(state => ({
      customBadges: state.customBadges.map(badge =>
        badge.id === id ? { ...badge, name, icon, description } : badge
      )
    }));
  },
  toggleUserAdmin: async (userId) => {
    const { users, showToast } = get();
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;
    try {
      await api.toggleUserAdmin(userId, !targetUser.isAdmin);
      const updatedUsers = users.map(u =>
        u.id === userId ? { ...u, isAdmin: !u.isAdmin } : u
      );
      const currentUser = get().user;
      const updatedCurrentUser = currentUser && currentUser.id === userId
        ? { ...currentUser, isAdmin: !currentUser.isAdmin }
        : currentUser;
      set({ users: updatedUsers, user: updatedCurrentUser });
      showToast('User privileges updated!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update privileges', 'error');
    }
  },
  deleteUser: async (userId) => {
    const { users, showToast } = get();
    try {
      await api.deleteUser(userId);
      const updatedUsers = users.filter(u => u.id !== userId);
      set({ users: updatedUsers });
      showToast('User account deleted successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete user', 'error');
    }
  },

  toggleTheme: () => {
    const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
    if (nextTheme === 'light') {
      if (typeof document !== 'undefined') document.documentElement.classList.add('light');
    } else {
      if (typeof document !== 'undefined') document.documentElement.classList.remove('light');
    }
    set({ theme: nextTheme });
  },

  toggleAdminMode: () => {
    const { user } = get();
    if (!user) return;
    const nextAdminState = !user.isAdmin;
    set({
      user: { ...user, isAdmin: nextAdminState, name: nextAdminState ? `${user.name.replace(' (Admin)', '')} (Admin)` : user.name.replace(' (Admin)', '') }
    });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  selectAuction: (id) => set({ selectedAuctionId: id }),

  toggleWatchlist: async (auctionId) => {
    const { user, isAuthenticated, openAuthModal, showToast } = get();
    if (!isAuthenticated || !user) { openAuthModal(); return; }
    const currentWatchlist = user.watchlist || [];
    const isWatched = currentWatchlist.includes(auctionId);
    try {
      await api.toggleWatchlist(auctionId, isWatched);
      const newWatchlist = isWatched
        ? currentWatchlist.filter(id => id !== auctionId)
        : [...currentWatchlist, auctionId];
      set({ user: { ...user, watchlist: newWatchlist } });
      showToast(isWatched ? 'Removed from watchlist' : 'Added to watchlist', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update watchlist', 'error');
    }
  },

  placeBid: async (auctionId, amount) => {
    const { auctions, user, showToast } = get();
    if (!user) return;
    try {
      await api.placeBid(auctionId, amount);
      const updatedAuction = await api.getAuction(auctionId);
      const updatedAuctions = auctions.map(a =>
        a.id === auctionId ? updatedAuction : a
      );
      set({
        auctions: updatedAuctions,
        user: { ...user, totalBids: user.totalBids + 1 }
      });
      showToast(`Bid of $${amount.toLocaleString()} placed!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to place bid', 'error');
    }
  },

  setFilters: (newFilters) => set((state) => ({
    filters: { ...state.filters, ...newFilters },
  })),

  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  openSearchPanel: () => set({ showSearchPanel: true }),
  closeSearchPanel: () => set({ showSearchPanel: false }),

  setShowProfileSubview: (visible: boolean) => set({ showProfileSubview: visible }),

  openAuthModal: () => set({ showAuthModal: true }),
  closeAuthModal: () => set({ showAuthModal: false }),
  
  login: async (phone, password, countryCode = '+964') => {
    const { showToast } = get();
    if (!phone || !password) return false;
    const formattedEmail = `${countryCode.replace('+', '')}${phone}@liquidglass.io`;
    try {
      await api.login({ email: formattedEmail, password });
      await get().loadUser();
      showToast('Logged in successfully!', 'success');
      return true;
    } catch (err: any) {
      showToast(err.message || 'Login failed', 'error');
      throw err;
    }
  },

  register: async (username, phone, password, countryCode = '+964') => {
    const { showToast } = get();
    const formattedEmail = `${countryCode.replace('+', '')}${phone}@liquidglass.io`;
    try {
      await api.register({ name: username, email: formattedEmail, password });
      await get().loadUser();
      showToast('Account registered successfully!', 'success');
      return true;
    } catch (err: any) {
      showToast(err.message || 'Registration failed', 'error');
      throw err;
    }
  },

  logout: () => {
    api.clearTokens();
    set({ isAuthenticated: false, user: null, activeTab: '/' });
  },

  openBidModal: (auctionId) => {
    const { isAuthenticated, openAuthModal } = get();
    if (!isAuthenticated) { openAuthModal(); return; }
    set({ showBidModal: true, bidModalAuctionId: auctionId });
  },
  closeBidModal: () => set({ showBidModal: false, bidModalAuctionId: null }),

  openFilterPanel: () => set({ showFilterPanel: true }),
  closeFilterPanel: () => set({ showFilterPanel: false }),

  markNotificationRead: async (id) => {
    try {
      await api.markNotificationRead(id);
      set((state) => ({
        notifications: state.notifications.map(n =>
          n.id === id ? { ...n, read: true } : n
        ),
      }));
    } catch {}
  },

  showToast: (message, type) => {
    set({ toast: { message, type } });
    setTimeout(() => set({ toast: null }), 3000);
  },
  clearToast: () => set({ toast: null }),

  getAuction: (id) => get().auctions.find(a => a.id === id),

  getFilteredAuctions: () => {
    const { auctions, filters, searchQuery } = get();
    let result = auctions.filter(a => a.status !== 'ended' && a.endTime.getTime() > Date.now());
    if (filters.category !== 'all') {
      result = result.filter(a => a.category === filters.category);
    }
    if (filters.condition !== 'all') {
      result = result.filter(a => a.condition === filters.condition);
    }
    if (filters.minPrice !== null) {
      result = result.filter(a => a.currentBid >= filters.minPrice!);
    }
    if (filters.maxPrice !== null) {
      result = result.filter(a => a.currentBid <= filters.maxPrice!);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }
    switch (filters.sortBy) {
      case 'ending_soon':
        result.sort((a, b) => a.endTime.getTime() - b.endTime.getTime());
        break;
      case 'newest':
        result.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
        break;
      case 'price_low':
        result.sort((a, b) => a.currentBid - b.currentBid);
        break;
      case 'price_high':
        result.sort((a, b) => b.currentBid - a.currentBid);
        break;
      case 'most_bids':
        result.sort((a, b) => b.bids.length - a.bids.length);
        break;
    }
    return result;
  },

  getFeaturedAuctions: () => get().auctions.filter(a => a.featured && a.status !== 'ended' && a.endTime.getTime() > Date.now()),
  getLiveAuctions: () => get().auctions.filter(a => (a.status === 'live' || a.status === 'ending_soon') && a.endTime.getTime() > Date.now()),
  getEndingSoon: () => {
    const now = Date.now();
    return get().auctions.filter(a => {
      const diff = a.endTime.getTime() - now;
      return a.status !== 'ended' && diff > 0 && diff < 24 * 60 * 60 * 1000;
    });
  },
  getWatchedAuctions: () => {
    const { auctions, user } = get();
    if (!user) return [];
    const watchListIds = user.watchlist || [];
    return auctions.filter(a => watchListIds.includes(a.id));
  },
  getUnreadCount: () => get().notifications.filter(n => !n.read).length,

  addAuction: async (newAuctionData) => {
    const { auctions, showToast } = get();
    try {
      const created = await api.createAuction({
        ...newAuctionData,
        images: ['/images/product-watch-1.jpg'],
      });

      let finalImages = newAuctionData.images || [];
      if (finalImages.length > 0) {
        const uploaded = await api.uploadAuctionImages(created.id, finalImages);
        if (uploaded.length > 0) {
          await api.updateAuction(created.id, { images: uploaded });
          created.images = uploaded;
        }
      }

      set({ auctions: [created, ...auctions] });
      showToast('Listing created successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to create listing', 'error');
    }
  },

  updateAuction: async (id, updatedData) => {
    const { auctions, showToast } = get();
    try {
      let finalImages = updatedData.images || [];
      if (finalImages.length > 0 && finalImages.some((img: string) => !img.startsWith('http'))) {
        finalImages = await api.uploadAuctionImages(id, finalImages);
        updatedData.images = finalImages;
      }
      const updated = await api.updateAuction(id, updatedData);
      const updatedAuctions = auctions.map(a =>
        a.id === id ? updated : a
      );
      set({ auctions: updatedAuctions });
      showToast('Listing updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update listing', 'error');
    }
  },

  deleteAuction: async (id) => {
    const { auctions, showToast } = get();
    try {
      await api.deleteAuction(id);
      const updatedAuctions = auctions.filter(a => a.id !== id);
      set({ auctions: updatedAuctions });
      showToast('Listing deleted successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete listing', 'error');
    }
  },

  endAuctionEarly: async (id) => {
    const { auctions, showToast } = get();
    try {
      await api.endAuctionEarly(id);
      const updated = await api.getAuction(id);
      const updatedAuctions = auctions.map(a =>
        a.id === id ? updated : a
      );
      set({ auctions: updatedAuctions });
      showToast('Auction ended early successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to end auction early', 'error');
    }
  },

  extendAuction: async (id, hours) => {
    const { auctions, showToast } = get();
    try {
      await api.extendAuction(id, hours);
      const updated = await api.getAuction(id);
      const updatedAuctions = auctions.map(a =>
        a.id === id ? updated : a
      );
      set({ auctions: updatedAuctions });
      showToast(`Auction extended by ${hours} hours!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to extend auction', 'error');
    }
  },

  resetAuctionBids: (id) => {
    const { auctions, showToast } = get();
    const updatedAuctions = auctions.map(a =>
      a.id === id ? { ...a, bids: [], currentBid: a.startingBid, bidderCount: 0 } : a
    );
    set({ auctions: updatedAuctions });
    showToast('Auction bids reset successfully!', 'success');
  },

  deleteBid: (auctionId, bidId) => {
    const { auctions, showToast } = get();
    const updatedAuctions = auctions.map(a => {
      if (a.id === auctionId) {
        const remainingBids = a.bids.filter(b => b.id !== bidId);
        let nextCurrentBid = a.startingBid;
        if (remainingBids.length > 0) {
          const sorted = [...remainingBids].sort((x, y) => y.amount - x.amount);
          nextCurrentBid = sorted[0].amount;
          remainingBids.forEach(b => {
            b.isHighest = b.id === sorted[0].id;
          });
        }
        const uniqueBidders = new Set(remainingBids.map(b => b.bidderName)).size;
        return {
          ...a,
          bids: remainingBids,
          currentBid: nextCurrentBid,
          bidderCount: uniqueBidders
        };
      }
      return a;
    });
    set({ auctions: updatedAuctions });
    showToast('Bid deleted successfully!', 'success');
  },

  fetchAuctions: async () => {
    set({ auctionsLoading: true });
    try {
      const liveAuctions = await api.getAuctions();
      set({ auctions: liveAuctions, auctionsLoading: false });
    } catch (err) {
      console.error('Failed to fetch auctions from API', err);
      set({ auctionsLoading: false });
    }
  },

  loadUser: async () => {
    set({ authLoading: true });
    try {
      const userProfile = await api.getMe();
      if (userProfile) {
        // Try to load watchlist and notifications, but don't fail auth if these error
        let watchlistIds: string[] = [];
        let notifs: any[] = [];
        try {
          const watchlistAuctions = await api.getMyWatchlist();
          watchlistIds = watchlistAuctions.map(a => a.id);
        } catch {}
        try {
          notifs = await api.getNotifications();
        } catch {}

        const uWithWatch = { ...userProfile, watchlist: watchlistIds };
        set({
          user: uWithWatch,
          isAuthenticated: true,
          notifications: notifs,
          authLoading: false,
        });
      } else {
        set({ user: null, isAuthenticated: false, notifications: [], authLoading: false });
      }
    } catch {
      set({ user: null, isAuthenticated: false, notifications: [], authLoading: false });
    }
  }
}));
