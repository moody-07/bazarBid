'use client';
import { motion } from 'framer-motion';
import { Crown, Clock } from 'lucide-react';
import type { Bid } from '@/types';

interface BidHistoryProps {
  bids: Bid[];
  maxDisplay?: number;
}

export default function BidHistory({ bids, maxDisplay = 6 }: BidHistoryProps) {
  const sorted = [...bids].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  const display = sorted.slice(0, maxDisplay);

  const formatTime = (date: Date) => {
    const hours = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="space-y-0">
      {display.map((bid, i) => (
        <motion.div
          key={bid.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className={`flex items-center justify-between py-3 px-1 ${
            i < display.length - 1 ? 'border-b border-white/[0.06]' : ''
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              bid.isHighest ? 'bg-gold/20' : 'bg-white/[0.06]'
            }`}>
              {bid.isHighest ? (
                <Crown className="w-4 h-4 text-gold" />
              ) : (
                <span className="text-xs text-white/40 font-medium">
                  {bid.bidderName.charAt(0)}
                </span>
              )}
            </div>
            <div>
              <p className={`text-sm font-medium ${bid.isHighest ? 'text-gold' : 'text-white'}`}>
                {bid.bidderName}
              </p>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-white/30" />
                <span className="text-xs text-white/30">{formatTime(bid.timestamp)}</span>
              </div>
            </div>
          </div>
          <span className={`text-sm font-bold ${bid.isHighest ? 'text-gold' : 'text-white/80'}`}>
            ${bid.amount.toLocaleString()}
          </span>
        </motion.div>
      ))}
      {bids.length > maxDisplay && (
        <button className="w-full py-3 text-center text-sm text-gold hover:text-gold-light transition-colors">
          Show all {bids.length} bids
        </button>
      )}
    </div>
  );
}
