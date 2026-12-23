import { useMemo, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ParentChildProvider } from './context/ParentChildContext';
import Navbar from './components/Navbar';
import PublicLayout from './layouts/PublicLayout';
import PublicSite from './pages/PublicSite';
import BookDemoPage from './pages/public/BookDemoPage';
import ContactPage from './pages/public/ContactPage';
import FAQPage from './pages/public/FAQPage';
import EventsPage from './pages/public/Events/EventsPage';
import EventDetailPage from './pages/public/Events/EventDetailPage';
import HelpPage from './pages/public/HelpPage';
import CampusLifePage from './pages/public/CampusLife/CampusLifePage';
import GalleryPage from './pages/public/Gallery/GalleryPage';
import PricingPage from './pages/public/PricingPage';
import LegalPage from './pages/public/LegalPage';
import NotFoundPage from './pages/public/NotFoundPage';
import LoginPage, { roleHomePath } from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from './pages/StudentsPage';
import AttendancePage from './pages/AttendancePage';
import FeesPage from './pages/FeesPage';
import AgentsPage from './pages/AgentsPage';
import LeadsPage from './pages/LeadsPage';
import AssignmentsPage from './pages/AssignmentsPage';
import CmsPage from './pages/CmsPage';
import AuditLogsPage from './pages/AuditLogsPage';
import ProfilePage from './pages/ProfilePage';
import StudentDashboardPage from './pages/student/StudentDashboardPage';
import StudentAttendancePage from './pages/student/StudentAttendancePage';
import StudentAcademicsPage from './pages/student/StudentAcademicsPage';
import StudentMaterialsPage from './pages/student/StudentMaterialsPage';
import MaterialsManagePage from './pages/MaterialsManagePage';
import StaffDashboardPage from './pages/staff/StaffDashboardPage';
import StaffFeeCounterPage from './pages/staff/StaffFeeCounterPage';
import StaffReconciliationPage from './pages/staff/StaffReconciliationPage';
import ParentDashboardPage from './pages/parent/ParentDashboardPage';
import ParentChildrenPage from './pages/parent/ParentChildrenPage';
import ParentAttendancePage from './pages/parent/ParentAttendancePage';
import ParentAcademicsPage from './pages/parent/ParentAcademicsPage';
import ParentFeesPage from './pages/parent/ParentFeesPage';
import ParentNotificationsPage from './pages/parent/ParentNotificationsPage';
import ParentProfilePage from './pages/parent/ParentProfilePage';
import TeacherDashboardPage from './pages/teacher/TeacherDashboardPage';
import TeacherStudentsPage from './pages/teacher/TeacherStudentsPage';
import TeacherAttendancePage from './pages/teacher/TeacherAttendancePage';
import TeacherAssignmentsPage from './pages/teacher/TeacherAssignmentsPage';
import TeacherProfilePage from './pages/teacher/TeacherProfilePage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminGovernancePage from './pages/admin/AdminGovernancePage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

