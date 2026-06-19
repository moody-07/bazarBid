export type CategoryId = 'electronics' | 'watches' | 'vehicles' | 'art' | 'collectibles' | 'realestate' | 'jewelry' | 'fashion';
export type Condition = 'new' | 'open_box' | 'used' | 'vintage';
export type AuctionStatus = 'upcoming' | 'live' | 'ending_soon' | 'ended';
export type NotificationType = 'outbid' | 'ending_soon' | 'won' | 'new_listing' | 'outbid_win' | 'bid_placed';

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  auctionCount: number;
}

export interface Bid {
  id: string;
  auctionId: string;
  bidderName: string;
  amount: number;
  timestamp: Date;
  isHighest: boolean;
}

export interface Seller {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  memberSince: Date;
  location: string;
  auctionsCount: number;
}

export interface Auction {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  condition: Condition;
  images: string[];
  video?: string;
  amazonPrice?: number;
  amazonUrl?: string;
  websitePrice?: number;
  websiteUrl?: string;
  reservePrice?: number;
  cost?: number;
  currentBid: number;
  startingBid: number;
  bidIncrement: number;
  minBidIncrementDisabled?: boolean;
  customBidIncrement?: number;
  bids: Bid[];
  bidderCount: number;
  seller: Seller;
  location: string;
  startTime: Date;
  endTime: Date;
  status: AuctionStatus;
  watchCount: number;
  viewCount: number;
  featured: boolean;
  hasFreeShipping?: boolean;
  hasAuthenticityGuarantee?: boolean;
  hasEasyReturns?: boolean;
  conditionDetails?: string;
  customBadgeIds?: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  memberSince: Date;
  location: string;
  rating: number;
  auctionsWon: number;
  totalBids: number;
  watchlist: string[];
  isAdmin?: boolean;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  auctionId?: string;
  read: boolean;
  timestamp: Date;
}

export type TabRoute = '/' | '/bids' | '/sell' | '/activity' | '/profile';

export interface FilterState {
  category: CategoryId | 'all';
  minPrice: number | null;
  maxPrice: number | null;
  condition: Condition | 'all';
  sortBy: 'ending_soon' | 'newest' | 'price_low' | 'price_high' | 'most_bids';
}

export interface CustomBadge {
  id: string;
  name: string;
  icon: string;
  description: string;
}
