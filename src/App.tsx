import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './components/landing/LandingPage';
import { CommandBar } from './components/dashboard/CommandBar';
import { Sidebar } from './components/dashboard/Sidebar';
import { IntelligencePanel } from './components/dashboard/IntelligencePanel';
import { OverviewView } from './components/views/OverviewView';
import { LiveRiskMapView } from './components/views/LiveRiskMapView';
import { VulnerabilityView } from './components/views/VulnerabilityView';
import { ResourceIntelligenceView } from './components/views/ResourceIntelligenceView';
import { WhatIfSimulatorView } from './components/views/WhatIfSimulatorView';
import { RouteAccessibilityView } from './components/views/RouteAccessibilityView';
import { IncidentsView } from './components/views/IncidentsView';
import { CitizenPortalView } from './components/views/CitizenPortalView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { AdminView } from './components/views/AdminView';
import { ExplainableAIModal } from './components/modals/ExplainableAIModal';
import { AudioBroadcastModal } from './components/modals/AudioBroadcastModal';
import { NewIncidentModal } from './components/modals/NewIncidentModal';
import { EditFacilityModal } from './components/modals/EditFacilityModal';
import { UrgentAlertToast } from './components/dashboard/UrgentAlertToast';

const AppContent: React.FC = () => {
  const { page, activeTab, currentBreachAlert, dismissCurrentAlert } = useApp();

  if (page === 'landing') {
    return <LandingPage />;
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-[#080C14] text-slate-100 overflow-hidden font-sans">
      {/* Urgent Threshold Breach Floating Toast */}
      <UrgentAlertToast alert={currentBreachAlert} onDismiss={dismissCurrentAlert} />

      {/* Top Command Bar */}
      <CommandBar />

      {/* Main Workspace: Sidebar + Central Viewport + Contextual Intelligence Panel */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Central Viewport */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#080C14]">
          {activeTab === 'overview' && <OverviewView />}
          {activeTab === 'live-map' && <LiveRiskMapView />}
          {activeTab === 'vulnerability' && <VulnerabilityView />}
          {activeTab === 'resources' && <ResourceIntelligenceView />}
          {activeTab === 'what-if' && <WhatIfSimulatorView />}
          {activeTab === 'routes' && <RouteAccessibilityView />}
          {activeTab === 'incidents' && <IncidentsView />}
          {activeTab === 'citizen' && <CitizenPortalView />}
          {activeTab === 'analytics' && <AnalyticsView />}
          {activeTab === 'admin' && <AdminView />}
        </main>

        {/* Right Contextual Intelligence Panel */}
        <IntelligencePanel />
      </div>

      {/* Global Modals */}
      <ExplainableAIModal />
      <AudioBroadcastModal />
      <NewIncidentModal />
      <EditFacilityModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
