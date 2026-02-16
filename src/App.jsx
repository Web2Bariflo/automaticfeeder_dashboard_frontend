import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AutomaticFeederDashboard from './pages/Automaticfeeder';
import LogIn from './pages/Login';
import ProtectedRoute from './pages/ProtectedRoute';

const App = () => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

  return (
      <Router>
        <Routes>
          {/* Login always open */}
          <Route path="/" element={<LogIn />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
          
            <Route path="/feeder" element={<AutomaticFeederDashboard />} />
          </Route>
        </Routes>
      </Router>
  );
};

export default App;
