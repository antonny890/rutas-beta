import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArequipaMap } from '../map/ArequipaMap';
import { TripPlanner } from './TripPlanner';
import { RoutesCatalog } from './RoutesCatalog';
import { TicketsView } from './TicketsView';
import { BusDetailModal } from './BusDetailModal';
import { ChevronUp, ChevronDown, Map as MapIcon, X } from 'lucide-react';

export const PassengerView: React.FC = () => {
  const { activeTab, setActiveTab, selectedBus, setSelectedBus, showToast } = useApp();

  const [originCoords, setOriginCoords] = useState<[number, number] | null>([-16.3988, -71.5369]);
  const [destinationCoords, setDestinationCoords] = useState<[number, number] | null>([-16.4162, -71.5165]);
  const [mapPickType, setMapPickType] = useState<'origin' | 'destination' | null>(null);
  const [isPanelMinimized, setIsPanelMinimized] = useState<boolean>(false);

  const handleStartMapPick = (type: 'origin' | 'destination') => {
    setMapPickType(type);
    setIsPanelMinimized(true);
    showToast(
      `Toca cualquier calle o punto en el mapa para marcar ${
        type === 'origin' ? 'Origen (A)' : 'Destino (B)'
      }`,
      'info'
    );
  };

  const handlePointSelectFromMap = (lat: number, lng: number, type: 'origin' | 'destination') => {
    if (type === 'origin') {
      setOriginCoords([lat, lng]);
      showToast(`Origen (A) fijado en: ${lat.toFixed(4)}, ${lng.toFixed(4)}`, 'success');
    } else {
      setDestinationCoords([lat, lng]);
      showToast(`Destino (B) fijado en: ${lat.toFixed(4)}, ${lng.toFixed(4)}`, 'success');
    }
    setMapPickType(null);
    setIsPanelMinimized(false);
  };

  if (activeTab === 'tickets') {
    return (
      <div className="relative w-full flex-1 min-h-0 overflow-y-auto bg-slate-50 pb-20 md:pb-6">
        <TicketsView />
      </div>
    );
  }

  const isToolActive = activeTab === 'plan' || activeTab === 'routes';

  return (
    <div className="relative w-full flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden bg-slate-100 pb-16 md:pb-0">
      {/* Tool Sidebar on Desktop / Full-Height View on Mobile when Plan or Routes tab active */}
      {isToolActive && !isPanelMinimized && (
        <aside className="relative z-20 w-full md:w-[400px] lg:w-[430px] shrink-0 h-full bg-white md:border-r border-slate-200 flex flex-col overflow-hidden">
          {/* Mobile quick header bar inside tool pane to peek at map */}
          <div className="md:hidden flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200 shrink-0">
            <span className="text-xs font-semibold text-slate-600">
              {activeTab === 'plan' ? 'Calculadora de Tarifa' : 'Catálogo de Rutas SIT'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsPanelMinimized(true)}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1 active:scale-95"
              >
                <MapIcon className="w-3.5 h-3.5 text-emerald-600" />
                <span>Ver mapa</span>
              </button>
              <button
                onClick={() => setActiveTab('map')}
                aria-label="Cerrar panel"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto">
            {activeTab === 'plan' ? (
              <TripPlanner
                onStartMapPick={handleStartMapPick}
                originCoords={originCoords}
                destinationCoords={destinationCoords}
                setOriginCoords={setOriginCoords}
                setDestinationCoords={setDestinationCoords}
              />
            ) : (
              <RoutesCatalog />
            )}
          </div>
        </aside>
      )}

      {/* Main Live Map Viewport (Always mounted for instant map visibility on Desktop & Mobile Map tab) */}
      <div
        className={`relative flex-1 min-h-0 h-full ${
          isToolActive && !isPanelMinimized ? 'hidden md:block' : 'block'
        }`}
      >
        <ArequipaMap
          interactivePointSelection={mapPickType !== null}
          onPointSelect={handlePointSelectFromMap}
          selectionType={mapPickType}
          originCoords={originCoords}
          destinationCoords={destinationCoords}
        />

        {/* Compact Re-open Bar when user minimized the tool panel to inspect or tap the map */}
        {isToolActive && isPanelMinimized && (
          <div className="absolute bottom-4 left-3 right-16 sm:right-auto sm:w-80 z-30">
            <div className="bg-slate-900/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-2xl shadow-xl border border-slate-700 flex items-center justify-between gap-3">
              <span className="text-xs font-medium truncate">
                {mapPickType
                  ? `Toca el mapa para fijar ${mapPickType === 'origin' ? 'Origen (A)' : 'Destino (B)'}`
                  : activeTab === 'plan'
                  ? 'Calculadora minimizada'
                  : 'Catálogo minimizado'}
              </span>
              <button
                onClick={() => {
                  setMapPickType(null);
                  setIsPanelMinimized(false);
                }}
                className="min-h-[36px] px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors"
              >
                <span>Volver</span>
                {mapPickType ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Selected Bus Detail Drawer/Modal */}
      {selectedBus && (
        <BusDetailModal
          bus={selectedBus}
          onClose={() => setSelectedBus(null)}
        />
      )}
    </div>
  );
};
