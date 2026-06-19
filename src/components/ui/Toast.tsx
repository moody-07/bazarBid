'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info } from 'lucide-react';
import { useStore } from '@/store';

export default function Toast() {
  const { toast } = useStore();

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-status-green" />,
    error: <XCircle className="w-5 h-5 text-status-red" />,
    info: <Info className="w-5 h-5 text-gold" />,
  };

  const borderColors = {
    success: 'border-status-green/30',
    error: 'border-status-red/30',
    info: 'border-gold/30',
  };

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] glass-surface ${borderColors[toast.type]} border rounded-2xl px-4 py-3 flex items-center gap-3 shadow-glass-lg max-w-[90vw]`}
        >
          {icons[toast.type]}
          <span className="text-sm font-medium text-white">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
