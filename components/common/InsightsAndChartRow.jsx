'use client';

import AICard, { useHasSuggestions } from './AICard';

/**
 * Menampilkan Quick Suggestions + Chart berdampingan di Desktop.
 * Jika Quick Suggestions kosong, kolomnya tidak dirender sehingga Chart otomatis melebar 100%.
 */
export default function InsightsAndChartRow({ moduleKey, moduleName, children }) {
  const hasSuggestions = useHasSuggestions(moduleKey);

  return (
    <div className={`grid grid-cols-1 ${hasSuggestions ? 'lg:grid-cols-2' : ''} gap-4`}>
      {hasSuggestions && <AICard moduleKey={moduleKey} moduleName={moduleName} />}
      {children}
    </div>
  );
}
