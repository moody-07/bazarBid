'use client';
import { useState, useEffect } from 'react';

interface CountdownTimerProps {
  endTime: Date;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
}

export default function CountdownTimer({ endTime, size = 'md', showLabels = true }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isUrgent, setIsUrgent] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const update = () => {
      // Handle date if it's passed as a string or Date object from JSON serialization
      const endMs = endTime instanceof Date ? endTime.getTime() : new Date(endTime).getTime();
      const diff = endMs - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        setIsUrgent(false);
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ days, hours, minutes, seconds });
      setIsUrgent(diff < 15 * 60 * 1000);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  const sizeClasses = {
    sm: {
      box: 'w-10 h-11 text-sm rounded-xl',
      colon: 'text-base mx-0.5',
      label: 'text-[7px]'
    },
    md: {
      box: 'w-12 h-13 text-base rounded-2xl',
      colon: 'text-lg mx-1',
      label: 'text-[9px]'
    },
    lg: {
      box: 'w-16 h-18 text-2xl rounded-3xl',
      colon: 'text-2xl mx-1.5',
      label: 'text-[11px]'
    },
  };

  const cls = sizeClasses[size];
  const pad = (n: number) => String(n).padStart(2, '0');

  // Dynamically hide DAYS if 0 to make it more compact and live-focused
  const showDays = timeLeft.days > 0;

  const segments = [
    ...(showDays ? [{ value: timeLeft.days, label: 'DAYS' }] : []),
    { value: timeLeft.hours, label: 'HRS' },
    { value: timeLeft.minutes, label: 'MIN' },
    { value: timeLeft.seconds, label: 'SEC' },
  ];

  if (!isMounted) {
    return (
      <div className="flex items-center select-none opacity-50">
        <div className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={`${cls.box} flex items-center justify-center font-mono font-bold bg-white/[0.04] backdrop-blur-md text-gold border border-white/[0.08]`}>
              <span>00</span>
            </div>
            {showLabels && <span className={`${cls.label} font-semibold text-white/40 mt-1.5 tracking-widest font-display`}>HRS</span>}
          </div>
          <span className={`${cls.colon} font-bold text-white/20 select-none`} style={{ paddingBottom: showLabels ? '12px' : '0px' }}>:</span>
        </div>
        <div className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={`${cls.box} flex items-center justify-center font-mono font-bold bg-white/[0.04] backdrop-blur-md text-gold border border-white/[0.08]`}>
              <span>00</span>
            </div>
            {showLabels && <span className={`${cls.label} font-semibold text-white/40 mt-1.5 tracking-widest font-display`}>MIN</span>}
          </div>
          <span className={`${cls.colon} font-bold text-white/20 select-none`} style={{ paddingBottom: showLabels ? '12px' : '0px' }}>:</span>
        </div>
        <div className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={`${cls.box} flex items-center justify-center font-mono font-bold bg-white/[0.04] backdrop-blur-md text-gold border border-white/[0.08]`}>
              <span>00</span>
            </div>
            {showLabels && <span className={`${cls.label} font-semibold text-white/40 mt-1.5 tracking-widest font-display`}>SEC</span>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center select-none">
      {segments.map((seg, i) => (
        <div key={seg.label} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`${cls.box} flex items-center justify-center font-mono font-bold transition-all duration-300 relative overflow-hidden
                ${isUrgent
                  ? 'bg-status-red/10 text-status-red border border-status-red/30 shadow-[0_0_12px_rgba(255,59,48,0.2)] animate-countdown-pulse'
                  : 'bg-white/[0.04] backdrop-blur-md text-gold border border-white/[0.08] shadow-[0_4px_16px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.1)] hover:border-gold/30 hover:bg-white/[0.06]'
                }`}
            >
              {/* Premium gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/[0.05] to-transparent pointer-events-none" />
              
              {/* Glowing Digit */}
              <span className={`relative z-10 tracking-normal ${isUrgent ? 'drop-shadow-[0_0_4px_rgba(255,59,48,0.6)]' : 'drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]'}`}>
                {pad(seg.value)}
              </span>
            </div>
            {showLabels && (
              <span className={`${cls.label} font-semibold text-white/40 mt-1.5 tracking-widest font-display`}>
                {seg.label}
              </span>
            )}
          </div>
          {i < segments.length - 1 && (
            <span
              className={`${cls.colon} font-bold text-white/20 select-none animate-pulse`}
              style={{ paddingBottom: showLabels ? '12px' : '0px' }}
            >
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
