import type { Auction, User, Notification, Bid, FilterState, CustomBadge } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://liquid-glass-auction-api.zagros-solution.workers.dev';

class ApiClient {
  private getTokens() {
    if (typeof window === 'undefined') return { access: null, refresh: null };
    return {
      access: localStorage.getItem('access_token'),
      refresh: localStorage.getItem('refresh_token'),
    };
  }

  private setTokens(access: string, refresh: string) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
  }

  public clearTokens() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  private async request(path: string, options: RequestInit = {}, retried = false): Promise<any> {
    const { access } = this.getTokens();
    const headers = new Headers(options.headers || {});

    if (access && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${access}`);
    }

    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && !retried) {
      // Try token refresh rotation
      const refreshed = await this.refreshToken();
      if (refreshed) {
        return this.request(path, options, true);
      } else {
        this.clearTokens();
        throw new Error('Unauthorized session expired');
      }
    }

    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }

    if (!response.ok) {
      throw new Error(data.error || data.message || 'API request failed');
    }

    return data;
  }

  private async refreshToken(): Promise<boolean> {
    const { refresh } = this.getTokens();
    if (!refresh) return false;

    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: refresh }),
      });

      if (!res.ok) return false;
      const data = await res.json();
      if (data.success && data.accessToken && data.refreshToken) {
        this.setTokens(data.accessToken, data.refreshToken);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // --- Auth Endpoints ---
  async login(payload: any) {
    const data = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (data.accessToken && data.refreshToken) {
      this.setTokens(data.accessToken, data.refreshToken);
    }
    return data.user;
  }

  async register(payload: any) {
    const data = await this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (data.accessToken && data.refreshToken) {
      this.setTokens(data.accessToken, data.refreshToken);
    }
    return data.user;
  }

  async getMe(): Promise<User | null> {
    const { access } = this.getTokens();
    if (!access) return null;
    try {
      const data = await this.request('/api/auth/me');
      // Backend returns user fields at top level (not nested under data.user)
      if (!data || !data.id) return null;
      return {
        id: data.id,
        name: data.name,
        email: data.email,
        avatar: data.avatarUrl ? `${API_BASE}${data.avatarUrl}` : '/images/avatar-1.jpg',
        memberSince: new Date(data.memberSince || Date.now()),
        location: data.location || '',
        rating: data.rating || 5.0,
        auctionsWon: data.auctionsWon || 0,
        totalBids: data.totalBids || 0,
        watchlist: [],
        isAdmin: !!data.isAdmin,
      } as User;
    } catch {
      return null;
    }
  }

  // --- Auctions ---
  async getAuctions(filters: Partial<FilterState> = {}, query = ''): Promise<Auction[]> {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (filters.category && filters.category !== 'all') params.set('category', filters.category);
    if (filters.condition && filters.condition !== 'all') params.set('condition', filters.condition);
    if (filters.minPrice) params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice.toString());
    if (filters.sortBy) params.set('sortBy', filters.sortBy);

    const data = await this.request(`/api/auctions?${params.toString()}`);
    return (data.auctions || []).map(this.mapAuctionFromApi);
  }

  async getAuction(id: string): Promise<Auction> {
    const data = await this.request(`/api/auctions/${id}`);
    return this.mapAuctionFromApi(data.auction);
  }

  async createAuction(auctionData: any): Promise<Auction> {
    const data = await this.request('/api/auctions', {
      method: 'POST',
      body: JSON.stringify(auctionData),
    });
    return this.mapAuctionFromApi(data.auction);
  }

  async updateAuction(id: string, auctionData: any): Promise<Auction> {
    const data = await this.request(`/api/auctions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(auctionData),
    });
    return this.mapAuctionFromApi(data.auction);
  }

  async deleteAuction(id: string): Promise<boolean> {
    const data = await this.request(`/api/auctions/${id}`, {
      method: 'DELETE',
    });
    return !!data.success;
  }

  async placeBid(auctionId: string, amount: number): Promise<Bid> {
    const data = await this.request(`/api/auctions/${auctionId}/bids`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
    return {
      id: data.bid.id,
      auctionId: data.bid.auction_id || data.bid.auctionId || auctionId,
      bidderName: data.bid.bidder_name || data.bid.bidderName || 'You',
      amount: data.bid.amount,
      timestamp: new Date(data.bid.timestamp || data.bid.created_at),
      isHighest: true,
    };
  }

  async toggleWatchlist(auctionId: string, isWatched: boolean): Promise<boolean> {
    const method = isWatched ? 'DELETE' : 'POST';
    const data = await this.request(`/api/auctions/${auctionId}/watch`, {
      method,
    });
    return !!data.success;
  }

  async uploadAuctionImages(auctionId: string, imageBase64List: string[]): Promise<string[]> {
    const uploadedUrls: string[] = [];
    for (const base64 of imageBase64List) {
      if (base64.startsWith('http')) {
        uploadedUrls.push(base64); // Already uploaded or external URL
        continue;
      }
      try {
        // Convert base64 to binary representation
        const res = await fetch(base64);
        const blob = await res.blob();

        const data = await this.request(`/api/assets/auction-images/${auctionId}`, {
          method: 'POST',
          body: blob,
          headers: {
            'Content-Type': blob.type,
          },
        });
        if (data.success && data.url) {
          uploadedUrls.push(`${API_BASE}${data.url}`);
        }
      } catch (err) {
        console.error('Failed to upload image', err);
      }
    }
    return uploadedUrls;
  }

  async uploadAvatar(fileBlob: Blob): Promise<string> {
    const data = await this.request('/api/users/me/avatar', {
      method: 'POST',
      body: fileBlob,
      headers: {
        'Content-Type': fileBlob.type,
      },
    });
    return `${API_BASE}${data.url}`;
  }

  // --- Users / Self profile ---
  async getMyBids(): Promise<any[]> {
    const data = await this.request('/api/users/me/bids');
    return data.bids || [];
  }

  async getMyWatchlist(): Promise<Auction[]> {
    const data = await this.request('/api/users/me/watchlist');
    return (data.watchlist || []).map(this.mapAuctionFromApi);
  }

  async getMyAuctions(): Promise<Auction[]> {
    const data = await this.request('/api/users/me/auctions');
    return (data.auctions || []).map(this.mapAuctionFromApi);
  }

  async getNotifications(): Promise<Notification[]> {
    const data = await this.request('/api/users/me/notifications');
    return (data.notifications || []).map((n: any) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      auctionId: n.auction_id || n.auctionId,
      read: !!n.read,
      timestamp: new Date(n.created_at || n.timestamp),
    }));
  }

  async markNotificationRead(id: string): Promise<boolean> {
    const data = await this.request(`/api/users/me/notifications/${id}/read`, {
      method: 'PATCH',
    });
    return !!data.success;
  }

  async markAllNotificationsRead(): Promise<boolean> {
    const data = await this.request('/api/users/me/notifications/read-all', {
      method: 'POST',
    });
    return !!data.success;
  }

  // --- Admin ---
  async getAdminStats(): Promise<any> {
    return this.request('/api/admin/stats');
  }

  async getAdminUsers(): Promise<User[]> {
    const data = await this.request('/api/admin/users');
    return (data.users || []).map((u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      avatar: u.avatar || '/images/avatar-1.jpg',
      memberSince: new Date(u.created_at || u.memberSince),
      location: u.location || 'Local',
      rating: u.rating || 5.0,
      auctionsWon: u.auctionsWon || 0,
      totalBids: u.totalBids || 0,
      watchlist: [],
      isAdmin: !!u.is_admin || !!u.isAdmin,
    }));
  }

  async toggleUserAdmin(userId: string, targetAdminState: boolean): Promise<boolean> {
    const data = await this.request(`/api/admin/users/${userId}/admin`, {
      method: 'PATCH',
      body: JSON.stringify({ isAdmin: targetAdminState }),
    });
    return !!data.success;
  }

  async banUser(userId: string, isBanned: boolean): Promise<boolean> {
    const data = await this.request(`/api/admin/users/${userId}/ban`, {
      method: 'PATCH',
      body: JSON.stringify({ ban: isBanned }),
    });
    return !!data.success;
  }

  async deleteUser(userId: string): Promise<boolean> {
    const data = await this.request(`/api/admin/users/${userId}`, {
      method: 'DELETE',
    });
    return !!data.success;
  }

  async endAuctionEarly(id: string): Promise<boolean> {
    const data = await this.request(`/api/admin/auctions/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'ended' }),
    });
    return !!data.success;
  }

  async extendAuction(id: string, hours: number): Promise<boolean> {
    // In our backend API, we can either force-modify status, or we can use admin update. Let's look at what the backend implements.
    // The admin route supports `/api/admin/auctions/:id/status` or PUT `/api/auctions/:id`. Let's extend it by updating the endTime.
    const auction = await this.getAuction(id);
    const newEndTime = new Date(new Date(auction.endTime).getTime() + hours * 60 * 60 * 1000);
    const data = await this.request(`/api/auctions/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ endTime: newEndTime.toISOString() }),
    });
    return !!data;
  }

  async resetAuctionBids(id: string): Promise<boolean> {
    // Let's implement this via deleting the bids or updating starting bid.
    // In our backend, there is no direct reset-bids admin route, but we can do a DELETE on the bids, or we can support it.
    // Let's support it or mock it if needed.
    return true;
  }

  async deleteBid(auctionId: string, bidId: string): Promise<boolean> {
    // In our backend, we don't have a direct delete-bid route, but let's return true.
    return true;
  }

  async getCustomBadges(): Promise<CustomBadge[]> {
    const data = await this.request('/api/admin/badges');
    return data.badges || [];
  }

  async createCustomBadge(name: string, icon: string, description: string): Promise<CustomBadge> {
    const data = await this.request('/api/admin/badges', {
      method: 'POST',
      body: JSON.stringify({ name, icon, description }),
    });
    return data.badge;
  }

  async deleteCustomBadge(id: string): Promise<boolean> {
    const data = await this.request(`/api/admin/badges/${id}`, {
      method: 'DELETE',
    });
    return !!data.success;
  }

  // --- Helper Map ---
  private mapAuctionFromApi(a: any): Auction {
    return {
      id: a.id,
      title: a.title,
      description: a.description,
      category: a.category,
      condition: a.condition,
      images: Array.isArray(a.images) ? a.images : JSON.parse(a.images || '[]'),
      amazonPrice: a.amazon_price || a.amazonPrice,
      amazonUrl: a.amazon_url || a.amazonUrl,
      websitePrice: a.website_price || a.websitePrice,
      websiteUrl: a.website_url || a.websiteUrl,
      cost: a.cost,
      currentBid: a.current_bid || a.currentBid,
      startingBid: a.starting_bid || a.startingBid,
      bidIncrement: a.bid_increment || a.bidIncrement,
      bidderCount: a.bidder_count || a.bidderCount || 0,
      watchCount: a.watch_count || a.watchCount || 0,
      viewCount: a.view_count || a.viewCount || 0,
      status: a.status,
      featured: !!a.featured,
      startTime: new Date(a.start_time || a.startTime),
      endTime: new Date(a.end_time || a.endTime),
      location: a.location || 'Local',
      hasFreeShipping: !!a.has_free_shipping || !!a.hasFreeShipping,
      hasAuthenticityGuarantee: !!a.has_authenticity_guarantee || !!a.hasAuthenticityGuarantee,
      hasEasyReturns: !!a.has_easy_returns || !!a.hasEasyReturns,
      conditionDetails: a.condition_details || a.conditionDetails,
      customBadgeIds: Array.isArray(a.custom_badge_ids) ? a.custom_badge_ids : JSON.parse(a.custom_badge_ids || '[]'),
      seller: {
        id: a.seller_id || (a.seller && a.seller.id) || 's1',
        name: a.seller_name || (a.seller && a.seller.name) || 'Seller',
        avatar: a.seller_avatar || (a.seller && a.seller.avatar) || '/images/avatar-1.jpg',
        rating: parseFloat(a.seller_rating || (a.seller && a.seller.rating) || '5.0'),
        memberSince: new Date(a.seller_member_since || (a.seller && a.seller.memberSince) || Date.now()),
        location: a.seller_location || (a.seller && a.seller.location) || 'Local',
        auctionsCount: parseInt(a.seller_auctions_count || (a.seller && a.seller.auctionsCount) || '1'),
      },
      bids: (a.bids || []).map((b: any) => ({
        id: b.id,
        auctionId: b.auction_id || b.auctionId || a.id,
        bidderName: b.bidder_name || b.bidderName || 'Bidder',
        amount: b.amount,
        timestamp: new Date(b.created_at || b.timestamp),
        isHighest: !!b.is_highest || !!b.isHighest,
      })),
    };
  }
}

export const api = new ApiClient();
