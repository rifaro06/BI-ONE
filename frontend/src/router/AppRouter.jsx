import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  FileUp,
  LayoutDashboard,
  Megaphone,
  Newspaper,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { AuthProvider, dashboardPathForRole, useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/common/UI';
import { PublicLayout } from '../components/layout/PublicLayout';
import { HomePage } from '../pages/public/HomePage';

const lazyNamed = (loader, exportName) =>
  lazy(() => loader().then((module) => ({ default: module[exportName] })));

const DashboardLayout = lazyNamed(() => import('../components/layout/DashboardLayout'), 'DashboardLayout');
const ProfilePage = lazyNamed(() => import('../pages/public/ProfilePage'), 'ProfilePage');
const ProgramPage = lazyNamed(() => import('../pages/public/ProgramPage'), 'ProgramPage');
const TeachersPage = lazyNamed(() => import('../pages/public/TeachersPage'), 'TeachersPage');
const FacilitiesPage = lazyNamed(() => import('../pages/public/FacilitiesPage'), 'FacilitiesPage');
const ActivitiesPage = lazyNamed(() => import('../pages/public/ActivitiesPage'), 'ActivitiesPage');
const NewsPage = lazyNamed(() => import('../pages/public/NewsPage'), 'NewsPage');
const NewsDetailPage = lazyNamed(() => import('../pages/public/NewsDetailPage'), 'NewsDetailPage');
const AgendaPage = lazyNamed(() => import('../pages/public/AgendaPage'), 'AgendaPage');
const GalleryPage = lazyNamed(() => import('../pages/public/GalleryPage'), 'GalleryPage');
const ContactPage = lazyNamed(() => import('../pages/public/ContactPage'), 'ContactPage');
const PpdbInfoPage = lazyNamed(() => import('../pages/public/PpdbInfoPage'), 'PpdbInfoPage');
const LoginPage = lazyNamed(() => import('../pages/auth/LoginPage'), 'LoginPage');
const RegisterPage = lazyNamed(() => import('../pages/auth/RegisterPage'), 'RegisterPage');
const StudentDashboardPage = lazyNamed(() => import('../pages/student/StudentDashboardPage'), 'StudentDashboardPage');
const PpdbFormPage = lazyNamed(() => import('../pages/student/PpdbFormPage'), 'PpdbFormPage');
const PpdbDocumentsPage = lazyNamed(() => import('../pages/student/PpdbDocumentsPage'), 'PpdbDocumentsPage');
const StudentAnnouncementPage = lazyNamed(() => import('../pages/student/StudentAnnouncementPage'), 'StudentAnnouncementPage');
const AccountProfilePage = lazyNamed(() => import('../pages/student/AccountProfilePage'), 'AccountProfilePage');
const TeacherDashboardPage = lazyNamed(() => import('../pages/teacher/TeacherDashboardPage'), 'TeacherDashboardPage');
const TeacherOverviewPage = lazyNamed(() => import('../pages/teacher/TeacherOverviewPage'), 'TeacherOverviewPage');
const AdminDashboardPage = lazyNamed(() => import('../pages/admin/AdminDashboardPage'), 'AdminDashboardPage');
const AdminPpdbListPage = lazyNamed(() => import('../pages/admin/AdminPpdbListPage'), 'AdminPpdbListPage');
const AdminPpdbDetailPage = lazyNamed(() => import('../pages/admin/AdminPpdbDetailPage'), 'AdminPpdbDetailPage');
const AdminSchoolPage = lazyNamed(() => import('../pages/admin/AdminSchoolPage'), 'AdminSchoolPage');
const AdminSettingsPage = lazyNamed(() => import('../pages/admin/AdminSettingsPage'), 'AdminSettingsPage');
const AdminTeacherPage = lazyNamed(() => import('../pages/admin/AdminTeacherPage'), 'AdminTeacherPage');
const AdminContentPage = lazyNamed(() => import('../pages/admin/AdminContentPage'), 'AdminContentPage');

const ROUTE_TITLES = [
  { path: '/', title: 'BI ONE | Portal Resmi SMP & SMK Bina Ikhwani Bogor' },
  { path: '/profil', title: 'Profil Sekolah | BI ONE' },
  { path: '/program', title: 'Program Pendidikan | BI ONE' },
  { path: '/guru', title: 'Dewan Guru & Staf | BI ONE' },
  { path: '/fasilitas', title: 'Fasilitas Sekolah | BI ONE' },
  { path: '/kegiatan', title: 'Kegiatan Sekolah | BI ONE' },
  { path: '/berita', title: 'Berita & Pengumuman | BI ONE' },
  { path: '/agenda', title: 'Agenda Sekolah | BI ONE' },
  { path: '/galeri', title: 'Galeri Sekolah | BI ONE' },
  { path: '/kontak', title: 'Kontak Sekolah | BI ONE' },
  { path: '/ppdb', title: 'Informasi PPDB | BI ONE' },
  { path: '/masuk', title: 'Masuk Portal | BI ONE' },
  { path: '/daftar', title: 'Registrasi Akun PPDB | BI ONE' },
  { path: '/siswa', title: 'Portal Calon Siswa | BI ONE' },
  { path: '/guru/', title: 'Portal Dewan Guru | BI ONE' },
  { path: '/admin', title: 'Panel Administrator | BI ONE' },
];

function RouteTitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    const exact = ROUTE_TITLES.find((r) => r.path === pathname);
    const prefix = ROUTE_TITLES.slice(1).find((r) => pathname.startsWith(r.path));
    document.title = exact?.title || prefix?.title || 'BI ONE | SMP & SMK Bina Ikhwani Bogor';
  }, [pathname]);
  return null;
}

