'use client';

export default function ModuleSkeleton({ variant = 'module' }) {
  if (variant === 'home') {
    return (
      <div className="space-y-5 animate-pulse" aria-label="Memuat beranda...">
        {/* 4 Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-3 w-20 rounded-md bg-[#EFECE6]" />
                <div className="h-4 w-4 rounded-md bg-[#EFECE6]" />
              </div>
              <div className="h-6 w-24 rounded-lg bg-[#EFECE6]" />
              <div className="h-2.5 w-28 rounded-md bg-[#F4F2EC]" />
            </div>
          ))}
        </div>

        {/* Calendar Card */}
        <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-5 w-40 rounded-lg bg-[#EFECE6]" />
            <div className="flex gap-1.5">
              <div className="h-7 w-7 rounded-lg bg-[#EFECE6]" />
              <div className="h-7 w-14 rounded-lg bg-[#EFECE6]" />
              <div className="h-7 w-7 rounded-lg bg-[#EFECE6]" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 28 }).map((_, idx) => (
              <div key={idx} className="h-9 rounded-xl bg-[#F4F2EC]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-pulse" aria-label="Memuat modul...">
      {/* Chart Card Skeleton */}
      <div className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-[#EFECE6]" />
            <div className="h-4 w-36 rounded-md bg-[#EFECE6]" />
          </div>
          <div className="h-4 w-4 rounded bg-[#EFECE6]" />
        </div>
        <div className="h-36 w-full rounded-xl bg-[#F4F2EC]" />
      </div>

      {/* Search & Add Button Bar Skeleton */}
      <div className="flex items-center gap-3">
        <div className="h-10 flex-1 rounded-xl bg-[#FFFFFF] border border-[#E8E5DF]" />
        <div className="h-10 w-32 rounded-xl bg-[#EFECE6]" />
      </div>

      {/* 2-Column Marketplace Card Grid Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] overflow-hidden flex flex-col"
          >
            <div className="w-full aspect-[4/3] bg-[#EFECE6]" />
            <div className="p-3 space-y-2">
              <div className="h-3.5 w-4/5 rounded-md bg-[#EFECE6]" />
              <div className="h-3 w-3/5 rounded-md bg-[#F4F2EC]" />
              <div className="h-2.5 w-2/5 rounded-md bg-[#F4F2EC]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
