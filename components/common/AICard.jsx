'use client';

import { useState } from 'react';
import { Sparkles, Loader2, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { askGeminiInsight, getModuleInsights } from '@/lib/aiInsights';

export function useHasSuggestions(moduleKey) {
  const { data } = useApp();
  const insights = getModuleInsights(moduleKey, data);
  const apiKey = data?.settings?.geminiApiKey;
  const geminiEnabled = process.env.NEXT_PUBLIC_ENABLE_GEMINI_OPTION !== 'false' && Boolean(apiKey);
  return insights.length > 0 || geminiEnabled;
}

export default function AICard({ moduleKey, moduleName, summaryText = '' }) {
  const { data } = useApp();
  const insights = getModuleInsights(moduleKey, data);
  const [geminiReply, setGeminiReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const apiKey = data?.settings?.geminiApiKey;
  const geminiEnabled = process.env.NEXT_PUBLIC_ENABLE_GEMINI_OPTION !== 'false' && Boolean(apiKey);

  // Sembunyikan otomatis jika tidak ada saran dan Gemini tidak aktif
  if (insights.length === 0 && !geminiEnabled && !geminiReply) {
    return null;
  }

  const handleAskGemini = async () => {
    setLoading(true);
    setErr('');
    try {
      const reply = await askGeminiInsight({
        apiKey,
        moduleName,
        summaryText: summaryText || insights.join(' ') || `Ringkasan modul ${moduleName}`,
      });
      setGeminiReply(reply);
      setCollapsed(false);
    } catch (e) {
      setErr(e.message || 'Gagal meminta saran Gemini');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#4E7A65]/20 bg-gradient-to-br from-[#FFFFFF] via-[#FAF9F6] to-[#4E7A65]/[0.07] p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-[#4E7A65] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#2B2A29] leading-tight">Quick Suggestions</h3>
            <p className="text-[11px] text-[#6E6A65] truncate">Insight otomatis untuk {moduleName}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {geminiEnabled && (
            <button
              type="button"
              disabled={loading}
              onClick={handleAskGemini}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D96B43] hover:bg-[#C25A34] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              <span>Ask Gemini</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Tampilkan saran' : 'Sembunyikan saran'}
            className="p-1.5 rounded-lg text-[#6E6A65] hover:bg-[#FFFFFF] hover:text-[#2B2A29] transition"
          >
            {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="space-y-2">
          {insights.map((text, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-xl bg-[#FFFFFF]/90 border border-[#E8E5DF] px-3 py-2.5 text-xs sm:text-sm text-[#2B2A29]"
            >
              <Lightbulb className="h-4 w-4 text-[#D96B43] shrink-0 mt-0.5" />
              <p className="leading-relaxed">{text}</p>
            </div>
          ))}

          {geminiReply && (
            <div className="rounded-xl bg-[#4E7A65]/10 border border-[#4E7A65]/25 p-3 text-xs sm:text-sm text-[#2B2A29] space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#3F6553]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Gemini AI</span>
              </div>
              <p className="leading-relaxed">{geminiReply}</p>
            </div>
          )}

          {err && <p className="text-xs font-medium text-[#C84B31]">{err}</p>}
        </div>
      )}
    </div>
  );
}
