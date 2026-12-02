import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Plus,
  Minus,
  Radio,
  Users,
  CheckCircle2,
  ShieldAlert,
  RotateCcw,
  Wifi,
  WifiOff,
  Database,
  Play,
  Square,
  ShieldCheck,
  Route,
} from 'lucide-react';

interface QueuedGpsPoint {
  lat: number;
  lng: number;
  speedKmH: number;
  timestamp: string;
}

export const DriverView: React.FC = () => {
  const {
    currentUser,
    myDriverBus,
    routes,
    driverPassengerCount,
    updateDriverPassengerCount,
    setDriverPassengerCountDirect,
    isDriverGpsSharing,
    setIsDriverGpsSharing,
    isDriverInService,
    setDriverServiceState,
    isVehicleStopped,
    setIsVehicleStopped,
    showToast,
  } = useApp();

  const [capacityAlert, setCapacityAlert] = useState<string | null>(null);
  const [selectedServiceRouteId, setSelectedServiceRouteId] = useState<string>(myDriverBus.routeId);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(false);
  const [offlineGpsQueue, setOfflineGpsQueue] = useState<QueuedGpsPoint[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const activeRoutes = routes.filter((r) => r.isActive !== false);
  const maxCapacity = myDriverBus.maxCapacity || 34;
  const occupancyPercentage = Math.min(100, Math.round((driverPassengerCount / maxCapacity) * 100));

  const occupancyCategory =
    driverPassengerCount / maxCapacity < 0.5
      ? { label: 'LIBRE', color: 'text-emerald-700 bg-emerald-50 border-emerald-300', bar: 'bg-emerald-500' }
      : driverPassengerCount / maxCapacity < 0.9
      ? { label: 'MEDIA', color: 'text-amber-700 bg-amber-50 border-amber-300', bar: 'bg-amber-500' }
      : { label: 'LLENO', color: 'text-rose-700 bg-rose-50 border-rose-300', bar: 'bg-rose-500' };

  useEffect(() => {
    if (!isSimulatedOffline || !isDriverGpsSharing || !isDriverInService) return;

    const interval = setInterval(() => {
      const newPoint: QueuedGpsPoint = {
        lat: Number((myDriverBus.lat + (Math.random() - 0.5) * 0.0002).toFixed(6)),
        lng: Number((myDriverBus.lng + (Math.random() - 0.5) * 0.0002).toFixed(6)),
        speedKmH: myDriverBus.speedKmH,
        timestamp: new Date().toLocaleTimeString('es-PE'),
      };

      setOfflineGpsQueue((prev) => [...prev, newPoint]);
    }, 2000);

    return () => clearInterval(interval);
  }, [isSimulatedOffline, isDriverGpsSharing, isDriverInService, myDriverBus]);

  const handleToggleCoverage = () => {
    if (!isSimulatedOffline) {
      setIsSimulatedOffline(true);
      showToast('Pérdida de red celular: encolando coordenadas GPS localmente.', 'warning');
    } else {
      setIsSyncing(true);
      setTimeout(() => {
        const count = offlineGpsQueue.length;
        setOfflineGpsQueue([]);
        setIsSimulatedOffline(false);
        setIsSyncing(false);
        showToast(
          `Conexión restablecida: ${count} coordenadas sincronizadas con el servidor.`,
          'success'
        );
      }, 900);
    }
  };

  const handleAdjustPassengers = (delta: number) => {
    const result = updateDriverPassengerCount(delta);
    if (!result.success) {
      setCapacityAlert(result.message);
      showToast(result.message, 'warning');
    } else {
      setCapacityAlert(null);
      showToast(result.message, 'info');
    }
  };

  const handleToggleGps = () => {
    const nextState = !isDriverGpsSharing;
    setIsDriverGpsSharing(nextState);
    if (nextState) {
      showToast('GPS activado: transmitiendo telemetría en tiempo real.', 'success');
    } else {
      showToast('Transmisión GPS pausada por el conductor.', 'warning');
    }
  };

  const handleResetTrip = () => {
    setDriverPassengerCountDirect(0);
    setCapacityAlert(null);
    showToast('Contador de pasajeros reiniciado a 0.', 'info');
  };

  const counterLocked = !isDriverInService || !isVehicleStopped;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 space-y-4">
      {/* Driver Status Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <span className="text-xs font-medium text-emerald-400 block mb-1">
              Cabina Operativa · SIT Arequipa
            </span>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              {currentUser.name || myDriverBus.driverName}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Vehículo:{' '}
              <span className="text-white font-mono tabular-nums font-bold">
                {myDriverBus.plate}
              </span>{' '}
              · Ruta: <span className="text-sky-400 font-bold">{myDriverBus.routeCode}</span> ·{' '}
              {myDriverBus.model}
            </p>
          </div>

          {/* GPS Telemetry Switch */}
          <div className="flex items-center justify-between md:justify-end gap-3 bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
            <div className="flex flex-col text-left md:text-right">
              <span className="text-xs font-bold text-white flex items-center gap-1.5 md:justify-end">
                <Radio
                  className={`w-3.5 h-3.5 ${
                    isDriverGpsSharing && isDriverInService ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                />
                {isDriverGpsSharing && isDriverInService ? 'GPS Conectado' : 'GPS en Pausa'}
              </span>
              <span className="text-[11px] text-slate-400">
                {isDriverGpsSharing && isDriverInService
                  ? 'Transmisión en tiempo real'
                  : 'Sin emisión activa'}
              </span>
            </div>

            <button
              onClick={handleToggleGps}
              aria-label="Alternar transmisión GPS"
              className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out relative shrink-0 ${
                isDriverGpsSharing ? 'bg-emerald-500' : 'bg-slate-600'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                  isDriverGpsSharing ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Live HUD Telemetry Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-800 text-xs">
          <div>
            <span className="text-[11px] text-slate-400 block">Velocidad Actual</span>
            <span className="text-base font-bold text-white font-mono tabular-nums">
              {isDriverGpsSharing && isDriverInService && !isVehicleStopped
                ? `${myDriverBus.speedKmH} km/h`
                : '0 km/h'}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-slate-400 block">Coordenadas Lat/Lng</span>
            <span className="text-xs font-bold text-slate-300 font-mono tabular-nums">
              {myDriverBus.lat.toFixed(4)}, {myDriverBus.lng.toFixed(4)}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-slate-400 block">Estado de Enlace</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 font-mono tabular-nums">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Sincronizado (&lt; 2s)
            </span>
          </div>
        </div>
      </div>

      {/* Service Control + Road Safety Speed Lock (< 5 km/h) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <div className="min-w-0 overflow-hidden bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 min-w-0 truncate">
              <Route className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="truncate">Control de Jornada y Ruta</span>
            </span>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border whitespace-nowrap shrink-0 ${
                isDriverInService
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {isDriverInService ? 'En Servicio' : 'Fuera de Servicio'}
            </span>
          </div>

          <div className="flex flex-col gap-2 min-w-0">
            <select
              value={selectedServiceRouteId}
              onChange={(e) => setSelectedServiceRouteId(e.target.value)}
              disabled={isDriverInService}
              className="w-full min-w-0 max-w-full truncate min-h-[42px] px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-800 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {activeRoutes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} · {r.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setDriverServiceState(!isDriverInService, selectedServiceRouteId)}
              className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
                isDriverInService
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isDriverInService ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>Finalizar Servicio</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>Iniciar Servicio</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Road Safety Control (< 5 km/h) */}
        <div className="min-w-0 overflow-hidden bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 min-w-0 truncate">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">Seguridad Vial del Contador</span>
            </span>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border whitespace-nowrap shrink-0 ${
                isVehicleStopped
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {isVehicleStopped ? 'Detenido (< 5 km/h)' : 'En Marcha (≥ 5 km/h)'}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {isVehicleStopped
                ? 'Unidad detenida en paradero: el registro de pasajeros está habilitado.'
                : 'Unidad en movimiento: el contador queda bloqueado por seguridad vial.'}
            </p>

            <button
              type="button"
              onClick={() => {
                const nextStopped = !isVehicleStopped;
                setIsVehicleStopped(nextStopped);
                setCapacityAlert(null);
                showToast(
                  nextStopped
                    ? 'Unidad detenida en paradero: contador de pasajeros habilitado.'
                    : 'Unidad en marcha: contador bloqueado por seguridad vial.',
                  nextStopped ? 'info' : 'warning'
                );
              }}
              className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                isVehicleStopped
                  ? 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900'
                  : 'bg-amber-500 hover:bg-amber-600 text-white border-amber-500'
              }`}
            >
              {isVehicleStopped
                ? 'Cambiar a Estado "En Marcha" (Bloquea Contador)'
                : 'Detener en Paradero (< 5 km/h) para Contar'}
            </button>
          </div>
        </div>
      </div>

      {/* Network Fault Tolerance Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isSimulatedOffline ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {isSimulatedOffline ? <WifiOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 block">
              {isSimulatedOffline
                ? 'Sin Cobertura · Encolado Local Activo'
                : 'Respaldo GPS ante Pérdida de Señal'}
            </span>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isSimulatedOffline
                ? `Encoladas localmente: ${offlineGpsQueue.length} posiciones GPS pendientes de envío.`
                : 'Conexión celular estable con el servidor central SIT.'}
            </p>
          </div>
        </div>

        <button
          onClick={handleToggleCoverage}
          disabled={isSyncing}
          className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
            isSimulatedOffline
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
          }`}
        >
          {isSimulatedOffline ? (
            <>
              <Database className="w-3.5 h-3.5" />
              <span>Restablecer y Sincronizar ({offlineGpsQueue.length})</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-slate-500" />
              <span>Simular Pérdida de Señal</span>
            </>
          )}
        </button>
      </div>

      {/* Main Interactive Passenger Counter */}
      <div className="bg-white rounded-3xl p-5 md:p-8 border border-slate-200 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-sky-100 text-sky-700 rounded-xl">
                <Users className="w-5 h-5" />
              </div>
              <h2 className="text-lg md:text-xl font-bold text-slate-900">
                Control de Pasajeros Abordados
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Registra subidas y bajadas en paradero. La ocupación se refleja en tiempo real para los pasajeros.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 text-xs font-bold rounded-xl border ${occupancyCategory.color}`}>
              Ocupación: {occupancyCategory.label} ({occupancyPercentage}%)
            </span>
            <button
              onClick={handleResetTrip}
              title="Resetear contador a 0"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Road-safety / Service Lock Notice */}
        {counterLocked && (
          <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 text-amber-900 text-xs">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              {!isDriverInService
                ? 'Inicia el servicio de tu ruta para habilitar el control de pasajeros.'
                : 'Contador bloqueado por seguridad vial mientras la unidad está en movimiento (≥ 5 km/h). Detén la unidad en paradero para actualizar el aforo.'}
            </span>
          </div>
        )}

        {/* Capacity Warning Alert */}
        {capacityAlert && (
          <div className="mb-5 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
            <div className="text-xs">
              <span className="font-bold block">Validación de Capacidad Vehicular:</span>
              <span>{capacityAlert}</span>
            </div>
          </div>
        )}

        {/* Big Counter Display */}
        <div className="flex flex-col items-center justify-center py-6 bg-slate-50/80 border border-slate-200/80 rounded-3xl mb-6">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
            Pasajeros en Unidad
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-6xl md:text-7xl font-black text-slate-900 tracking-tight font-mono tabular-nums">
              {driverPassengerCount}
            </span>
            <span className="text-xl md:text-2xl font-bold text-slate-400 tabular-nums">
              / {maxCapacity}
            </span>
          </div>

          <div className="w-64 max-w-[80%] h-3.5 bg-slate-200 rounded-full overflow-hidden mt-4 shadow-inner">
            <div
              className={`h-full transition-all duration-300 ${occupancyCategory.bar}`}
              style={{ width: `${occupancyPercentage}%` }}
            />
          </div>

          <span className="text-xs font-medium text-slate-500 mt-2 tabular-nums">
            {maxCapacity - driverPassengerCount} espacios disponibles
          </span>
        </div>

        {/* Big Touch Controls */}
        <div className="grid grid-cols-2 gap-3 md:gap-4 mb-4">
          <button
            onClick={() => handleAdjustPassengers(-1)}
            disabled={counterLocked || driverPassengerCount <= 0}
            className="min-h-[60px] py-4 px-4 bg-slate-100 hover:bg-slate-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 rounded-2xl font-bold text-lg md:text-xl flex items-center justify-center gap-2 shadow-xs transition-all"
          >
            <Minus className="w-6 h-6 text-slate-600" />
            <span>- 1 Pasajero</span>
          </button>

          <button
            onClick={() => handleAdjustPassengers(1)}
            disabled={counterLocked || driverPassengerCount >= maxCapacity}
            className="min-h-[60px] py-4 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-lg md:text-xl flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-6 h-6" />
            <span>+ 1 Pasajero</span>
          </button>
        </div>

        {/* Quick Batch Buttons (+5, -5) */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleAdjustPassengers(-5)}
            disabled={counterLocked || driverPassengerCount <= 0}
            className="min-h-[44px] py-3 px-3 bg-slate-50 hover:bg-slate-100 active:scale-95 disabled:opacity-40 text-slate-600 rounded-xl font-semibold text-xs border border-slate-200 transition-all text-center"
          >
            Descenso Rápido (-5)
          </button>

          <button
            onClick={() => handleAdjustPassengers(5)}
            disabled={counterLocked || driverPassengerCount >= maxCapacity}
            className="min-h-[44px] py-3 px-3 bg-emerald-50 hover:bg-emerald-100 active:scale-95 disabled:opacity-40 text-emerald-700 rounded-xl font-semibold text-xs border border-emerald-200 transition-all text-center"
          >
            Subida en Paradero (+5)
          </button>
        </div>
      </div>
    </div>
  );
};
