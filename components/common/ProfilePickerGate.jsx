'use client';

import { useState } from 'react';
import { Lock, ArrowLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function ProfilePickerGate() {
  const { needsProfilePick, profiles, switchProfile } = useApp();
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');

  if (!needsProfilePick) return null;

  const handleChoose = (p) => {
    setErr('');
    if (p.pin) {
      setSelected(p);
      setPin('');
      return;
    }
    switchProfile(p.id);
  };

  const handleSubmitPin = (e) => {
    e.preventDefault();
    if (!selected) return;
    const res = switchProfile(selected.id, pin);
    if (!res.ok) {
      setErr(res.error || 'Password salah.');
      return;
    }
    setSelected(null);
    setPin('');
    setErr('');
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-[#FAF9F6]/98 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-3xl border border-[#E8E5DF] bg-[#FFFFFF] p-6 shadow-xl space-y-5 text-center">
        {!selected ? (
          <>
            <div className="space-y-1">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#4E7A65] text-white font-bold text-base flex items-center justify-center shadow-sm mb-3">
                L
              </div>
              <h2 className="text-lg font-bold text-[#2B2A29]">Siapa yang sedang memakai?</h2>
              <p className="text-xs text-[#6E6A65]">
                Pilihan ini tersimpan otomatis di perangkat ini.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {profiles.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleChoose(p)}
                  className="group relative flex flex-col items-center gap-2.5 rounded-2xl border border-[#E8E5DF] bg-[#FAF9F6]/70 hover:bg-[#FFFFFF] hover:border-[#4E7A65] p-4 transition active:scale-[0.98]"
                >
                  {p.pin && (
                    <Lock className="h-3.5 w-3.5 text-[#6E6A65] absolute top-3 right-3" />
                  )}
                  <span
                    className={`h-12 w-12 rounded-2xl text-white font-bold text-lg flex items-center justify-center shadow-sm ${
                      idx === 0 ? 'bg-[#4E7A65]' : 'bg-[#D96B43]'
                    }`}
                  >
                    {(p.name || 'P').charAt(0).toUpperCase()}
                  </span>
                  <span className="text-sm font-bold text-[#2B2A29]">{p.name}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmitPin} className="space-y-4 text-left">
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setErr('');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E6A65] hover:text-[#2B2A29]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <div className="text-center space-y-1">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#D96B43]/10 text-[#D96B43] flex items-center justify-center">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-[#2B2A29]">Password {selected.name}</h2>
            </div>

            <input
              type="password"
              required
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Masukkan password pribadi..."
              className="w-full text-center rounded-xl border border-[#E8E5DF] px-4 py-2.5 text-sm font-semibold focus:border-[#4E7A65] focus:outline-none"
            />
            {err && <p className="text-xs text-center font-medium text-[#C84B31]">{err}</p>}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-sm font-semibold py-2.5 transition"
            >
              Masuk sebagai {selected.name}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
