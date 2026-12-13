import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function DashboardLayout({ portalTitle, navItems }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/masuk', { replace: true });
  };

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [sidebarOpen]);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-white p-4">
      <div>
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <img
            src="/images/logo-sekolah.png"
            alt="Logo BI ONE"
            width="36"
            height="36"
            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 object-contain p-0.5"
          />
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-slate-900">BI ONE</p>
            <p className="truncate text-xs font-medium text-sky-800">{portalTitle}</p>
          </div>
        </div>

        <nav className="mt-4 space-y-1" aria-label={`Menu ${portalTitle}`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-700 font-semibold text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4">
        <div className="rounded-xl bg-slate-50 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-slate-900">{user?.name}</p>
          <p className="truncate text-xs text-slate-600">{user?.email}</p>
        </div>
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Website Publik
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Keluar dari Akun
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block no-print">
        {sidebarContent}
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print" role="dialog" aria-modal="true" aria-label={`Menu ${portalTitle}`}>
          <div className="animate-panel-in flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-end border-b border-slate-100 p-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup sidebar"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">{sidebarContent}</div>
          </div>
          <button
            type="button"
            aria-label="Tutup latar sidebar"
            className="flex-1 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 no-print">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu portal"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{portalTitle}</p>
              <p className="truncate text-xs text-slate-600">SMP &amp; SMK Bina Ikhwani Bogor</p>
            </div>
          </div>

          <span className="shrink-0 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
            {user?.role === 'admin' ? 'Administrator' : user?.role === 'teacher' ? 'Dewan Guru' : 'Calon Siswa'}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
