'use client';
import { TrendingDown, ExternalLink, BadgeCheck } from 'lucide-react';

interface PriceComparisonProps {
  amazonPrice?: number;
  amazonUrl?: string;
  websitePrice?: number;
  websiteUrl?: string;
  currentBid: number;
}

const AmazonIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg viewBox="0 0 16 16" className={`${className} fill-current`} xmlns="http://www.w3.org/2000/svg">
    <path d="M10.813 11.968c.157.083.36.074.5-.05l.005.005a90 90 0 0 1 1.623-1.405c.173-.143.143-.372.006-.563l-.125-.17c-.345-.465-.673-.906-.673-1.791v-3.3l.001-.335c.008-1.265.014-2.421-.933-3.305C10.404.274 9.06 0 8.03 0 6.017 0 3.77.75 3.296 3.24c-.047.264.143.404.316.443l2.054.22c.19-.009.33-.196.366-.387.176-.857.896-1.271 1.703-1.271.435 0 .929.16 1.188.55.264.39.26.91.257 1.376v.432q-.3.033-.621.065c-1.113.114-2.397.246-3.36.67C3.873 5.91 2.94 7.08 2.94 8.798c0 2.2 1.387 3.298 3.168 3.298 1.506 0 2.328-.354 3.489-1.54l.167.246c.274.405.456.675 1.047 1.166ZM6.03 8.431C6.03 6.627 7.647 6.3 9.177 6.3v.57c.001.776.002 1.434-.396 2.133-.336.595-.87.961-1.465.961-.812 0-1.286-.619-1.286-1.533M.435 12.174c2.629 1.603 6.698 4.084 13.183.997.28-.116.475.078.199.431C13.538 13.96 11.312 16 7.57 16 3.832 16 .968 13.446.094 12.386c-.24-.275.036-.4.199-.299z"/>
    <path d="M13.828 11.943c.567-.07 1.468-.027 1.645.204.135.176-.004.966-.233 1.533-.23.563-.572.961-.762 1.115s-.333.094-.23-.137c.105-.23.684-1.663.455-1.963-.213-.278-1.177-.177-1.625-.13l-.09.009q-.142.013-.233.024c-.193.021-.245.027-.274-.032-.074-.209.779-.556 1.347-.623"/>
  </svg>
);

export default function PriceComparison({
  amazonPrice,
  amazonUrl,
  websitePrice,
  websiteUrl,
  currentBid
}: PriceComparisonProps) {
  // Base savings comparison on the Amazon price or website price
  const comparePrice = (amazonPrice && amazonPrice > 0) ? amazonPrice : ((websitePrice && websitePrice > 0) ? websitePrice : 0);
  const savings = comparePrice - currentBid;
  const savingsPercent = comparePrice > 0 ? Math.round((savings / comparePrice) * 100) : 0;

  return (
    <div className="glass-surface rounded-2xl p-4 space-y-3">
      {amazonPrice !== undefined && amazonPrice > 0 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <AmazonIcon className="w-4 h-4 text-[#FF9900]" />
            <span className="text-sm text-white/60">Amazon Price</span>
            {amazonUrl && (
              <a
                href={amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold hover:text-gold-light transition-colors inline-flex items-center gap-0.5"
                title="View on Amazon"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <span className="text-sm text-white/60 line-through">${amazonPrice.toLocaleString()}</span>
        </div>
      )}

      {websitePrice !== undefined && websitePrice > 0 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-white/60">Official Brand Price</span>
            {websiteUrl && (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold hover:text-gold-light transition-colors inline-flex items-center gap-0.5"
                title="View original site"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <span className="text-sm text-white/60 line-through">${websitePrice.toLocaleString()}</span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-base font-semibold text-white">Current Bid</span>
        <span className="text-2xl font-bold text-gold">${currentBid.toLocaleString()}</span>
      </div>

      {comparePrice > 0 && savings > 0 && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-status-green/10 border border-status-green/20">
          <TrendingDown className="w-4 h-4 text-status-green flex-shrink-0" />
          <span className="text-sm text-status-green font-medium">
            Save ${savings.toLocaleString()} ({savingsPercent}%) vs retail/comparison
          </span>
        </div>
      )}

      {comparePrice > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/40">Bid progress</span>
            <span className="text-gold">{Math.round((currentBid / comparePrice) * 100)}% of comparative price</span>
          </div>
          <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-dark to-gold transition-all duration-700"
              style={{ width: `${Math.min(100, Math.max(10, (currentBid / comparePrice) * 100))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
