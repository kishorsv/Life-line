import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ActiveTab } from '../../types';
import {
  LayoutDashboard,
  Map,
  Activity,
  Warehouse,
  Sliders,
  Compass,
  Radio,
  FileText,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Users,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    setPage,
    t,
    incidents,
    isMobileNavOpen,
    setIsMobileNavOpen,
  } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: t.tabOverview, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'live-map', label: t.tabLiveMap, icon: <Map className="w-4 h-4" /> },
    { id: 'vulnerability', label: t.tabVulnerability, icon: <Activity className="w-4 h-4" /> },
    { id: 'resources', label: t.tabResources, icon: <Warehouse className="w-4 h-4" /> },
    { id: 'what-if', label: t.tabWhatIf, icon: <Sliders className="w-4 h-4" /> },
    { id: 'routes', label: t.tabRoutes, icon: <Compass className="w-4 h-4" /> },
    {
      id: 'incidents',
      label: t.tabIncidents,
      icon: <Radio className="w-4 h-4" />,
      badge: incidents.filter((i) => i.severity === 'CRITICAL').length,
    },
    { id: 'citizen', label: t.tabCitizen, icon: <Users className="w-4 h-4" /> },
    { id: 'analytics', label: t.tabAnalytics, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'admin', label: t.tabAdmin, icon: <Settings className="w-4 h-4" /> },
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsMobileNavOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileNavOpen && (
        <div
          onClick={() => setIsMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs md:hidden animate-fade-in"
          aria-hidden="true"
        />
      )}

      <aside
        className={`bg-[#090D16] border-r border-slate-800 flex flex-col justify-between transition-all duration-200 select-none shrink-0 ${
          // Mobile: Drawer overlay when open, hidden otherwise
          isMobileNavOpen
            ? 'fixed inset-y-0 left-0 z-50 w-64 h-full shadow-2xl flex md:static md:z-auto md:h-[calc(100vh-4rem)]'
            : 'hidden md:flex h-[calc(100vh-4rem)]'
        } ${collapsed ? 'md:w-16' : 'md:w-60'}`}
      >
      {/* Top Menu Section */}
      <div className="p-3 space-y-1">
        <div className="flex items-center justify-between px-2 py-1 mb-2">
          {!collapsed && (
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
              Emergency CAD Modules
            </span>
          )}
          {/* Mobile close button */}
          <button
            onClick={() => setIsMobileNavOpen(false)}
            className="md:hidden p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors ml-auto"
            title="Close navigation"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {/* Desktop collapse toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:block p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors ml-auto"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <span className={isActive ? 'text-cyan-400' : 'text-slate-400'}>{item.icon}</span>
                {!collapsed && (
                  <span className="truncate flex-1 text-left">{item.label}</span>
                )}
                {!collapsed && item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white font-mono text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Status & Public Site Link */}
      <div className="p-3 border-t border-slate-800/80 space-y-2">
        {!collapsed && (
          <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[11px] font-semibold text-white">System Operational</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Sensors: 14 Nodes Syncing
            </div>
          </div>
        )}

        <button
          onClick={() => {
            setIsMobileNavOpen(false);
            setPage('landing');
          }}
          className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg border border-slate-800/80 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title="Return to Public Landing Page"
        >
          <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
          {!collapsed && <span>Public Landing Page</span>}
        </button>
      </div>
    </aside>
    </>
  );
};
