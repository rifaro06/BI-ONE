import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, ShieldCheck, X } from 'lucide-react';
import { publicService } from '../../services/api';
import { storageUrl } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { formatDateId } from '../../components/common/UI';

const STEPS = [
  'Buat akun calon peserta didik (registrasi email & nomor WhatsApp aktif).',
  'Lengkapi formulir biodata, data orang tua/wali, sekolah asal, dan pilih jenjang SMP atau SMK.',
  'Unggah berkas persyaratan (KK, Akta Kelahiran, Rapor, Pas Foto 3x4, dan Ijazah/SKL/Prestasi bila ada).',
  'Periksa ringkasan dan kirim pendaftaran untuk memperoleh nomor pendaftaran unik.',
  'Pantau hasil verifikasi berkas dan status seleksi melalui Dashboard Calon Siswa.',
];

export function PpdbInfoPage() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [previewPoster, setPreviewPoster] = useState(null);

  useEffect(() => {
    publicService.getAnnouncements({ audience: 'ppdb' }).then((res) => setAnnouncements(res.data || [])).catch(() => {});
  }, []);

  return (
    <div className="bione-container py-10">
      <div className="rounded-3xl border border-sky-200 bg-white p-6 sm:p-10">
        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900">
          PPDB SMP &amp; SMK Bina Ikhwani Bogor
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Informasi Penerimaan Peserta Didik Baru</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          Pendaftaran peserta didik baru dilakukan secara daring melalui akun pribadi calon siswa agar data dan berkas persyaratan terlindungi dengan aman.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {user?.role === 'student' ? (
            <Link to="/siswa/dashboard" className="inline-flex min-h-12 items-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99]">
              Buka Dashboard PPDB Saya
            </Link>
          ) : (
            <>
              <Link to="/daftar" className="inline-flex min-h-12 items-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99]">
                Registrasi Akun Calon Siswa
              </Link>
              <Link to="/masuk" className="inline-flex min-h-12 items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.99]">
                Sudah Punya Akun? Masuk
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-xl font-bold text-slate-900">Alur Pendaftaran PPDB</h2>
          <ol className="mt-4 space-y-3">
            {STEPS.map((s, idx) => (
              <li key={idx} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-700 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <FileText className="h-5 w-5 text-sky-700" aria-hidden="true" />
              Dokumen Persyaratan (Maks. 2 MB/berkas)
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
              {[
                { label: 'Kartu Keluarga (KK)', required: true },
                { label: 'Akta Kelahiran Calon Siswa', required: true },
                { label: 'Rapor / Nilai Terakhir', required: true },
                { label: 'Pas Foto Formal 3x4', required: true },
                { label: 'Ijazah / SKL & Sertifikat Prestasi', required: false },
              ].map((doc) => (
                <li key={doc.label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${doc.required ? 'text-emerald-700' : 'text-slate-500'}`}
                      aria-hidden="true"
                    />
                    <span>{doc.label}</span>
                  </span>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      doc.required ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {doc.required ? 'Wajib' : 'Opsional'}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-xs text-sky-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
              Seluruh dokumen disimpan di ruang penyimpanan privat dan hanya dapat dilihat oleh pemilik akun serta panitia PPDB resmi.
            </p>
          </div>

          {announcements.length > 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">Pengumuman Panitia PPDB</h2>
              <div className="mt-3 space-y-3">
                {announcements.map((a) => (
                  <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs font-semibold text-emerald-800">{formatDateId(a.announcement_date)}</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">{a.title}</p>
                    <p className="mt-1 text-xs text-slate-600">{a.content}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Simpan Draf Secara Bertahap</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Calon siswa dapat menyimpan draf formulir lebih dulu sebelum berkas persyaratan lengkap, lalu melanjutkan pengisian kapan saja.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Konfirmasi WhatsApp ke Panitia</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Setelah melengkapi biodata dan berkas, tersedia tombol kirim pengingat WhatsApp langsung ke admin PPDB unit SMP maupun SMK.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Perlu Bantuan Langsung?</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Hubungi nomor resmi masing-masing unit atau kunjungi halaman kontak untuk melihat peta lokasi sekolah di Dramaga, Bogor.
          </p>
          <Link to="/kontak" className="mt-3 inline-block text-xs font-semibold text-sky-700 hover:underline">
            Buka Kontak &amp; Google Maps
          </Link>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">Poster PPDB &amp; Ekstrakurikuler Resmi</h2>
          <p className="mt-1 text-sm text-slate-600">
            Klik gambar brosur di bawah ini untuk memperbesar dan membaca rincian ekstrakurikuler serta informasi pendaftaran.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {[
            {
              src: 'seed/poster-ppdb-resmi.jpg',
              title: 'Poster Penerimaan Peserta Didik Baru Bina Ikhwani',
              desc: 'Informasi ajakan pendaftaran siswa-siswi baru SMP & SMK Bina Ikhwani Bogor.',
            },
            {
              src: 'seed/brosur-ppdb-ekskul.jpg',
              title: 'Informasi Biaya, Persyaratan, Kuota & Ekstrakurikuler',
              desc: 'Daftar ekstrakurikuler sekolah (Futsal, Badminton, Kaligrafi, Pramuka, Hadrah, Pencak Silat, Bahasa Inggris, Bahasa Arab) beserta rincian persyaratan.',
            },
          ].map((poster) => (
            <button
              key={poster.src}
              type="button"
              onClick={() => setPreviewPoster(poster)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-left transition-all hover:border-sky-300 hover:shadow-sm"
            >
              <img
                src={storageUrl(poster.src)}
                alt={poster.title}
                className="aspect-[4/5] w-full object-contain bg-slate-100 p-2 transition-transform duration-300 group-hover:scale-[1.01]"
              />
              <div className="border-t border-slate-200 bg-white p-4">
                <p className="text-sm font-bold text-slate-900 group-hover:text-sky-800">{poster.title}</p>
                <p className="mt-1 text-xs text-slate-600">{poster.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {previewPoster ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ppdb-poster-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewPoster(null);
          }}
        >
          <div className="animate-panel-in w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
              <p id="ppdb-poster-title" className="truncate font-bold text-slate-900">{previewPoster.title}</p>
              <button
                type="button"
                onClick={() => setPreviewPoster(null)}
                aria-label="Tutup brosur"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-slate-100">
              <img src={storageUrl(previewPoster.src)} alt={previewPoster.title} className="max-h-[75vh] w-full object-contain" />
            </div>
            <p className="p-4 text-sm text-slate-700">{previewPoster.desc}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
