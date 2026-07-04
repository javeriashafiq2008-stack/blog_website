import React from 'react';
import { Navigate, Outlet } from 'react-router';
import { useSelector } from 'react-redux';

export default function ProtectedRoutes() {
  const token = useSelector((state) => state.authentication.authentication.token);

  return token ? <Outlet /> : <Navigate to="/login" replace />;
}
