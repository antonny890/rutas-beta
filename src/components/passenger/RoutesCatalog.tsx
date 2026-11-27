import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TransitRoute, BusStop } from '../../types';
import { estimateStopEtas } from '../../utils/geoUtils';
import {
  Route as RouteIcon,
  Clock,
  Navigation,
  ChevronRight,
  Bus,
} from 'lucide-react';

export const RoutesCatalog: React.FC = () => {
  const {
    routes,
    selectedRoute,
    setSelectedRoute,
    setRouteFilterId,
    setActiveTab,
    showToast,
    buses,
  } = useApp();
  const [filterCategory, setFilterCategory] = useState<'Todos' | 'Troncal' | 'Alimentadora'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRoutes = routes.filter((route) => {
    if (route.isActive === false) return false;
    const matchesCategory = filterCategory === 'Todos' || route.category === filterCategory;
    const matchesSearch =
      route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.stops.some((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleSelectRoute = (route: TransitRoute) => {
    setSelectedRoute(route);
    setRouteFilterId(route.id);
    showToast(`Visualizando trazado de ${route.code} en mapa`, 'info');
  };

  return (
    <div className="flex flex-col h-full bg-white md:border-r border-slate-200 overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/60 sticky top-0 z-10 backdrop-blur-md">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 bg-sky-100 text-sky-700 rounded-xl">
            <RouteIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              Catálogo de Rutas Oficiales
            </h2>
            <p className="text-xs text-slate-500">
              Red troncal y alimentadora SIT Arequipa con tiempos de llegada
            </p>
          </div>
        </div>

        <input
          type="text"
          placeholder="Buscar por ruta o paradero (ej. Zamácola, C-1)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full min-h-[44px] text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 mb-2.5"
        />

        <div className="flex items-center gap-1 p-1 bg-slate-200/60 rounded-xl text-xs font-semibold">
          {(['Todos', 'Troncal', 'Alimentadora'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`flex-1 min-h-[38px] py-1.5 px-2 rounded-lg text-center whitespace-nowrap transition-all ${
                filterCategory === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Routes List */}
      <div className="p-4 space-y-3">
        {filteredRoutes.map((route) => {
          const isSelected = selectedRoute?.id === route.id;
          const activeUnitsOnRoute = buses.filter((b) => b.routeId === route.id && b.isOnline);

          return (
            <div
              key={route.id}
              onClick={() => handleSelectRoute(route)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'border-sky-500 bg-sky-50/40 shadow-sm ring-1 ring-sky-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-xs shadow-xs"
                    style={{ backgroundColor: route.color }}
                  >
                    {route.code}
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    {route.category}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 flex items-center gap-1 tabular-nums">
                    <Bus className="w-3.5 h-3.5 text-sky-600" />
                    <b>{activeUnitsOnRoute.length}</b> en servicio
                  </span>
                </div>
              </div>

              <h3 className="font-bold text-slate-900 text-sm mb-2 leading-snug">
                {route.name}
              </h3>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-2 text-[11px] text-slate-500 mb-1">
                <span className="flex items-center gap-1 tabular-nums">
                  <Navigation className="w-3 h-3 text-slate-400" />
                  {route.lengthKm} km
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  cada {route.frequencyMinutes}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Ref: S/ {route.fixedFare.toFixed(2)}</span>
              </div>

              {/* Stops & Live ETAs */}
              {isSelected && (
                <div className="mt-3 pt-3 border-t border-sky-100/80 space-y-2">
                  <span className="text-[11px] font-bold text-sky-900 uppercase tracking-wider block">
                    Paraderos Autorizados y Próximo Bus ({route.stops.length})
                  </span>

                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {route.stops.map((stop: BusStop) => {
                      const etas = estimateStopEtas(stop, route.id, buses);
                      const nextEta = etas[0];

                      return (
                        <div
                          key={stop.id}
                          className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-100 text-xs text-slate-700"
                        >
                          <span
                            className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0"
                            style={{ backgroundColor: route.color }}
                          >
                            {stop.order}
                          </span>
                          <div className="flex-1 min-w-0">
                            <span className="font-semibold block truncate text-slate-800">
                              {stop.name}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {stop.district}
                            </span>
                          </div>

                          {nextEta ? (
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md tabular-nums whitespace-nowrap shrink-0">
                              ~{nextEta.etaMinutes} min
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                              Sin bus cerca
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('map');
                    }}
                    className="w-full min-h-[44px] mt-2 py-2.5 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Ver Trazado Completo en el Mapa</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
