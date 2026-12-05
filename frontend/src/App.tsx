import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthProvider } from '@/context/AuthContext';
import { WorkbenchProvider } from '@/context/WorkbenchContext';
import { DashboardPage } from '@/pages/DashboardPage';
import { EmployeeBehaviourPage } from '@/pages/EmployeeBehaviourPage';
import { InvestigationsPage } from '@/pages/InvestigationsPage';
import { LoginPage } from '@/pages/LoginPage';
import { ModelPerformancePage } from '@/pages/ModelPerformancePage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { TemporalAnalysisPage } from '@/pages/TemporalAnalysisPage';
import { ThreatDetectionPage } from '@/pages/ThreatDetectionPage';

export function App() {
  return (
    <AuthProvider>
      <WorkbenchProvider>
        <TooltipProvider delayDuration={200}>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/threat-detection" element={<ThreatDetectionPage />} />
                  <Route path="/employee-behaviour" element={<EmployeeBehaviourPage />} />
                  <Route path="/temporal-analysis" element={<TemporalAnalysisPage />} />
                  <Route path="/investigations" element={<InvestigationsPage />} />
                  <Route path="/model-performance" element={<ModelPerformancePage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </WorkbenchProvider>
    </AuthProvider>
  );
}

export default App;
