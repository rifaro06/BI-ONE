import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  FileUp,
  LayoutDashboard,
  Megaphone,
  Newspaper,
  User,
  Users,
} from 'lucide-react';
import { AuthProvider, dashboardPathForRole, useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/common/UI';
import { PublicLayout } from '../components/layout/PublicLayout';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { HomePage } from '../pages/public/HomePage';
import { ProfilePage } from '../pages/public/ProfilePage';
import { ProgramPage } from '../pages/public/ProgramPage';
import { TeachersPage } from '../pages/public/TeachersPage';
import { FacilitiesPage } from '../pages/public/FacilitiesPage';
import { ActivitiesPage } from '../pages/public/ActivitiesPage';
import { NewsPage } from '../pages/public/NewsPage';
import { NewsDetailPage } from '../pages/public/NewsDetailPage';
import { AgendaPage } from '../pages/public/AgendaPage';
import { GalleryPage } from '../pages/public/GalleryPage';
import { ContactPage } from '../pages/public/ContactPage';
import { PpdbInfoPage } from '../pages/public/PpdbInfoPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage';
import { PpdbFormPage } from '../pages/student/PpdbFormPage';
import { PpdbDocumentsPage } from '../pages/student/PpdbDocumentsPage';
import { StudentAnnouncementPage } from '../pages/student/StudentAnnouncementPage';
import { AccountProfilePage } from '../pages/student/AccountProfilePage';
import { TeacherDashboardPage } from '../pages/teacher/TeacherDashboardPage';
import { TeacherOverviewPage } from '../pages/teacher/TeacherOverviewPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminPpdbListPage } from '../pages/admin/AdminPpdbListPage';
import { AdminPpdbDetailPage } from '../pages/admin/AdminPpdbDetailPage';
import { AdminSchoolPage } from '../pages/admin/AdminSchoolPage';
import { AdminTeacherPage } from '../pages/admin/AdminTeacherPage';
import { AdminContentPage } from '../pages/admin/AdminContentPage';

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
  { to: '/admin/profil', label: 'Profil Akun Admin', icon: User },
];

export function AppRouter() {
  return (
    <BrowserRouter>
      <RouteTitleSync />
      <AuthProvider>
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
            <Route path="profil" element={<AccountProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
