import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { store } from './store';
import { Sidebar } from './components/layout/Sidebar';
import { SplitLayout } from './components/layout/SplitLayout';
import { DashboardPage } from './pages/DashboardPage';
import { ComplaintsListPage } from './pages/ComplaintsListPage';
import { ComplaintDetailPage } from './pages/ComplaintDetailPage';
import { ToastContainer } from './components/shared/ToastContainer';

const AppContent: React.FC = () => {
  return (
    <div className="h-screen w-screen flex flex-col bg-[#F7F8FA] overflow-hidden font-sans">
      {/* Top slim bar for branding on small screens */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/complaints" element={<ComplaintsListPage />} />
            <Route path="/complaints/new" element={<SplitLayout />} />
            <Route path="/complaints/:id" element={<ComplaintDetailPage />} />
          </Routes>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
};

export default App;
