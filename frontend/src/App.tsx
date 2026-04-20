/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { DocumentManagement } from '@/pages/DocumentManagement';
import { FlowAnalysis } from '@/pages/FlowAnalysis';
import { TestScenarios } from '@/pages/TestScenarios';
import { YamlExport } from '@/pages/YamlExport';
import { AuthPage } from '@/pages/Auth/AuthPage';
import { useAuthStore } from '@/store/useAuthStore';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, isInitialized } = useAuthStore();

  if (!isInitialized) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>;
  }

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        
        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<DocumentManagement />} />
          <Route path="flow-analysis" element={<FlowAnalysis />} />
          <Route path="test-scenarios" element={<TestScenarios />} />
          <Route path="yaml-export" element={<YamlExport />} />
        </Route>
      </Routes>
    </Router>
  );
}
