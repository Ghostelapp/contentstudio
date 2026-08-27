import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ToastContainer } from './components/ToastContainer';
import { PaywallModal } from './components/PaywallModal';
import { OnboardingModal } from './components/OnboardingModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';

// Views
import { LandingPage } from './views/LandingPage';
import { DashboardView } from './views/DashboardView';
import { GeneratorView } from './views/GeneratorView';
import { GraphicsStudioView } from './views/GraphicsStudioView';
import { RewriteView } from './views/RewriteView';
import { PlannerView } from './views/PlannerView';
import { BrandVoiceView } from './views/BrandVoiceView';
import { ChatView } from './views/ChatView';
import { ProjectsView } from './views/ProjectsView';
import { HistoryView } from './views/HistoryView';
import { AdminView } from './views/AdminView';
import { SettingsView } from './views/SettingsView';
import { SupportChatView } from './views/SupportChatView';
import { MobileSimulatorWrapper } from './views/MobileSimulatorWrapper';
import { AdBanner } from './components/AdBanner';
import { BroadcastNotifier } from './components/BroadcastNotifier';

import { AuthModal } from './components/AuthModal';

const MainLayout: React.FC = () => {
  const { activeTab, deviceMode, token } = useApp();

  // If user is viewing the standalone marketing landing page or not authenticated
  if (activeTab === 'landing' || !token) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5]">
        <LandingPage />
        <ToastContainer />
        <PaywallModal />
        <GlobalSearchModal />
        <AuthModal />
      </div>
    );
  }

  return (
    <MobileSimulatorWrapper>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors">
        {/* Live Admin Broadcast Banner */}
        <BroadcastNotifier />

        {/* Top Navbar */}
        <Navbar />

        {/* Header Ad Banner Slot */}
        <div className="max-w-7xl w-full mx-auto px-4 pt-3">
          <AdBanner placementKey="headerBanner" />
        </div>

        <div className="flex-1 flex overflow-hidden max-w-7xl w-full mx-auto">
          {/* Desktop Left Sidebar Navigation */}
          {deviceMode === 'web' && <Sidebar />}

          {/* Main Viewport Container */}
          <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12">
            <div className="max-w-5xl mx-auto">
              {activeTab === 'dashboard' && <DashboardView />}
              {activeTab === 'create' && <GeneratorView />}
              {activeTab === 'graphics' && <GraphicsStudioView />}
              {activeTab === 'rewrite' && <RewriteView />}
              {activeTab === 'planner' && <PlannerView />}
              {activeTab === 'brandVoice' && <BrandVoiceView />}
              {activeTab === 'chat' && <ChatView />}
              {activeTab === 'projects' && <ProjectsView />}
              {activeTab === 'history' && <HistoryView />}
              {activeTab === 'support' && <SupportChatView />}
              {activeTab === 'admin' && <AdminView />}
              {activeTab === 'settings' && <SettingsView />}

              {/* Feed Ad Banner Slot */}
              <div className="mt-8">
                <AdBanner placementKey="feedBanner" />
              </div>
            </div>
          </main>
        </div>

        {/* Floating Bottom Banner Slot */}
        <AdBanner placementKey="bottomFloating" />

        {/* Mobile Bottom Navigation Bar */}
        <MobileBottomNav />

        {/* Global Modals & Notifications */}
        <ToastContainer />
        <PaywallModal />
        <OnboardingModal />
        <GlobalSearchModal />
      </div>
    </MobileSimulatorWrapper>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
