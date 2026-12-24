'use client';

import { parseRupiah } from '@/lib/formatters';

export default function RupiahInput({
  value,
  onChange,
  placeholder = 'Rp 0',
  className = '',
  required = false,
  id,
}) {
  const numericVal = Number(value) || 0;
  const displayValue = numericVal > 0 ? `Rp ${numericVal.toLocaleString('id-ID')}` : '';

  const handleChange = (e) => {
    const parsed = parseRupiah(e.target.value);
    onChange(parsed);
  };

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      required={required}
      value={displayValue}
      onChange={handleChange}
      placeholder={placeholder}
      className={`w-full rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] px-3 py-2 text-sm text-[#2B2A29] placeholder:text-[#6E6A65]/60 focus:border-[#4E7A65] focus:outline-none ${className}`}
    />
  );
}
