import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
  const stored = localStorage.getItem('loggedData');
  const userData = stored ? JSON.parse(stored) : null;

  // Update this line to check actual existing field inside userData
  const isAuthenticated =
    userData?.User_name || 
    userData?.username || 
    userData?.user?.username; // covers multiple common cases

  return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;
