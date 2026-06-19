'use client';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Compass, Gavel, Bell, User } from 'lucide-react';
import { useStore } from '@/store';

const TABS = [
  { path: '/', label: 'Discover', icon: Compass },
  { path: '/bids', label: 'Bids', icon: Gavel },
  { path: '/activity', label: 'Activity', icon: Bell },
  { path: '/profile', label: 'Profile', icon: User },
];

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { getUnreadCount } = useStore();
  const unreadCount = getUnreadCount();

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <nav className="absolute bottom-4 left-0 right-0 z-50 pb-safe bg-transparent">
      <div className="mx-3 mb-3 relative">
        {/* Static, non-transforming glass background layer to prevent browser compositing issues with backdrop-filter */}
        <div className="absolute inset-0 navbar-glass rounded-3xl shadow-glass-lg pointer-events-none backdrop-blur-[1.5px]" />

        {/* Content layer that performs page transition animations */}
        <motion.div
          key={pathname}
          initial={{ scaleX: 1, scaleY: 1, y: 0 }}
          animate={{
            scaleX: [1, 1.03, 0.98, 1],
            scaleY: [1, 0.95, 1.02, 1],
            y: [0, -3, 0]
          }}
          transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
          className="px-2 py-2 flex items-center justify-around relative z-10"
        >
          {TABS.map((tab) => {
            const active = isActive(tab.path);
            const Icon = tab.icon;

            return (
              <motion.button
                key={tab.path}
                onClick={() => router.push(tab.path)}
                className="relative flex flex-col items-center gap-0.5 py-1 px-3 min-w-[56px] focus:outline-none"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.92, y: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 15 }}
              >
                {active && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 active-tab-glass rounded-xl"
                    transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                  />
                )}
                <motion.div
                  animate={active ? { scale: [1, 1.25, 0.95, 1], y: [0, -3, 1, 0], rotate: [0, -10, 10, 0] } : { scale: 1, y: 0, rotate: 0 }}
                  transition={{ ease: 'easeOut', duration: 0.45 }}
                  className="relative"
                >
                  <Icon className={`w-5 h-5 transition-colors ${active ? 'text-blue-400' : 'text-white/40'}`} />
                  {tab.path === '/activity' && unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 rounded-full bg-status-red text-[9px] font-bold text-white flex items-center justify-center px-1">
                      {unreadCount}
                    </span>
                  )}
                </motion.div>
                <span className={`text-[10px] font-semibold tracking-wide transition-colors ${active ? 'text-blue-400' : 'text-white/40'}`}>
                  {tab.label}
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </nav>
  );
}
