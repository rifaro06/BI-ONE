import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { publicService } from '../../services/api';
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
    </div>
  );
}
