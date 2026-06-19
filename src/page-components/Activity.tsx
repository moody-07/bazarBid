'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, Trophy, Tag, Bell, CheckCheck } from 'lucide-react';
import { useStore } from '@/store';
import type { Notification } from '@/types';

const ICONS: Record<Notification['type'], { icon: React.ElementType; color: string; bg: string }> = {
    outbid: { icon: TrendingUp, color: 'text-status-red', bg: 'bg-status-red/15' },
    ending_soon: { icon: Clock, color: 'text-status-orange', bg: 'bg-status-orange/15' },
    won: { icon: Trophy, color: 'text-status-green', bg: 'bg-status-green/15' },
    new_listing: { icon: Tag, color: 'text-status-blue', bg: 'bg-status-blue/15' },
    outbid_win: { icon: Trophy, color: 'text-gold', bg: 'bg-gold/15' },
    bid_placed: { icon: CheckCheck, color: 'text-white', bg: 'bg-white/10' },
};

const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
    hidden: { opacity: 0, x: 30 },
    show: { opacity: 1, x: 0, transition: { duration: 0.4 } },
};

function NotificationCard({ notification }: { notification: Notification }) {
    const router = useRouter();
    const { markNotificationRead } = useStore();
    const config = ICONS[notification.type];
    const Icon = config.icon;
    const [now] = useState(() => Date.now());

    const formatTime = (date: Date) => {
        const mins = Math.floor((now - date.getTime()) / (1000 * 60));
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    };

    return (
        <motion.div
            variants={itemVariants}
            onClick={() => {
                markNotificationRead(notification.id);
                if (notification.auctionId) router.push(`/auction/${notification.auctionId}`);
            }}
            className={`relative glass-surface rounded-2xl p-4 flex gap-3 cursor-pointer hover:bg-white/[0.12] transition-colors ${!notification.read ? 'saturation-[1.3]' : 'opacity-70'
                }`}
        >
            {!notification.read && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-gold" />
            )}
            <div className={`w-10 h-10 rounded-full ${config.bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 ${config.color}`} />
            </div>
            <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-white">{notification.title}</h3>
                <p className="text-sm text-white/50 mt-0.5 line-clamp-2">{notification.message}</p>
                <span className="text-xs text-white/30 mt-1 block">{formatTime(notification.timestamp)}</span>
            </div>
        </motion.div>
    );
}

export default function Activity() {
    const { notifications, markNotificationRead, isAuthenticated, authLoading } = useStore();
    const router = useRouter();

    // Show spinner while auth state is resolving (same pattern as Profile/Bids)
    if (authLoading) {
        return (
            <div className="section-padding py-20 text-center space-y-4">
                <div className="w-10 h-10 border-2 border-white/20 border-t-white/70 rounded-full animate-spin mx-auto" />
                <p className="text-sm text-white/40">Loading...</p>
            </div>
        );
    }

    // Unauthenticated — show sign-in gate (same style as Profile/Bids)
    if (!isAuthenticated) {
        return (
            <div className="section-padding py-20 text-center space-y-4">
                <Bell className="w-16 h-16 text-white/10 mx-auto" />
                <h2 className="text-xl font-bold text-white/50">Sign in to view activity</h2>
                <p className="text-sm text-white/30">See your notifications, bids, and auction updates</p>
                <button
                    onClick={() => router.push('/auth')}
                    className="px-6 py-3 bg-gradient-to-r from-gold to-gold-dark text-black font-semibold rounded-2xl transition-all active:scale-95"
                >
                    Get Started
                </button>
            </div>
        );
    }

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="pt-4 pb-8 section-padding space-y-4"
        >
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-white">Activity</h1>
                <button
                    onClick={() => notifications.filter(n => !n.read).forEach(n => markNotificationRead(n.id))}
                    className="text-sm text-gold hover:text-gold-light transition-colors"
                >
                    Mark All Read
                </button>
            </div>

            {notifications.length > 0 ? (
                <div className="space-y-2">
                    {notifications.map((n) => (
                        <NotificationCard key={n.id} notification={n} />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20">
                    <Bell className="w-16 h-16 text-white/10 mb-4" />
                    <h3 className="text-lg font-semibold text-white/50 mb-2">No activity yet</h3>
                    <p className="text-sm text-white/30 text-center">
                        When something happens with your auctions, you&apos;ll see it here
                    </p>
                </div>
            )}
        </motion.div>
    );
}
