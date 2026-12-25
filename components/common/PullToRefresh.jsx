'use client';

import { useRef, useState } from 'react';
import { RefreshCw, ArrowDown } from 'lucide-react';

const THRESHOLD = 56;
const MAX_PULL = 88;

export default function PullToRefresh({ onRefresh, isRefreshing, children, className = '' }) {
  const containerRef = useRef(null);
  const startYRef = useRef(0);
  const pullingRef = useRef(false);
  const [pullDist, setPullDist] = useState(0);

  const handleTouchStart = (e) => {
    if (isRefreshing) return;
    const el = containerRef.current;
    if (!el || el.scrollTop > 0) return;
    if (e.touches.length !== 1) return;
    startYRef.current = e.touches[0].clientY;
    pullingRef.current = true;
  };

  const handleTouchMove = (e) => {
    if (!pullingRef.current || isRefreshing) return;
    const el = containerRef.current;
    if (!el || el.scrollTop > 0) {
      pullingRef.current = false;
      setPullDist(0);
      return;
    }
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta <= 0) {
      setPullDist(0);
      return;
    }
    // Smooth rubber-band resistance
    const resisted = Math.min(MAX_PULL, delta * 0.45);
    setPullDist(resisted);
  };

  const handleTouchEnd = () => {
    if (!pullingRef.current) return;
    pullingRef.current = false;
    if (pullDist >= THRESHOLD && !isRefreshing) {
      setPullDist(0);
      onRefresh?.();
    } else {
      setPullDist(0);
    }
  };

  const ready = pullDist >= THRESHOLD;
  const showIndicator = pullDist > 8 || isRefreshing;

  return (
    <main
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className={`overscroll-y-contain ${className}`}
    >
      {/* Pull-to-Refresh Indicator */}
      <div
        className="overflow-hidden flex items-center justify-center transition-[height,opacity] duration-200"
        style={{
          height: isRefreshing ? 44 : pullDist > 0 ? Math.max(24, pullDist) : 0,
          opacity: showIndicator ? 1 : 0,
        }}
      >
        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold shadow-sm transition-colors ${
            isRefreshing || ready
              ? 'border-[#4E7A65]/30 bg-[#4E7A65]/10 text-[#3F6553]'
              : 'border-[#E8E5DF] bg-[#FFFFFF] text-[#6E6A65]'
          }`}
        >
          {isRefreshing ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              <span>Menyegarkan data...</span>
            </>
          ) : ready ? (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Lepaskan untuk menyegarkan</span>
            </>
          ) : (
            <>
              <ArrowDown
                className="h-3.5 w-3.5 transition-transform"
                style={{ transform: `rotate(${Math.min(180, (pullDist / THRESHOLD) * 180)}deg)` }}
              />
              <span>Tarik untuk menyegarkan</span>
            </>
          )}
        </div>
      </div>

      {children}
    </main>
  );
}
