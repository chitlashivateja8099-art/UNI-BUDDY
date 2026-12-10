import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AssistantProvider } from './context/AssistantContext';
import { Navbar } from './components/Navbar';
import { AssistantPanel } from './components/AssistantPanel';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExploreUniversitiesPage } from './pages/ExploreUniversitiesPage';
import { UniversityProfilePage } from './pages/UniversityProfilePage';
import { FaqPage } from './pages/FaqPage';
import { ComparePage } from './pages/ComparePage';
import { AboutPage } from './pages/AboutPage';
import { ProfilePage } from './pages/ProfilePage';
import { CampusMapPage } from './pages/CampusMapPage';
import { EnquiryPage } from './pages/EnquiryPage';
import { AdminEnquiriesPage } from './pages/AdminEnquiriesPage';

function AppShell() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-3 border-[#D8C7B0] border-t-[#4A2E1B] animate-spin" />
        <p className="font-editorial text-xl font-semibold text-[#4A2E1B]">
          Loading UniBuddy...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <AssistantProvider>
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col">
        <Navbar />
        <div className="flex-1 max-w-[1600px] w-full mx-auto flex">
          <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/universities" element={<ExploreUniversitiesPage />} />
              <Route path="/universities/:slug" element={<UniversityProfilePage />} />
              <Route path="/maps" element={<CampusMapPage />} />
              <Route path="/maps/:slug" element={<CampusMapPage />} />
              <Route path="/faqs" element={<FaqPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/enquiries" element={<EnquiryPage />} />
              <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <AssistantPanel />
        </div>
      </div>
    </AssistantProvider>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
