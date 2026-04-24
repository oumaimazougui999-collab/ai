import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/Home/HomePage.jsx'; 
import { Toaster } from 'react-hot-toast';
import LoginPage from './pages/Auth/LoginPage.jsx';
import EmailVerify from './pages/Auth/EmailVerify.jsx'

import RegisterPage from './pages/Auth/RegisterPage.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import AdminRoute from './components/auth/AdminRoute.jsx';
import DashboardPage from './pages/Dashboard/DashboardPage.jsx';
import DocumentListPage from './pages/Documents/DocumentListPage.jsx';
import DocumentDetailPage from './pages/Documents/DocumentDetailPage.jsx';
import FlashcardsListPage from './pages/Flashcards/FlashcardsListPage.jsx';
import FlashcardPage from './pages/Flashcards/FlashcardPage.jsx';
import QuizTakePage from './pages/Quizzes/QuizTakePage.jsx';
import QuizResultPage from './pages/Quizzes/QuizResultPage.jsx';
import ProfilePage from './pages/Profile/ProfilePage.jsx';
import NotFoundPage from './pages/Quizzes/NotFoundPage.jsx';
import AdminPage from './pages/Admin/AdminPage.jsx';
import AdminUserProgressPage from './pages/Admin/AdminUserProgressPage.jsx';
import { useAuth } from './context/AuthContext.jsx';
import ResetPassword from './pages/Auth/ResetPassword.jsx';

const App = () => {
  const { isAuthenticated, loading, user } = useAuth();
  const authenticatedHome = user?.role === 'admin'
    ? '/admin'
    : !user?.isAccountVerified
      ? '/email-verify'
      : '/dashboard';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <Toaster />
      <Routes>
        {/* 2. Route d'accueil (Vitrine du projet) */}
        <Route 
          path="/" 
          element={isAuthenticated ? <Navigate to={authenticatedHome} replace /> : <HomePage />} 
        />

        {/* 3. Login & Register (Rediriger vers dashboard si déjà connecté) */}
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
          element={!isAuthenticated ? <Navigate to="/login" replace /> : user?.role === 'admin' || user?.isAccountVerified ? <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace /> : <EmailVerify />} 
        />
        <Route 
          path="/reset-password" 
          element={isAuthenticated ? <Navigate to={authenticatedHome} replace /> : <ResetPassword />} 
        />
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/documents" element={<DocumentListPage />} />
          <Route path="/documents/:id" element={<DocumentDetailPage />} />
          <Route path="/flashcards" element={<FlashcardsListPage />} />
          <Route path="/documents/:id/flashcards" element={<FlashcardPage />} />
          <Route path="/quizzes/:quizId" element={<QuizTakePage />} />
          <Route path="/quizzes/:quizId/results" element={<QuizResultPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/users/:id/progress" element={<AdminUserProgressPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}

export default App;
