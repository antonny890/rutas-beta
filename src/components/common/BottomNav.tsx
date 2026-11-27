import React from 'react';
import { useApp } from '../../context/AppContext';
import { Map, Calculator, Route, Gauge, Compass, Ticket } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { currentRole, activeTab, setActiveTab, tickets, isGuest } = useApp();

  if (currentRole === 'admin') return null;

  const passengerTabs = [
    { id: 'map', label: 'Mapa', icon: Map },
    { id: 'plan', label: 'Tarifa', icon: Calculator },
    { id: 'routes', label: 'Rutas', icon: Route },
    { id: 'tickets', label: 'Boletos', icon: Ticket, badge: isGuest ? 0 : tickets.length },
  ];

  const driverTabs = [
    { id: 'hud', label: 'Cabina', icon: Gauge },
    { id: 'map', label: 'Mapa Flota', icon: Compass },
  ];

  const currentTabs = currentRole === 'conductor' ? driverTabs : passengerTabs;

  return (
    <nav
      aria-label="Navegación móvil"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-lg border-t border-slate-200 safe-bottom"
    >
      <div
        className={`h-full grid ${
          currentTabs.length === 2 ? 'grid-cols-2' : 'grid-cols-4'
        } items-center px-1`}
      >
        {currentTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const IconComponent = tab.icon;
          const badgeCount = 'badge' in tab ? (tab.badge as number) : 0;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative h-12 min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors duration-150 ${
                isActive
                  ? 'text-emerald-700 font-bold'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-emerald-600" />
              )}
              <div
                className={`relative px-3 py-1 rounded-full transition-colors ${
                  isActive ? 'bg-emerald-50 text-emerald-600' : 'text-slate-400'
                }`}
              >
                <IconComponent className="w-5 h-5" />
                {badgeCount > 0 && (
                  <span className="absolute -top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {badgeCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