function RequireRole({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <LoadingState message="Memeriksa sesi pengguna..." />
      </div>
    );
  }
  if (!user) return <Navigate to="/masuk" replace />;
  if (user.role !== role) return <Navigate to={dashboardPathForRole(user.role)} replace />;
  return children;
}

const STUDENT_NAV = [
  { to: '/siswa/dashboard', label: 'Ringkasan PPDB', icon: LayoutDashboard, end: true },
  { to: '/siswa/formulir', label: 'Formulir Pendaftaran', icon: ClipboardList },
  { to: '/siswa/dokumen', label: 'Dokumen Persyaratan', icon: FileUp },
  { to: '/siswa/pengumuman', label: 'Ringkasan & Cetak', icon: Megaphone },
  { to: '/siswa/profil', label: 'Profil Akun', icon: User },
];

const TEACHER_NAV = [
  { to: '/guru/dashboard', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/guru/ppdb', label: 'Data & Verifikasi PPDB', icon: ClipboardList },
  { to: '/guru/konten', label: 'Berita, Agenda & Galeri', icon: Newspaper },
  { to: '/guru/sekolah', label: 'Profil SMP/SMK & Jurusan', icon: Building2 },
  { to: '/guru/profil', label: 'Profil Guru Saya', icon: User },
];

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/ppdb', label: 'Verifikasi PPDB', icon: ClipboardList },
  { to: '/admin/konten', label: 'Berita, Agenda & Galeri', icon: Newspaper },
  { to: '/admin/guru', label: 'Dewan Guru', icon: Users },
  { to: '/admin/sekolah', label: 'Profil SMP/SMK & Jurusan', icon: Building2 },
  { to: '/admin/pengaturan', label: 'Pengaturan Admin', icon: Settings },
  { to: '/admin/profil', label: 'Profil Akun Admin', icon: User },
];

function PageLoader() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <LoadingState message="Memuat halaman..." />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <RouteTitleSync />
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/profil" element={<ProfilePage />} />
            <Route path="/program" element={<ProgramPage />} />
            <Route path="/guru" element={<TeachersPage />} />
            <Route path="/fasilitas" element={<FacilitiesPage />} />
            <Route path="/kegiatan" element={<ActivitiesPage />} />
            <Route path="/berita" element={<NewsPage />} />
            <Route path="/berita/:slug" element={<NewsDetailPage />} />
            <Route path="/agenda" element={<AgendaPage />} />
            <Route path="/galeri" element={<GalleryPage />} />
            <Route path="/kontak" element={<ContactPage />} />
            <Route path="/ppdb" element={<PpdbInfoPage />} />
          </Route>

          <Route path="/masuk" element={<LoginPage />} />
          <Route path="/daftar" element={<RegisterPage />} />

          <Route
            path="/siswa"
            element={
              <RequireRole role="student">
                <DashboardLayout portalTitle="Portal Calon Siswa" navItems={STUDENT_NAV} />
              </RequireRole>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboardPage />} />
            <Route path="formulir" element={<PpdbFormPage />} />
            <Route path="dokumen" element={<PpdbDocumentsPage />} />
            <Route path="pengumuman" element={<StudentAnnouncementPage />} />
            <Route path="profil" element={<AccountProfilePage />} />
          </Route>

          <Route
            element={
              <RequireRole role="teacher">
                <DashboardLayout portalTitle="Portal Dewan Guru" navItems={TEACHER_NAV} />
              </RequireRole>
            }
          >
            <Route path="/guru/dashboard" element={<TeacherOverviewPage />} />
            <Route path="/guru/ppdb" element={<AdminPpdbListPage />} />
            <Route path="/guru/ppdb/:id" element={<AdminPpdbDetailPage />} />
            <Route path="/guru/konten" element={<AdminContentPage />} />
            <Route path="/guru/sekolah" element={<AdminSchoolPage />} />
            <Route path="/guru/profil" element={<TeacherDashboardPage />} />
          </Route>

          <Route
            path="/admin"
            element={
              <RequireRole role="admin">
                <DashboardLayout portalTitle="Panel Administrator" navItems={ADMIN_NAV} />
              </RequireRole>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="ppdb" element={<AdminPpdbListPage />} />
            <Route path="ppdb/:id" element={<AdminPpdbDetailPage />} />
            <Route path="konten" element={<AdminContentPage />} />
            <Route path="guru" element={<AdminTeacherPage />} />
            <Route path="sekolah" element={<AdminSchoolPage />} />
            <Route path="pengaturan" element={<AdminSettingsPage />} />
            <Route path="profil" element={<AccountProfilePage />} />
          </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
