import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RequireAdmin from './components/RequireAdmin';
import AppShell, { NavigationFrame } from './components/AppShell';
import Landing from './pages/Landing';
import LoadingIndicator from './components/LoadingIndicator';
import usePageMeta from './hooks/usePageMeta';

// Route-level code splitting: the landing page ships in the initial bundle,
// every other screen loads on demand. This keeps the first paint small,
// especially on mobile. (AppShell/ProtectedRoute stay eager because they wrap
// most routes and are tiny.)
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const AuthCallback = lazy(() => import('./pages/AuthCallback'));
const ExamSelect = lazy(() => import('./pages/ExamSelect'));
const CatalogLanding = lazy(() => import('./pages/CatalogLanding'));
const SubjectSelect = lazy(() => import('./pages/SubjectSelect'));
const ChapterSelect = lazy(() => import('./pages/ChapterSelect'));
const Solve = lazy(() => import('./pages/Solve'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const MistakeNotebook = lazy(() => import('./pages/MistakeNotebook'));
const Flashcards = lazy(() => import('./pages/Flashcards'));
const PerformanceAnalysis = lazy(() => import('./pages/PerformanceAnalysis'));
const Suggestions = lazy(() => import('./pages/Suggestions'));
const MockTests = lazy(() => import('./pages/MockTests'));
const MockRunner = lazy(() => import('./pages/MockRunner'));
const MockResult = lazy(() => import('./pages/MockResult'));
const PYQExplorer = lazy(() => import('./pages/PYQExplorer'));
const RevisionPlanner = lazy(() => import('./pages/RevisionPlanner'));
const StudyPlan = lazy(() => import('./pages/StudyPlan'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminContent = lazy(() => import('./pages/admin/AdminContent'));
const AdminImport = lazy(() => import('./pages/admin/AdminImport'));
const TrustPage = lazy(() => import('./pages/TrustPage'));

function RouteFallback() {
  return <LoadingIndicator fullPage />;
}

function NotFound() {
  usePageMeta({ title: 'Page not found', description: 'This page could not be found. Browse Learnium’s available practice chapters.', noindex: true });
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
        <NavigationFrame>
        <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<TrustPage page="about" />} />
          <Route path="/privacy" element={<TrustPage page="privacy" />} />
          <Route path="/terms" element={<TrustPage page="terms" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Hybrid access: guests can browse the landing page and the
              exam → subject → chapter lists without signing in (allowGuest
              keeps the sidebar visible for guests too), but actually
              solving questions requires an account — /solve is protected
              and the questions/attempt APIs require a token, so progress,
              streaks, bookmarks, and mistakes always belong to a user. */}
          <Route path="/exams" element={<AppShell allowGuest><ExamSelect /></AppShell>} />
          {/* Dedicated, indexable per-exam landing pages (SEO) */}
          <Route path="/exams/:exam" element={<CatalogLanding />} />
          <Route path="/exams/:exam/:subject" element={<CatalogLanding />} />
          <Route path="/exams/:exam/:subject/:chapter" element={<CatalogLanding />} />
          <Route path="/exams/:exam/:subject/:chapter/practice" element={<CatalogLanding />} />
          <Route path="/exams/:examId/subjects" element={<AppShell allowGuest><SubjectSelect /></AppShell>} />
          <Route path="/subjects/:subjectId/chapters" element={<AppShell allowGuest><ChapterSelect /></AppShell>} />
          <Route
            path="/chapters/:chapterId/solve"
            element={
              <ProtectedRoute>
                <AppShell>
                  <Solve />
                </AppShell>
              </ProtectedRoute>
            }
          />

          {/* Protected — study shell with sidebar + top bar + mobile tabs */}
          <Route path="/flashcards" element={<AppShell><Flashcards /></AppShell>} />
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
        </Suspense>
        </NavigationFrame>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
