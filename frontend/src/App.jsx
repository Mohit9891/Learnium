import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RequireAdmin from './components/RequireAdmin';
import AppShell from './components/AppShell';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AuthCallback from './pages/AuthCallback';
import ExamSelect from './pages/ExamSelect';
import SubjectSelect from './pages/SubjectSelect';
import ChapterSelect from './pages/ChapterSelect';
import Solve from './pages/Solve';
import Dashboard from './pages/Dashboard';
import MistakeNotebook from './pages/MistakeNotebook';
import PerformanceAnalysis from './pages/PerformanceAnalysis';
import Suggestions from './pages/Suggestions';
import MockTests from './pages/MockTests';
import MockRunner from './pages/MockRunner';
import MockResult from './pages/MockResult';
import PYQExplorer from './pages/PYQExplorer';
import RevisionPlanner from './pages/RevisionPlanner';
import StudyPlan from './pages/StudyPlan';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Upgrade from './pages/Upgrade';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminContent from './pages/admin/AdminContent';
import AdminImport from './pages/admin/AdminImport';

function NotFound() {
  return (
    <div className="bg-white min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <p className="font-display font-bold text-heading-xl text-ink-deep mb-2">Page not found</p>
        <Link to="/" className="text-violet font-medium">
          ← Back home
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Public — anyone can browse and solve without signing in.
              Anonymous attempts are graded but not stored (tracked:false);
              sign-in enables progress, streaks, bookmarks, and mistakes.
              allowGuest keeps the sidebar visible for guests too. */}
          <Route path="/exams" element={<AppShell allowGuest><ExamSelect /></AppShell>} />
          <Route path="/exams/:examId/subjects" element={<AppShell allowGuest><SubjectSelect /></AppShell>} />
          <Route path="/subjects/:subjectId/chapters" element={<AppShell allowGuest><ChapterSelect /></AppShell>} />
          <Route path="/chapters/:chapterId/solve" element={<AppShell allowGuest><Solve /></AppShell>} />

          {/* Protected — study shell with sidebar + top bar + mobile tabs */}
          <Route
            path="/dashboard"
            element={
              <AppShell>
                  <Dashboard />
                </AppShell>
            }
          />
          <Route
            path="/mistakes"
            element={
              <AppShell>
                  <MistakeNotebook />
                </AppShell>
            }
          />
          <Route
            path="/analysis"
            element={
              <AppShell>
                  <PerformanceAnalysis />
                </AppShell>
            }
          />
          <Route
            path="/suggestions"
            element={
              <AppShell>
                  <Suggestions />
                </AppShell>
            }
          />
          <Route
            path="/mocks"
            element={
              <AppShell>
                  <MockTests />
                </AppShell>
            }
          />
          <Route
            path="/mocks/run"
            element={
              <ProtectedRoute>
                <AppShell>
                  <MockRunner />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mocks/result"
            element={
              <ProtectedRoute>
                <AppShell>
                  <MockResult />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/pyq"
            element={
              <AppShell>
                  <PYQExplorer />
                </AppShell>
            }
          />
          <Route
            path="/revision"
            element={
              <AppShell>
                  <RevisionPlanner />
                </AppShell>
            }
          />
          <Route
            path="/plan"
            element={
              <AppShell>
                  <StudyPlan />
                </AppShell>
            }
          />
          <Route
            path="/profile"
            element={
              <AppShell>
                  <Profile />
                </AppShell>
            }
          />
          <Route
            path="/settings"
            element={
              <AppShell>
                  <Settings />
                </AppShell>
            }
          />
          {/* Paid features — reachable while signed out so the sidebar (and the
              upgrade path) stays visible for guests too. */}
          <Route
            path="/upgrade"
            element={
              <AppShell allowGuest>
                <Upgrade />
              </AppShell>
            }
          />

          {/* Admin — requires role=admin (see RequireAdmin + ADMIN_EMAILS bootstrap) */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="import" element={<AdminImport />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
