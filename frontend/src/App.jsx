import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from './components/common/ErrorBoundary';
import HomePage from './pages/Home/HomePage.jsx';
import LoginPage from './pages/Auth/LoginPage.jsx';
import EmailVerify from './pages/Auth/EmailVerify.jsx';
import RegisterPage from './pages/Auth/RegisterPage.jsx';
import ResetPassword from './pages/Auth/ResetPassword.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import AdminRoute from './components/auth/AdminRoute.jsx';
import DashboardPage from './pages/Dashboard/DashboardPage.jsx';
import DocumentListPage from './pages/Documents/DocumentListPage.jsx';
import DocumentDetailPage from './pages/Documents/DocumentDetailPage.jsx';
import ExamCalendarPage from './pages/ExamCalendar/ExamCalendarPage.jsx';
import FlashcardsListPage from './pages/Flashcards/FlashcardsListPage.jsx';
import FlashcardPage from './pages/Flashcards/FlashcardPage.jsx';
import QuizTakePage from './pages/Quizzes/QuizTakePage.jsx';
import QuizResultPage from './pages/Quizzes/QuizResultPage.jsx';
import ProfilePage from './pages/Profile/ProfilePage.jsx';
import NotesPage from './pages/Notes/NotesPage.jsx';
import ProgressPage from './pages/Progress/ProgressPage.jsx';
import Community from './pages/Community.jsx';
import CommunityDocumentDetail from './pages/CommunityDocumentDetail.jsx';
import MessagesPage from './pages/Messages/MessagesPage.jsx';
import NotFoundPage from './pages/Quizzes/NotFoundPage.jsx';
import AdminPage from './pages/Admin/AdminPage.jsx';
import AdminUsersPage from './pages/Admin/AdminUsersPage.jsx';
import AdminUserProgressPage from './pages/Admin/AdminUserProgressPage.jsx';
import { useAuth } from './context/AuthContext.jsx';

const App = () => {
  const { isAuthenticated, loading, user } = useAuth();
  const authenticatedHome = user?.role === 'admin' ? '/admin' : '/dashboard';

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <Router>
      <ErrorBoundary fallbackMessage="An unexpected error occurred. Please refresh the page.">
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#0f172a',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
            },
            success: {
              iconTheme: { primary: '#4f46e5', secondary: '#fff' },
            },
            error: {
              iconTheme: { primary: '#f43f5e', secondary: '#fff' },
            },
          }}
        />
        <Routes>
          <Route
            path="/"
            element={isAuthenticated ? <Navigate to={authenticatedHome} replace /> : <HomePage />}
          />

          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to={authenticatedHome} replace /> : <LoginPage />}
          />
          <Route
            path="/register"
            element={isAuthenticated ? <Navigate to={authenticatedHome} replace /> : <RegisterPage />}
          />
          <Route
            path="/email-verify"
            element={isAuthenticated ? <Navigate to={authenticatedHome} replace /> : <EmailVerify />}
          />
          <Route
            path="/reset-password"
            element={isAuthenticated ? <Navigate to={authenticatedHome} replace /> : <ResetPassword />}
          />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/documents" element={<DocumentListPage />} />
            <Route path="/documents/:id" element={<DocumentDetailPage />} />
            <Route path="/calendar" element={<ExamCalendarPage />} />
            <Route path="/exam-calendar" element={<Navigate to="/calendar" replace />} />
            <Route path="/favorites" element={<Navigate to="/calendar" replace />} />
            <Route path="/flashcards" element={<FlashcardsListPage />} />
            <Route path="/documents/:id/flashcards" element={<FlashcardPage />} />
            <Route path="/quizzes/:quizId" element={<QuizTakePage />} />
            <Route path="/quizzes/:quizId/results" element={<QuizResultPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/community" element={<Community />} />
            <Route path="/community/document/:id" element={<CommunityDocumentDetail />} />
            <Route path="/messages" element={<MessagesPage />} />
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/users/:id/progress" element={<AdminUserProgressPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </ErrorBoundary>
    </Router>
  );
};

export default App;
