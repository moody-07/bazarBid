'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Heart, Clock, Eye, Gavel } from 'lucide-react';
import { useStore } from '@/store';
import type { Auction } from '@/types';

interface AuctionCardProps {
  auction: Auction;
  variant?: 'default' | 'compact' | 'horizontal';
  index?: number;
}

export default function AuctionCard({ auction, variant = 'default', index = 0 }: AuctionCardProps) {
  const router = useRouter();
  const { user, toggleWatchlist } = useStore();
  const [imgLoaded, setImgLoaded] = useState(false);
  const isWatched = user?.watchlist.includes(auction.id) ?? false;

  const handleClick = () => {
    router.push(`/auction/${auction.id}`);
  };

  const handleWatch = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWatchlist(auction.id);
  };

  const [timeLeft, setTimeLeft] = useState(auction.endTime.getTime() - Date.now());

  useEffect(() => {
    const remaining = auction.endTime.getTime() - Date.now();
    setTimeLeft(remaining);
    if (remaining <= 0) {
      if (auction.status !== 'ended') {
        setTimeout(() => {
          useStore.getState().updateAuction(auction.id, { status: 'ended' });
        }, 0);
      }
      return;
    }

    const interval = setInterval(() => {
      const curRemaining = auction.endTime.getTime() - Date.now();
      setTimeLeft(curRemaining);
      if (curRemaining <= 0) {
        clearInterval(interval);
        if (auction.status !== 'ended') {
          setTimeout(() => {
            useStore.getState().updateAuction(auction.id, { status: 'ended' });
          }, 0);
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [auction.endTime, auction.id, auction.status]);

  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
  const isEndingSoon = hoursLeft < 24;

  const formatTime = () => {
    if (timeLeft <= 0) return 'Ended';
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hrs = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((timeLeft % (1000 * 60)) / 1000);

    const pad = (num: number) => String(num).padStart(2, '0');

    if (days > 0) {
      return `${days}d ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s left`;
    }
    if (hrs > 0) {
      return `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s left`;
    }
    return `${pad(mins)}m ${pad(secs)}s left`;
  };

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05, duration: 0.4 }}
        onClick={handleClick}
        className="flex-shrink-0 w-[150px] cursor-pointer group"
      >
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-app-elevated">
          <img
            src={auction.images[0]}
            alt={auction.title}
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImgLoaded(true)}
          />
          {!imgLoaded && <div className="absolute inset-0 bg-app-elevated animate-pulse" />}

          <button
            onClick={handleWatch}
            className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-black/40 backdrop-blur-sm hover:bg-black/60 transition-colors"
          >
            <Heart className={`w-3.5 h-3.5 ${isWatched ? 'fill-gold text-gold' : 'text-white'}`} />
          </button>
        </div>

        <div className="mt-2 px-1">
          <h3 className="text-xs font-semibold text-white/90 line-clamp-1 leading-tight group-hover:text-gold transition-colors">
            {auction.title}
          </h3>

          <div className="flex items-center justify-between mt-1">
            <span className="text-sm font-bold text-gold">${auction.currentBid.toLocaleString()}</span>
            <div className="flex items-center gap-0.5">
              <Gavel className="w-3 h-3 text-white/40" />
              <span className="text-[10px] text-white/40">{auction.bids.length}</span>
            </div>
          </div>

          <div className={`inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded-full bg-white/[0.04] text-[10px] ${isEndingSoon ? 'text-status-red bg-status-red/10' : 'text-white/50'}`}>
            <Clock className="w-2.5 h-2.5" />
            <span className="font-medium">{formatTime()}</span>
          </div>
        </div>
      </motion.div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.3 }}
        onClick={handleClick}
        className="flex gap-3 cursor-pointer group p-2 rounded-2xl hover:bg-white/[0.03] transition-colors"
      >
        <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-app-elevated">
          <img src={auction.images[0]} alt={auction.title} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <h3 className="text-sm font-medium text-white line-clamp-1">{auction.title}</h3>
          <p className="text-gold font-semibold mt-0.5">${auction.currentBid.toLocaleString()}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-white/40">{auction.bidderCount} bidders</span>
            <span className="text-[10px] text-white/20">|</span>
            <span className="text-[10px] text-white/40">{auction.bids.length} bids</span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      onClick={handleClick}
      className="cursor-pointer group"
    >
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-app-elevated">
        <img
          src={auction.images[0]}
          alt={auction.title}
          className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImgLoaded(true)}
        />
        {!imgLoaded && <div className="absolute inset-0 bg-app-elevated animate-pulse" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        <button
          onClick={handleWatch}
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-all active:scale-90"
        >
          <motion.div animate={isWatched ? { scale: [1, 1.3, 1] } : {}} transition={{ duration: 0.3 }}>
            <Heart className={`w-4 h-4 ${isWatched ? 'fill-gold text-gold' : 'text-white'}`} />
          </motion.div>
        </button>

        {auction.featured && (
          <div className="absolute top-3 left-3 flex items-center justify-center h-5 px-2 rounded-full bg-gold/90 backdrop-blur-sm">
            <span className="text-[9px] font-bold text-black tracking-wider leading-none">FEATURED</span>
          </div>
        )}

        <div className="absolute bottom-3 right-3 flex items-center justify-center gap-1 h-5 px-2 rounded-full bg-black/40 backdrop-blur-sm">
          <Eye className="w-3 h-3 text-white/60" />
          <span className="text-[10px] text-white/60 leading-none">{auction.viewCount}</span>
        </div>
      </div>

      <div className="mt-2.5 px-0.5">
        <h3 className="text-sm font-medium text-white line-clamp-2 leading-tight group-hover:text-gold-light transition-colors">
          {auction.title}
        </h3>
        <div className="flex items-center justify-between mt-1.5">
          <p className="text-base font-bold text-gold">${auction.currentBid.toLocaleString()}</p>
          <div className="flex items-center gap-1">
            <Gavel className="w-3 h-3 text-white/40" />
            <span className="text-xs text-white/40">{auction.bids.length}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 mt-1">
          <Clock className={`w-3 h-3 ${isEndingSoon ? 'text-status-red' : 'text-white/40'}`} />
          <span className={`text-xs ${isEndingSoon ? 'text-status-red' : 'text-white/40'}`}>
            {formatTime()}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