const ROLE_NAV = {
  ADMIN: [
    { path: '/portal/admin', label: 'My Dashboard' },
    { path: '/portal/admin/governance', label: 'Governance' },
    { path: '/portal/admin/students', label: 'Student 360' },
    { path: '/portal/admin/attendance', label: 'Attendance' },
    { path: '/portal/admin/academics', label: 'Academics' },
    { path: '/portal/admin/materials', label: 'Materials' },
    { path: '/portal/admin/fees', label: 'Fees & Finance' },
    { path: '/portal/admin/admissions', label: 'Admissions' },
    { path: '/portal/admin/agents', label: 'Agent Approvals' },
    { path: '/portal/admin/cms', label: 'CMS' },
    { path: '/portal/admin/audit', label: 'Audit Logs' },
    { path: '/portal/admin/reports', label: 'Reports' },
    { path: '/portal/admin/profile', label: 'My Profile' },
  ],
  TEACHER: [
    { path: '/portal/teacher', label: 'My Desk' },
    { path: '/portal/teacher/students', label: 'Student 360' },
    { path: '/portal/teacher/attendance', label: 'Daily Roll Call' },
    { path: '/portal/teacher/assignments', label: 'Assignments & Drafts' },
    { path: '/portal/teacher/materials', label: 'Materials' },
    { path: '/portal/teacher/profile', label: 'My Profile' },
  ],
  PARENT: [
    { path: '/portal/parent', label: 'My Dashboard' },
    { path: '/portal/parent/children', label: 'My Children' },
    { path: '/portal/parent/attendance', label: 'Attendance' },
    { path: '/portal/parent/academics', label: 'Academics' },
    { path: '/portal/parent/fees', label: 'Fees & Payments' },
    { path: '/portal/parent/notifications', label: 'Notifications' },
    { path: '/portal/parent/profile', label: 'My Profile' },
  ],
  STUDENT: [
    { path: '/portal/student', label: 'My Desk' },
    { path: '/portal/student/profile', label: 'Profile' },
    { path: '/portal/student/attendance', label: 'Attendance' },
    { path: '/portal/student/academics', label: 'Assignments & Marks' },
    { path: '/portal/student/materials', label: 'Study Materials' },
  ],
  STAFF: [
    { path: '/portal/staff', label: 'My Desk' },
    { path: '/portal/staff/admissions', label: 'Admissions Leads' },
    { path: '/portal/staff/fee-counter', label: 'Fee Counter' },
    { path: '/portal/staff/reconciliation', label: 'Reconciliation' },
    { path: '/portal/staff/profile', label: 'My Profile' },
  ],
};

