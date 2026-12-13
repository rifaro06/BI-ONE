import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { adminService } from '../../services/api';
import { EmptyState, ErrorState, LoadingState, StatusBadge, formatDateId } from '../../components/common/UI';

export function AdminPpdbListPage() {
  const [level, setLevel] = useState('');
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getRegistrations({ level, status, search, page });
      setItems(res.data || []);
      setMeta(res.meta || null);
    } catch {
      setError('Gagal memuat daftar pendaftaran PPDB.');
    } finally {
      setLoading(false);
    }
  }, [level, status, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Daftar Pendaftaran PPDB</h1>
        <p className="mt-1 text-sm text-slate-600">Periksa berkas persyaratan dan perbarui status seleksi pendaftar SMP &amp; SMK.</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }} aria-label="Filter jenjang" className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold sm:w-auto">
            <option value="">Semua Jenjang</option>
            <option value="SMP">SMP</option>
            <option value="SMK">SMK</option>
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter status" className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold sm:w-auto">
            <option value="ALL">Semua Status</option>
            <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
            <option value="Perlu Perbaikan">Perlu Perbaikan</option>
            <option value="Sedang Diproses">Sedang Diproses</option>
            <option value="Diterima">Diterima</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Cari nama, nomor PPDB, NISN..."
            aria-label="Cari pendaftar"
            className="min-h-11 w-full rounded-xl border border-slate-300 pl-9 pr-3 text-xs transition-colors focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
      </div>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {!loading && !error && items.length === 0 ? <EmptyState title="Belum ada pendaftar sesuai filter" /> : null}

      {!loading && !error && items.length > 0 ? (
        <>
          <div className="space-y-3 md:hidden">
            {items.map((reg) => (
              <article key={reg.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{reg.full_name}</p>
                    <p className="text-xs text-slate-500">{reg.registration_number} • NISN: {reg.nisn || '-'}</p>
                  </div>
                  <StatusBadge status={reg.status} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span>
                    <strong className="font-semibold text-slate-800">{reg.school_profile?.school_level}</strong>
                    {reg.major ? ` (${reg.major.code})` : ''} • {formatDateId(reg.submitted_at)}
                  </span>
                  <Link
                    to={`/admin/ppdb/${reg.id}`}
                    className="inline-flex min-h-10 items-center rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99]"
                  >
                    Detail &amp; Verifikasi
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">No. PPDB &amp; Nama</th>
                  <th className="px-4 py-3">Jenjang</th>
                  <th className="px-4 py-3">Tanggal Kirim</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((reg) => (
                  <tr key={reg.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">{reg.full_name}</p>
                      <p className="text-xs text-slate-500">{reg.registration_number} • NISN: {reg.nisn || '-'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-slate-800">{reg.school_profile?.school_level}</span>
                      {reg.major ? <p className="text-xs text-slate-500">{reg.major.code}</p> : null}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{formatDateId(reg.submitted_at)}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={reg.status} /></td>
                    <td className="px-4 py-3.5 text-right">
                      <Link to={`/admin/ppdb/${reg.id}`} className="inline-flex min-h-10 items-center rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-sky-800 active:scale-[0.99]">
                        Detail &amp; Verifikasi
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      {meta && meta.last_page > 1 ? (
        <div className="flex justify-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50">
            Sebelumnya
          </button>
          <span className="self-center text-xs text-slate-600">Hal {meta.current_page} / {meta.last_page}</span>
          <button type="button" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold transition-colors hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50">
            Berikutnya
          </button>
        </div>
      ) : null}
    </div>
  );
}
