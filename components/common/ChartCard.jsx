'use client';

import { useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp } from 'lucide-react';

export default function ChartCard({ title, subtitle, children, heightClass = 'h-44' }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] text-[#4E7A65] flex items-center justify-center shrink-0">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#2B2A29] leading-tight truncate">{title}</h3>
            {subtitle && <p className="text-[11px] text-[#6E6A65] truncate">{subtitle}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? 'Tampilkan grafik' : 'Sembunyikan grafik'}
          className="p-1.5 rounded-lg text-[#6E6A65] hover:bg-[#FAF9F6] hover:text-[#2B2A29] transition"
        >
          {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>
      </div>

      {!collapsed && <div className={`${heightClass} w-full`}>{children}</div>}
    </div>
  );
}
