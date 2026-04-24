import React from 'react'
import AppLayout from '../layout/AppLayout';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = () => {
    const { isAuthenticated, loading, user } = useAuth(); // Added 'user' here
    
    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
            </div>
        );
    }

    // 1. If not logged in, go to login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // 2. If logged in but NOT verified, go to email-verify
    if (user && user.role !== 'admin' && !user.isAccountVerified) {
        return <Navigate to="/email-verify" replace />;
    }

    // 3. Otherwise, show the AppLayout
    return (
        <AppLayout>
            <Outlet />
        </AppLayout>
    );
};

export default ProtectedRoute;
