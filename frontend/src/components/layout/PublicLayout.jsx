import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Building2,
  ClipboardCheck,
  Home,
  Menu,
  Newspaper,
  User,
  X,
} from 'lucide-react';
import { dashboardPathForRole, useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/profil', label: 'Profil' },
  { to: '/program', label: 'Program' },
  { to: '/guru', label: 'Guru' },
  { to: '/fasilitas', label: 'Fasilitas' },
  { to: '/berita', label: 'Berita' },
  { to: '/agenda', label: 'Agenda' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/kontak', label: 'Kontak' },
  { to: '/ppdb', label: 'PPDB' },
];

export function PublicLayout() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const accountPath = user ? dashboardPathForRole(user.role) : '/masuk';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 pb-20 lg:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-sky-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Langsung ke konten utama
      </a>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/logo-sekolah.png"
              alt="Logo Bina Ikhwani"
              className="h-10 w-10 rounded-lg border border-slate-200 object-contain bg-white p-0.5"
            />
            <div>
              <p className="text-base font-extrabold tracking-tight text-slate-900">BI ONE</p>
              <p className="text-xs font-medium text-slate-600">SMP &amp; SMK Bina Ikhwani Bogor</p>
            </div>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-50 font-semibold text-sky-800'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {user ? (
              <Link
                to={accountPath}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                Portal Saya
              </Link>
            ) : (
              <>
                <Link
                  to="/masuk"
                  className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Masuk
                </Link>
                <Link
                  to="/daftar"
                  className="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Daftar PPDB
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <nav className="grid grid-cols-2 gap-2" aria-label="Menu mobile">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-medium ${
                      isActive ? 'bg-sky-50 font-semibold text-sky-800' : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/kegiatan"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Kegiatan
              </Link>
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-3">
              {user ? (
                <Link
                  to={accountPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center justify-center rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Buka Portal ({user.name})
                </Link>
              ) : (
                <>
                  <Link
                    to="/daftar"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Daftar Akun PPDB
                  </Link>
                  <Link
                    to="/masuk"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800"
                  >
                    Masuk ke Akun
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-3">
                <img src="/images/logo-sekolah.png" alt="Logo Bina Ikhwani" className="h-10 w-10 rounded-lg border border-slate-200 p-0.5" />
                <div>
                  <p className="font-bold text-slate-900">BI ONE — Bina Ikhwani One</p>
                  <p className="text-xs text-slate-600">One School. One Platform. One Future.</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Portal informasi terpadu dan Penerimaan Peserta Didik Baru (PPDB) untuk jenjang SMP dan SMK Bina Ikhwani Bogor.
              </p>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">Tautan Utama</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600">
                <li><Link to="/profil" className="hover:text-sky-700">Profil SMP &amp; SMK</Link></li>
                <li><Link to="/program" className="hover:text-sky-700">Program Pendidikan</Link></li>
                <li><Link to="/guru" className="hover:text-sky-700">Direktori Guru</Link></li>
                <li><Link to="/fasilitas" className="hover:text-sky-700">Fasilitas Kampus</Link></li>
                <li><Link to="/kegiatan" className="hover:text-sky-700">Kegiatan Sekolah</Link></li>
                <li><Link to="/berita" className="hover:text-sky-700">Berita &amp; Pengumuman</Link></li>
                <li><Link to="/agenda" className="hover:text-sky-700">Agenda</Link></li>
                <li><Link to="/ppdb" className="hover:text-sky-700">Informasi PPDB</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">Akses Portal</h2>
              <p className="mt-3 text-sm text-slate-600">
                Calon siswa, dewan guru, dan administrator menggunakan portal masuk terpadu sesuai peran akun.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/masuk" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  Masuk Portal
                </Link>
                <Link to="/kontak" className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100">
                  Hubungi Sekolah
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {new Date().getFullYear()} BI ONE — SMP &amp; SMK Bina Ikhwani Bogor.</p>
            <p>One School. One Platform. One Future.</p>
          </div>
        </div>
      </footer>

      <nav
        aria-label="Navigasi cepat mobile"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white lg:hidden"
      >
        <NavLink to="/" end className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive ? 'text-sky-700 font-semibold' : 'text-slate-600'}`}>
          <Home className="h-4 w-4" aria-hidden="true" />
          Beranda
        </NavLink>
        <NavLink to="/profil" className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive ? 'text-sky-700 font-semibold' : 'text-slate-600'}`}>
          <Building2 className="h-4 w-4" aria-hidden="true" />
          Sekolah
        </NavLink>
        <NavLink to="/ppdb" className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive ? 'text-emerald-700 font-semibold' : 'text-slate-600'}`}>
          <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
          PPDB
        </NavLink>
        <NavLink to="/berita" className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive ? 'text-sky-700 font-semibold' : 'text-slate-600'}`}>
          <Newspaper className="h-4 w-4" aria-hidden="true" />
          Berita
        </NavLink>
        <NavLink to={accountPath} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive ? 'text-sky-700 font-semibold' : 'text-slate-600'}`}>
          <User className="h-4 w-4" aria-hidden="true" />
          {user ? 'Portal' : 'Masuk'}
        </NavLink>
      </nav>
    </div>
  );
}
