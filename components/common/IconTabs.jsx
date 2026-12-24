'use client';

export default function IconTabs({ tabs, activeKey, onChange }) {
  const colsClass =
    tabs.length === 2
      ? 'grid-cols-2'
      : tabs.length === 4
      ? 'grid-cols-4'
      : 'grid-cols-3';

  return (
    <div className={`grid ${colsClass} gap-2 sm:gap-3`}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeKey === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`group flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl border px-2 py-2.5 sm:px-4 sm:py-3 transition active:scale-[0.98] ${
              active
                ? 'bg-[#4E7A65]/10 border-[#4E7A65] text-[#2B2A29] shadow-sm'
                : 'bg-[#FFFFFF] border-[#E8E5DF] text-[#6E6A65] hover:border-[#4E7A65]/40 hover:text-[#2B2A29]'
            }`}
          >
            <div
              className={`h-9 w-9 sm:h-8 sm:w-8 rounded-xl flex items-center justify-center shrink-0 transition ${
                active
                  ? 'bg-[#4E7A65] text-white shadow-sm'
                  : tab.tint || 'bg-[#FAF9F6] text-[#4E7A65] group-hover:bg-[#4E7A65]/10'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="text-center sm:text-left min-w-0">
              <p
                className={`text-[11px] sm:text-xs leading-tight truncate ${
                  active ? 'font-bold text-[#3F6553]' : 'font-semibold text-[#2B2A29]'
                }`}
              >
                {tab.label}
              </p>
              {tab.sublabel && (
                <p className="hidden sm:block text-[10px] text-[#6E6A65] truncate">{tab.sublabel}</p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
