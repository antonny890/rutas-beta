import React from 'react';
import { useApp } from '../../context/AppContext';
import { EnrutaLogo } from './EnrutaLogo';
import {
  Map,
  Calculator,
  Route,
  Gauge,
  Compass,
  ArrowLeftRight,
  Code2,
  Ticket,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    currentRole,
    currentUser,
    isGuest,
    activeTab,
    setActiveTab,
    logout,
    myDriverBus,
    buses,
    tickets,
  } = useApp();

  const passengerTabs = [
    { id: 'map', label: 'Mapa en Vivo', icon: <Map className="w-4 h-4" /> },
    { id: 'plan', label: 'Calcular Tarifa', icon: <Calculator className="w-4 h-4" /> },
    { id: 'routes', label: 'Rutas SIT', icon: <Route className="w-4 h-4" /> },
    {
      id: 'tickets',
      label: tickets.length > 0 && !isGuest ? `Mis Viajes (${tickets.length})` : 'Mis Viajes',
      icon: <Ticket className="w-4 h-4" />,
    },
  ];

  const driverTabs = [
    { id: 'hud', label: 'Cabina / HUD', icon: <Gauge className="w-4 h-4" /> },
    { id: 'map', label: 'Mapa de Flota', icon: <Compass className="w-4 h-4" /> },
  ];

  const desktopTabs =
    currentRole === 'pasajero'
      ? passengerTabs
      : currentRole === 'conductor'
      ? driverTabs
      : [];

  const onlineBusesCount = buses.filter((b) => b.isOnline).length;

  const roleContextText =
    currentRole === 'pasajero'
      ? isGuest
        ? `Consulta sin cuenta · ${onlineBusesCount} unidades en ruta`
        : `${currentUser.name.split(' ')[0]} · ${onlineBusesCount} unidades en ruta`
      : currentRole === 'conductor'
      ? `Conductor · ${myDriverBus.plate} (${myDriverBus.routeCode})`
      : 'Administración SIT Arequipa';

  return (
    <header className="sticky top-0 z-40 w-full h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shrink-0">
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Brand Wordmark (single line, clean) */}
        <div className="flex items-center gap-3 shrink-0">
          <EnrutaLogo size="sm" showTagline={false} />
        </div>

        {/* Zone 2: Desktop & Tablet Navigation (Hidden on mobile — mobile uses BottomNav) */}
        {desktopTabs.length > 0 ? (
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0"
          >
            {desktopTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className={isActive ? 'text-emerald-600' : 'text-slate-400'}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="hidden md:flex items-center text-xs font-medium text-slate-500 whitespace-nowrap">
            Consola Central · Supervisión y Tarifas SIT
          </div>
        )}

        {/* Zone 3: Right Context & Actions (Compact so mobile never overflows) */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden lg:inline-block text-xs font-medium text-slate-500 whitespace-nowrap mr-1">
            {roleContextText}
          </span>

          <a
            href="/api/docs"
            target="_blank"
            rel="noopener noreferrer"
            title="Documentación interactiva Swagger API"
            className="h-9 sm:h-9 px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="sm:hidden">API</span>
            <span className="hidden sm:inline">Swagger API</span>
          </a>

          <button
            onClick={logout}
            title={isGuest ? 'Iniciar sesión con cuenta' : 'Cambiar de perfil o cerrar sesión'}
            className={`h-9 min-w-[40px] px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 active:scale-95 rounded-xl font-semibold text-xs whitespace-nowrap shrink-0 border transition-all ${
              isGuest
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            <ArrowLeftRight className={`w-3.5 h-3.5 shrink-0 ${isGuest ? 'text-white' : 'text-slate-500'}`} />
            <span className="hidden sm:inline">{isGuest ? 'Iniciar Sesión' : 'Cambiar Rol'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
