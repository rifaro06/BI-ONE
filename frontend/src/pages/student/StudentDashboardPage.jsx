import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, FileUp, Printer } from 'lucide-react';
import { ppdbService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useAsyncFetch } from '../../hooks/useAsyncFetch';
import { ErrorState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';
import { PpdbWhatsappReminder } from '../../components/student/PpdbWhatsappReminder';

export function StudentDashboardPage() {
  const { user } = useAuth();
  const { data: payload, loading, error, reload: load } = useAsyncFetch(
    ppdbService.getMyRegistration,
    'Gagal memuat ringkasan pendaftaran PPDB Anda.',
  );

  if (loading) return <LoadingState message="Memuat dashboard calon siswa..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const reg = payload?.registration;
  const catalog = payload?.document_catalog || [];
  const docs = reg?.documents || [];
  const histories = reg?.status_histories || [];

  const stepFormDone = Boolean(reg && reg.nisn && reg.nik);
  const stepDocsDone = ['kk', 'akta_kelahiran', 'rapor', 'pas_foto'].every((t) => docs.some((d) => d.document_type === t));
  const stepSubmitted = Boolean(reg && reg.status !== 'draft');
  const stepDecided = Boolean(reg && ['Diterima', 'Ditolak'].includes(reg.status));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
              {reg?.registration_number ? `Nomor Pendaftaran: ${reg.registration_number}` : 'Pendaftaran Belum Dikirim'}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              Assalamu&apos;alaikum, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {reg
                ? `Jenjang: ${reg.school_profile?.school_name || '-'} ${reg.major ? `(${reg.major.name})` : ''}`
                : 'Silakan lengkapi formulir pendaftaran dan unggah dokumen persyaratan PPDB.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={reg?.status || 'draft'} />
            {reg ? (
              <Link
                to="/siswa/pengumuman"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Ringkasan &amp; Cetak
              </Link>
            ) : null}
          </div>
        </div>

        <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: '1. Registrasi Akun', done: true },
            { label: '2. Isi Formulir PPDB', done: stepFormDone },
            { label: '3. Unggah 4 Berkas Wajib', done: stepDocsDone },
            { label: '4. Verifikasi & Hasil', done: stepDecided, active: stepSubmitted && !stepDecided },
          ].map((st, i) => (
            <div
              key={i}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                st.done
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : st.active
                    ? 'border-sky-200 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              <CheckCircle2 className={`h-4 w-4 shrink-0 ${st.done ? 'text-emerald-700' : st.active ? 'text-sky-700' : 'text-slate-500'}`} aria-hidden="true" />
              <span>{st.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/siswa/formulir" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99]">
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            {reg ? 'Kelola Formulir Pendaftaran' : 'Isi Formulir PPDB'}
          </Link>
          <Link to="/siswa/dokumen" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-emerald-800 active:scale-[0.99]">
            <FileUp className="h-4 w-4" aria-hidden="true" />
            Unggah &amp; Cek Berkas ({docs.length})
          </Link>
        </div>
      </div>

      <PpdbWhatsappReminder registration={reg} user={user} profiles={payload?.school_profiles || []} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-900">Status Verifikasi Dokumen Persyaratan</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {catalog.map((c) => {
              const found = docs.find((d) => d.document_type === c.type);
              return (
                <div key={c.type} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {c.label} {c.required ? <span className="text-red-700">*</span> : null}
                    </p>
                    <p className="break-all text-xs text-slate-500">
                      {found ? found.original_name : 'Belum diunggah'}
                    </p>
                    {found?.review_notes ? (
                      <p className="mt-1 text-xs font-medium text-red-700">Catatan panitia: {found.review_notes}</p>
                    ) : null}
                  </div>
                  <StatusBadge status={found ? found.verification_status : 'draft'} />
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-slate-900">Riwayat Perubahan Status</h2>
          {histories.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">
              Riwayat akan tercatat otomatis setelah Anda mengirim formulir pendaftaran PPDB.
            </p>
          ) : (
            <ol className="mt-4 space-y-4 border-l-2 border-sky-200 pl-4">
              {histories.map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-sky-700" />
                  <p className="text-xs font-semibold text-slate-500">{formatDateId(h.created_at)}</p>
                  <p className="text-sm font-bold text-slate-900">{h.new_status}</p>
                  {h.notes ? <p className="mt-0.5 text-xs text-slate-600">{h.notes}</p> : null}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
