'use client';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, Bell, ChevronLeft } from 'lucide-react';
import { useStore } from '@/store';

export default function TopBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { getUnreadCount, openSearchPanel } = useStore();
  const unreadCount = getUnreadCount();

  const showBack = pathname !== '/' && pathname !== '/browse' &&
    pathname !== '/sell' && pathname !== '/activity' &&
    pathname !== '/profile';

  return (
    <header className="absolute top-0 left-0 right-0 z-40 section-padding pt-4 pb-2 bg-transparent">
      <motion.div
        key={pathname}
        initial={{ scaleX: 1, scaleY: 1, y: 0 }}
        animate={{
          scaleX: [1, 1.02, 0.99, 1],
          scaleY: [1, 0.97, 1.01, 1],
          y: [0, 2, 0]
        }}
        transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
        className="navbar-glass rounded-2xl px-4 py-3 flex items-center justify-between"
      >
        {showBack ? (
          <motion.button
            onClick={() => router.back()}
            className="flex items-center gap-1 text-white/70 hover:text-white transition-colors focus:outline-none"
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="text-sm">Back</span>
          </motion.button>
        ) : (
          <motion.div
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Volumetric Glass SVG Logo Mark */}
            <div className="relative w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600/40 to-violet-500/10 border border-white/20 shadow-inner overflow-hidden">
              {/* Backlight reflection */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
              {/* Hammer / Gavel Symbol */}
              <svg viewBox="0 0 24 24" fill="none" className="w-4.5 h-4.5 text-gold drop-shadow-[0_2px_4px_rgba(251,191,36,0.3)]" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 3L21 10M17.5 6.5L13.5 10.5M10.5 7.5L3.5 14.5C2.83333 15.1667 2.83333 16.8333 3.5 17.5C4.16667 18.1667 5.83333 18.1667 6.5 17.5L13.5 10.5M14 6L18 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 21H11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              {/* Highlight flare */}
              <div className="absolute -top-1 -left-1 w-4 h-4 bg-white/30 rounded-full blur-[2px]" />
            </div>
            {/* Logo Text */}
            <span className="text-lg font-extrabold text-gradient-gold tracking-tight font-display">
              BidMaster
            </span>
          </motion.div>
        )}

        <div className="flex items-center gap-1.5">
          <motion.button
            onClick={openSearchPanel}
            className="p-2.5 rounded-xl hover:bg-white/[0.08] transition-colors focus:outline-none"
            whileHover={{ scale: 1.08, rotate: 5 }}
            whileTap={{ scale: 0.92 }}
          >
            <Search className="w-5 h-5 text-white/80" />
          </motion.button>

          <motion.button
            onClick={() => router.push('/activity')}
            className="p-2 rounded-xl hover:bg-white/[0.08] transition-colors relative focus:outline-none"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            animate={pathname === '/activity' ? { rotate: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.5 }}
          >
            <Bell className="w-5 h-5 text-white/70" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-status-red" />
            )}
          </motion.button>
        </div>
      </motion.div>
    </header>
  );
}