function PortalLayout({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const navItems = useMemo(() => ROLE_NAV[user?.role] || [], [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center">
        <div className="text-xs font-mono uppercase tracking-wider text-brand-accent">
          Initializing SchoolOS...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={roleHomePath(user.role)} replace />;
  }

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark">
      <Navbar navItems={navItems} />
      <main className="container mx-auto px-4 sm:px-6 max-w-6xl py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

function DashboardWithRouter() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const base = roleHomePath(user?.role);

  const handleNavigate = (tab) => {
    const map = {
      students: `${base}/${user?.role === 'PARENT' ? 'children' : 'students'}`,
      fees: `${base}/fees`,
      agents: `${base}/agents`,
    };
    navigate(map[tab] || base);
  };

  return <DashboardPage onNavigate={handleNavigate} />;
}

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Website Routes wrapped in shared PublicLayout */}
          <Route path="/" element={<PublicLayout><PublicSite /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><PublicSite /></PublicLayout>} />
          <Route path="/academics" element={<PublicLayout><PublicSite /></PublicLayout>} />
          <Route path="/academics/programs" element={<PublicLayout><PublicSite /></PublicLayout>} />
          <Route path="/pricing" element={<PublicLayout><PricingPage /></PublicLayout>} />
          <Route path="/faculty" element={<PublicLayout><PublicSite /></PublicLayout>} />
          <Route path="/admissions" element={<PublicLayout><PublicSite /></PublicLayout>} />
          <Route path="/campus-life" element={<PublicLayout><CampusLifePage /></PublicLayout>} />
          <Route path="/facilities" element={<PublicLayout><CampusLifePage /></PublicLayout>} />
          <Route path="/gallery" element={<PublicLayout><GalleryPage /></PublicLayout>} />
          <Route path="/book-demo" element={<PublicLayout><BookDemoPage /></PublicLayout>} />
          <Route path="/faq" element={<PublicLayout><FAQPage /></PublicLayout>} />
          <Route path="/events" element={<PublicLayout><EventsPage /></PublicLayout>} />
          <Route path="/events/:slug" element={<PublicLayout><EventDetailPage /></PublicLayout>} />
          <Route path="/news/:slug" element={<PublicLayout><EventDetailPage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
          <Route path="/help" element={<PublicLayout><HelpPage /></PublicLayout>} />
          <Route path="/privacy-policy" element={<PublicLayout><LegalPage /></PublicLayout>} />
          <Route path="/terms" element={<PublicLayout><LegalPage /></PublicLayout>} />
          <Route path="/login" element={<LoginPage />} />

          {/* Role 1: Admin Portal */}
          <Route path="/portal/admin" element={<PortalLayout allowedRoles={['ADMIN']}><AdminDashboardPage /></PortalLayout>} />
          <Route path="/portal/admin/governance" element={<PortalLayout allowedRoles={['ADMIN']}><AdminGovernancePage /></PortalLayout>} />
          <Route path="/portal/admin/staff" element={<PortalLayout allowedRoles={['ADMIN']}><AdminGovernancePage /></PortalLayout>} />
          <Route path="/portal/admin/students" element={<PortalLayout allowedRoles={['ADMIN']}><StudentsPage /></PortalLayout>} />
          <Route path="/portal/admin/attendance" element={<PortalLayout allowedRoles={['ADMIN']}><AttendancePage /></PortalLayout>} />
          <Route path="/portal/admin/academics" element={<PortalLayout allowedRoles={['ADMIN']}><AssignmentsPage /></PortalLayout>} />
          <Route path="/portal/admin/materials" element={<PortalLayout allowedRoles={['ADMIN']}><MaterialsManagePage /></PortalLayout>} />
          <Route path="/portal/admin/fees" element={<PortalLayout allowedRoles={['ADMIN']}><FeesPage /></PortalLayout>} />
          <Route path="/portal/admin/finance" element={<PortalLayout allowedRoles={['ADMIN']}><FeesPage /></PortalLayout>} />
          <Route path="/portal/admin/admissions" element={<PortalLayout allowedRoles={['ADMIN']}><LeadsPage /></PortalLayout>} />
          <Route path="/portal/admin/agents" element={<PortalLayout allowedRoles={['ADMIN']}><AgentsPage /></PortalLayout>} />
          <Route path="/portal/admin/agent-approvals" element={<PortalLayout allowedRoles={['ADMIN']}><AgentsPage /></PortalLayout>} />
          <Route path="/portal/admin/cms" element={<PortalLayout allowedRoles={['ADMIN']}><CmsPage /></PortalLayout>} />
          <Route path="/portal/admin/audit" element={<PortalLayout allowedRoles={['ADMIN']}><AuditLogsPage /></PortalLayout>} />
          <Route path="/portal/admin/audit-logs" element={<PortalLayout allowedRoles={['ADMIN']}><AuditLogsPage /></PortalLayout>} />
          <Route path="/portal/admin/reports" element={<PortalLayout allowedRoles={['ADMIN']}><AdminReportsPage /></PortalLayout>} />
          <Route path="/portal/admin/profile" element={<PortalLayout allowedRoles={['ADMIN']}><AdminProfilePage /></PortalLayout>} />

          {/* Role 2: Teacher Portal */}
          <Route path="/portal/teacher" element={<PortalLayout allowedRoles={['TEACHER']}><TeacherDashboardPage /></PortalLayout>} />
          <Route path="/portal/teacher/students" element={<PortalLayout allowedRoles={['TEACHER']}><TeacherStudentsPage /></PortalLayout>} />
          <Route path="/portal/teacher/attendance" element={<PortalLayout allowedRoles={['TEACHER']}><TeacherAttendancePage /></PortalLayout>} />
          <Route path="/portal/teacher/assignments" element={<PortalLayout allowedRoles={['TEACHER']}><TeacherAssignmentsPage /></PortalLayout>} />
          <Route path="/portal/teacher/academics" element={<PortalLayout allowedRoles={['TEACHER']}><TeacherAssignmentsPage /></PortalLayout>} />
          <Route path="/portal/teacher/materials" element={<PortalLayout allowedRoles={['TEACHER']}><MaterialsManagePage /></PortalLayout>} />
          <Route path="/portal/teacher/admissions" element={<PortalLayout allowedRoles={['TEACHER']}><LeadsPage /></PortalLayout>} />
          <Route path="/portal/teacher/agents" element={<PortalLayout allowedRoles={['TEACHER']}><AgentsPage /></PortalLayout>} />
          <Route path="/portal/teacher/profile" element={<PortalLayout allowedRoles={['TEACHER']}><TeacherProfilePage /></PortalLayout>} />

          {/* Role 3: Parent Portal */}
          <Route path="/portal/parent" element={<PortalLayout allowedRoles={['PARENT']}><ParentChildProvider><ParentDashboardPage /></ParentChildProvider></PortalLayout>} />
          <Route path="/portal/parent/children" element={<PortalLayout allowedRoles={['PARENT']}><ParentChildProvider><ParentChildrenPage /></ParentChildProvider></PortalLayout>} />
          <Route path="/portal/parent/attendance" element={<PortalLayout allowedRoles={['PARENT']}><ParentChildProvider><ParentAttendancePage /></ParentChildProvider></PortalLayout>} />
          <Route path="/portal/parent/academics" element={<PortalLayout allowedRoles={['PARENT']}><ParentChildProvider><ParentAcademicsPage /></ParentChildProvider></PortalLayout>} />
          <Route path="/portal/parent/fees" element={<PortalLayout allowedRoles={['PARENT']}><ParentChildProvider><ParentFeesPage /></ParentChildProvider></PortalLayout>} />
          <Route path="/portal/parent/notifications" element={<PortalLayout allowedRoles={['PARENT']}><ParentChildProvider><ParentNotificationsPage /></ParentChildProvider></PortalLayout>} />
          <Route path="/portal/parent/profile" element={<PortalLayout allowedRoles={['PARENT']}><ParentChildProvider><ParentProfilePage /></ParentChildProvider></PortalLayout>} />

          {/* Role 4: Student Portal */}
          <Route path="/portal/student" element={<PortalLayout allowedRoles={['STUDENT']}><StudentDashboardPage /></PortalLayout>} />
          <Route path="/portal/student/profile" element={<PortalLayout allowedRoles={['STUDENT']}><ProfilePage /></PortalLayout>} />
          <Route path="/portal/student/attendance" element={<PortalLayout allowedRoles={['STUDENT']}><StudentAttendancePage /></PortalLayout>} />
          <Route path="/portal/student/academics" element={<PortalLayout allowedRoles={['STUDENT']}><StudentAcademicsPage /></PortalLayout>} />
          <Route path="/portal/student/materials" element={<PortalLayout allowedRoles={['STUDENT']}><StudentMaterialsPage /></PortalLayout>} />

          {/* Role 5: Staff Portal */}
          <Route path="/portal/staff" element={<PortalLayout allowedRoles={['STAFF']}><StaffDashboardPage /></PortalLayout>} />
          <Route path="/portal/staff/admissions" element={<PortalLayout allowedRoles={['STAFF']}><LeadsPage /></PortalLayout>} />
          <Route path="/portal/staff/students" element={<PortalLayout allowedRoles={['STAFF']}><StudentsPage /></PortalLayout>} />
          <Route path="/portal/staff/fee-counter" element={<PortalLayout allowedRoles={['STAFF']}><StaffFeeCounterPage /></PortalLayout>} />
          <Route path="/portal/staff/fees" element={<PortalLayout allowedRoles={['STAFF']}><StaffFeeCounterPage /></PortalLayout>} />
          <Route path="/portal/staff/reconciliation" element={<PortalLayout allowedRoles={['STAFF']}><StaffReconciliationPage /></PortalLayout>} />
          <Route path="/portal/staff/profile" element={<PortalLayout allowedRoles={['STAFF']}><ProfilePage /></PortalLayout>} />

          {/* 404 Not Found */}
          <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
