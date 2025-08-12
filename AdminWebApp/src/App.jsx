
import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import HomePage from '@/pages/HomePage';
import AdminDashboard from '@/pages/AdminDashboard';
import { Toaster } from '@/components/ui/toaster';
import RideDetailsPage from './pages/RideDetailsPage';

function App() {
  const location = useLocation();

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin/*" element={<AdminDashboard />}>
           <Route path="ride/:rideId" element={<RideDetailsPage />} />
        </Route>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
