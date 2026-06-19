'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Loader2 } from 'lucide-react';
import { useStore } from '@/store';

export default function BidModal() {
  const { showBidModal, bidModalAuctionId, closeBidModal, getAuction, placeBid, bidOptions } = useStore();
  const auction = bidModalAuctionId ? getAuction(bidModalAuctionId) : null;
  const [bidAmount, setBidAmount] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!auction) return null;

  const minBid = auction.minBidIncrementDisabled 
    ? auction.currentBid + 1 
    : auction.currentBid + (auction.customBidIncrement ?? auction.bidIncrement);
  const increments = bidOptions;
  const isValid = typeof bidAmount === 'number' && bidAmount >= minBid;

  const handleIncrement = (inc: number) => {
    setBidAmount((prev) => {
      const base = typeof prev === 'number' && prev > 0 ? prev : auction.currentBid;
      return base + inc;
    });
  };

  const handleSubmit = async () => {
    if (!isValid || !bidModalAuctionId) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    placeBid(bidModalAuctionId, bidAmount as number);
    setLoading(false);
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setBidAmount('');
      closeBidModal();
    }, 1500);
  };

  const handleClose = () => {
    setBidAmount('');
    setSuccess(false);
    setLoading(false);
    closeBidModal();
  };

  return (
    <AnimatePresence>
      {showBidModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-end justify-center"
          onClick={handleClose}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg glass-surface rounded-t-3xl p-6 space-y-5"
          >
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto" />

            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Place Your Bid</h2>
              <button onClick={handleClose} className="p-2 rounded-full hover:bg-white/[0.08]">
                <X className="w-5 h-5 text-white/60" />
              </button>
            </div>

            {success ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center gap-3 py-8"
              >
                <div className="w-16 h-16 rounded-full bg-status-green/20 flex items-center justify-center">
                  <Check className="w-8 h-8 text-status-green" />
                </div>
                <p className="text-lg font-semibold text-status-green">Bid Placed!</p>
                <p className="text-sm text-white/60">You are now the highest bidder</p>
              </motion.div>
            ) : (
              <>
                <div className="text-center space-y-1">
                  <p className="text-sm text-white/50">Current highest bid</p>
                  <p className="text-3xl font-bold text-gold">${auction.currentBid.toLocaleString()}</p>
                </div>

                <div className="space-y-3">
                  <label className="text-sm text-white/60">Your bid (min ${minBid.toLocaleString()})</label>
                  <div className="glass-surface rounded-xl flex items-center px-4 focus-within:ring-2 focus-within:ring-gold/30 transition-all">
                    <span className="text-gold font-bold text-lg mr-1">$</span>
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value ? Number(e.target.value) : '')}
                      placeholder={String(minBid)}
                      className="flex-1 bg-transparent py-4 text-lg font-bold text-white placeholder:text-white/20 outline-none"
                      min={minBid}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  {increments.map((inc) => (
                    <button
                      key={inc}
                      onClick={() => handleIncrement(inc)}
                      className="flex-1 py-2.5 rounded-xl glass-surface text-sm font-medium text-gold hover:bg-gold/10 transition-colors"
                    >
                      +${inc}
                    </button>
                  ))}
                </div>

                {typeof bidAmount === 'number' && bidAmount > 0 && (
                  <div className="text-center text-sm text-white/60">
                    Your bid: <span className="text-gold font-semibold">${bidAmount.toLocaleString()}</span>
                    {isValid && (
                      <span className="text-status-green ml-2">
                        (+${(bidAmount - auction.currentBid).toLocaleString()})
                      </span>
                    )}
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={!isValid || loading}
                  className={`w-full py-4 rounded-2xl font-semibold text-base transition-all ${
                    isValid && !loading
                      ? 'bg-gradient-to-r from-gold to-gold-dark text-black hover:shadow-gold-glow'
                      : 'bg-white/[0.06] text-white/30 cursor-not-allowed'
                  }`}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    'Confirm Bid'
                  )}
                </button>

                <button
                  onClick={handleClose}
                  className="w-full py-3 text-sm text-white/50 hover:text-white transition-colors"
                >
                  Cancel
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
