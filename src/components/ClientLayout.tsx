'use client';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import BottomNav from '@/components/layout/BottomNav';
import Toast from '@/components/ui/Toast';
import BidModal from '@/components/modals/BidModal';
import AuthModal from '@/components/modals/AuthModal';
import FilterModal from '@/components/modals/FilterModal';
import SearchPage from '@/page-components/Search';
import { useStore } from '@/store';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { showSearchPanel, fetchAuctions, loadUser } = useStore();

  useEffect(() => {
    fetchAuctions();
    loadUser();
  }, [fetchAuctions, loadUser]);

  const isAdminRoute = pathname.startsWith('/admin');
  const isAuthRoute = pathname === '/auth';
  const showNav = !isAdminRoute && !isAuthRoute;

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#07080e] text-slate-100 font-body">
        {children}
        <Toast />
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col app-bg-gradient font-body overflow-hidden">
      {/* Background ambient effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-950/20 blur-[120px] ambient-glow-1" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-slate-950/20 blur-[100px] ambient-glow-2" />
      </div>

      {/* SVG Liquid Refraction Filter */}
      <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter id="liquid-refraction" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={0.015} numOctaves={3} result="noise" />
            <feColorMatrix type="matrix" in="SourceGraphic" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
            <feColorMatrix type="matrix" in="SourceGraphic" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
            <feColorMatrix type="matrix" in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
            <feDisplacementMap in="red" in2="noise" scale={9} xChannelSelector="R" yChannelSelector="G" result="dispRed" />
            <feDisplacementMap in="green" in2="noise" scale={6} xChannelSelector="R" yChannelSelector="G" result="dispGreen" />
            <feDisplacementMap in="blue" in2="noise" scale={3} xChannelSelector="R" yChannelSelector="G" result="dispBlue" />
            <feComposite in="dispRed" in2="dispGreen" operator="arithmetic" k2={1} k3={1} result="redGreen" />
            <feComposite in="redGreen" in2="dispBlue" operator="arithmetic" k2={1} k3={1} />
          </filter>
          <filter id="heavy-refraction" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={0.02} numOctaves={3} result="noise" />
            <feColorMatrix type="matrix" in="SourceGraphic" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
            <feColorMatrix type="matrix" in="SourceGraphic" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
            <feColorMatrix type="matrix" in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
            <feDisplacementMap in="red" in2="noise" scale={15} xChannelSelector="R" yChannelSelector="G" result="dispRed" />
            <feDisplacementMap in="green" in2="noise" scale={10} xChannelSelector="R" yChannelSelector="G" result="dispGreen" />
            <feDisplacementMap in="blue" in2="noise" scale={5} xChannelSelector="R" yChannelSelector="G" result="dispBlue" />
            <feComposite in="dispRed" in2="dispGreen" operator="arithmetic" k2={1} k3={1} result="redGreen" />
            <feComposite in="redGreen" in2="dispBlue" operator="arithmetic" k2={1} k3={1} />
          </filter>
        </defs>
      </svg>

      <div className={`relative z-10 w-full h-full overflow-hidden ${isAuthRoute ? '' : 'max-w-2xl mx-auto'}`}>
        <main className={`w-full h-full overflow-y-auto ${showNav ? 'pb-28' : ''}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {showNav && <BottomNav />}

        <Toast />
        <BidModal />
        <AuthModal />
        <FilterModal />
        <AnimatePresence>
          {showSearchPanel && <SearchPage />}
        </AnimatePresence>
      </div>
    </div>
  );
}
