'use client';

import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Cari...' }) {
  return (
    <div className="relative">
      <Search className="h-4 w-4 text-[#6E6A65] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] pl-9 pr-8 py-2 text-sm text-[#2B2A29] placeholder:text-[#6E6A65]/65 focus:border-[#4E7A65] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E6A65] hover:text-[#2B2A29]"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
