import Link from 'next/link';

export const metadata = {
  title: 'Kebijakan Privasi — life-app',
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#2B2A29] px-5 py-12">
      <div className="max-w-2xl mx-auto rounded-3xl border border-[#E8E5DF] bg-[#FFFFFF] p-6 sm:p-8 space-y-5 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#2B2A29]">Kebijakan Privasi — life-app</h1>
          <p className="text-xs text-[#6E6A65]">Terakhir diperbarui: Desember 2026</p>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-[#2B2A29]">
          <p>
            <strong>life-app</strong> adalah aplikasi Personal Life OS pribadi untuk pencatatan harian keluarga.
          </p>
          <p>
            <strong>Penyimpanan Data:</strong> Seluruh data catatan dan foto disimpan langsung di Google Drive milik pemilik aplikasi (folder <code className="bg-[#FAF9F6] px-1.5 py-0.5 rounded">life-app/</code>) serta cache lokal browser (<code className="bg-[#FAF9F6] px-1.5 py-0.5 rounded">localStorage</code>) untuk akses cepat.
          </p>
          <p>
            <strong>Akses Google Drive:</strong> Aplikasi hanya meminta izin terbatas (<code className="bg-[#FAF9F6] px-1.5 py-0.5 rounded">drive.file</code>) untuk membaca dan menyimpan file yang dibuat oleh aplikasi ini sendiri. Aplikasi tidak mengakses file Google Drive lain dan tidak membagikan data apa pun kepada pihak ketiga.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center rounded-xl bg-[#4E7A65] hover:bg-[#3F6553] text-white text-xs font-semibold px-4 py-2.5 transition"
          >
            Kembali ke life-app
          </Link>
        </div>
      </div>
    </main>
  );
}
