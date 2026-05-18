import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ToastContainer } from 'react-toastify';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SuperAdminProvider, useSuperAdmin } from './context/SuperAdminContext';
import { PlatformAdminProvider, usePlatformAdmin } from './context/PlatformAdminContext';
import Layout from './shared/components/Layout/Layout';
import AdminLayout from './shared/components/Layout/AdminLayout';
import PublicLayout from './shared/components/Layout/PublicLayout';
import LoadingSpinner from './shared/components/DataDisplay/LoadingSpinner';

// Public pages
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

// Auth pages
import LoginForm from './features/auth/components/LoginForm';
import RegisterForm from './features/auth/components/RegisterForm';
import ForgotPasswordForm from './features/auth/components/ForgotPasswordForm';

// Dashboard and main pages
import Dashboard from './pages/Dashboard';
import ApartmentsPage from './pages/ApartmentsPage';
import TenantsPage from './pages/TenantsPage';
import PaymentsPage from './pages/PaymentsPage';
import ComplaintsPage from './pages/ComplaintsPage';
import ReportsPage from './pages/ReportsPage';
import InvoicesPage from './pages/InvoicesPage';
import ExpensesPage from './pages/ExpensesPage';
import VisitorsPage from './pages/VisitorsPage';
import StaffPage from './pages/StaffPage';
import NoticeBoardPage from './pages/NoticeBoardPage';
import SettingsPage from './pages/SettingsPage';
import SubscriptionPage from './pages/SubscriptionPage';
import HelpPage from './pages/HelpPage';

// Admin pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrganizationsPage from './pages/admin/AdminOrganizationsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminSuperAdminsPage from './pages/admin/AdminSuperAdminsPage';

// Platform Admin pages
import PlatformAdminLoginPage from './pages/platform-admin/PlatformAdminLoginPage';
import PlatformAdminDashboard from './pages/platform-admin/PlatformAdminDashboard';

// Misc pages
import UnauthorizedPage from './pages/UnauthorizedPage';

// Import Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected Admin Route
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useSuperAdmin();
  if (isLoading) return <div className="min-vh-100 d-flex align-items-center justify-content-center"><LoadingSpinner text="Loading..." /></div>;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return <AdminLayout>{children}</AdminLayout>;
};

// Protected Platform Admin Route
const PlatformAdminRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = usePlatformAdmin();
  if (isLoading) return <div className="min-vh-100 d-flex align-items-center justify-content-center"><LoadingSpinner text="Loading..." /></div>;
  if (!isAuthenticated) return <Navigate to="/platform-admin/login" replace />;
  return children;
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <LoadingSpinner text="Loading application..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Public Route Component (for auth pages)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <LoadingSpinner text="Loading..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// App Routes Component
const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public Marketing Pages */}
      <Route
        path="/"
        element={
          <PublicLayout>
            <HomePage />
          </PublicLayout>
        }
      />
      <Route
        path="/services"
        element={
          <PublicLayout>
            <ServicesPage />
          </PublicLayout>
        }
      />
      <Route
        path="/about"
        element={
          <PublicLayout>
            <AboutPage />
          </PublicLayout>
        }
      />
      <Route
        path="/contact"
        element={
          <PublicLayout>
            <ContactPage />
          </PublicLayout>
        }
      />

      {/* Auth Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginForm />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterForm />
          </PublicRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPasswordForm />
          </PublicRoute>
        }
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/apartments"
        element={
          <ProtectedRoute>
            <ApartmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tenants"
        element={
          <ProtectedRoute>
            <TenantsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <PaymentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/complaints"
        element={
          <ProtectedRoute>
            <ComplaintsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/noticeboard"
        element={
          <ProtectedRoute>
            <NoticeBoardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff"
        element={
          <ProtectedRoute>
            <StaffPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/visitors"
        element={
          <ProtectedRoute>
            <VisitorsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/expenses"
        element={
          <ProtectedRoute>
            <ExpensesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/invoices"
        element={
          <ProtectedRoute>
            <InvoicesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscription"
        element={
          <ProtectedRoute>
            <SubscriptionPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/help"
        element={
          <ProtectedRoute>
            <HelpPage />
          </ProtectedRoute>
        }
      />
      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/organizations" element={<AdminRoute><AdminOrganizationsPage /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
      <Route path="/admin/super-admins" element={<AdminRoute><AdminSuperAdminsPage /></AdminRoute>} />

      {/* Platform Admin Routes */}
      <Route path="/platform-admin/login" element={<PlatformAdminLoginPage />} />
      <Route path="/platform-admin/dashboard" element={<PlatformAdminRoute><PlatformAdminDashboard /></PlatformAdminRoute>} />

      {/* Unauthorized */}
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* 404 fallback */}
      <Route
        path="*"
        element={
          <PublicLayout>
            <div className="empty-state" style={{ paddingTop: '5rem' }}>
              <div className="empty-state-icon" style={{ width: 80, height: 80 }}>
                <span style={{ fontSize: '2rem' }}>404</span>
              </div>
              <div className="empty-state-title" style={{ fontSize: '1.25rem' }}>Page Not Found</div>
              <div className="empty-state-text">The page you're looking for doesn't exist.</div>
              <Link to={isAuthenticated ? "/dashboard" : "/"} className="btn btn-primary">
                {isAuthenticated ? "Go to Dashboard" : "Go Home"}
              </Link>
            </div>
          </PublicLayout>
        }
      />
    </Routes>
  );
};

// Main App Component
const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <PlatformAdminProvider>
        <SuperAdminProvider>
          <AuthProvider>
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <AppRoutes />
              <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
              />
            </Router>
          </AuthProvider>
        </SuperAdminProvider>
      </PlatformAdminProvider>
    </QueryClientProvider>
  );
};

export default App;