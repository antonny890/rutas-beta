import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  DollarSign,
  Users,
  Bus,
  Sliders,
  ShieldCheck,
  Activity,
  Plus,
  Save,
  History,
  Radio,
  ExternalLink,
  Route,
  CheckCircle2,
  Ban,
} from 'lucide-react';

export const AdminView: React.FC = () => {
  const {
    fareConfig,
    updateFareConfig,
    auditLogs,
    registeredUsers,
    buses,
    routes,
    toggleDriverStatus,
    toggleRouteStatus,
    addTransitRoute,
    setIsRegisterDriverModalOpen,
    showToast,
  } = useApp();

  const [activeAdminSection, setActiveAdminSection] = useState<'tariffs' | 'fleet' | 'routes' | 'audit'>('tariffs');
  const [testDistanceKm, setTestDistanceKm] = useState<number>(4.5);

  // Tariff form state
  const [baseFareInput, setBaseFareInput] = useState<number>(fareConfig.baseFare);
  const [costPerKmInput, setCostPerKmInput] = useState<number>(fareConfig.costPerKm);
  const [nightSurchargeInput, setNightSurchargeInput] = useState<number>(fareConfig.nightSurchargePercent);
  const [tariffTypeInput, setTariffTypeInput] = useState<'distancia' | 'fija'>(fareConfig.tariffType);
  const [auditNotesInput, setAuditNotesInput] = useState<string>('');

  // New Route form state
  const [routeCode, setRouteCode] = useState('');
  const [routeName, setRouteName] = useState('');
  const [routeCategory, setRouteCategory] = useState<'Troncal' | 'Alimentadora' | 'Interurbana'>('Alimentadora');
  const [routeColor, setRouteColor] = useState('#0284C7');
  const [routeHours, setRouteHours] = useState('05:30 - 22:30 hrs');
  const [routeFrequency, setRouteFrequency] = useState('8 - 10 min');
  const [routeLengthKm, setRouteLengthKm] = useState(9.5);
  const [routeFixedFare, setRouteFixedFare] = useState(1.2);

  const handleSaveTariff = (e: React.FormEvent) => {
    e.preventDefault();
    if (baseFareInput <= 0) {
      showToast('La tarifa base debe ser mayor a S/ 0.00', 'error');
      return;
    }
    if (costPerKmInput < 0) {
      showToast('El costo por kilómetro no puede ser negativo', 'error');
      return;
    }

    const success = updateFareConfig(
      {
        baseFare: baseFareInput,
        costPerKm: costPerKmInput,
        nightSurchargePercent: nightSurchargeInput,
        tariffType: tariffTypeInput,
      },
      auditNotesInput || 'Ajuste manual de parámetros tarifarios desde consola SIT'
    );

    if (success) {
      setAuditNotesInput('');
    }
  };

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addTransitRoute({
      code: routeCode,
      name: routeName,
      category: routeCategory,
      color: routeColor,
      operatingHours: routeHours,
      frequencyMinutes: routeFrequency,
      lengthKm: routeLengthKm,
      fixedFare: routeFixedFare,
    });
    if (res.success) {
      showToast(res.message, 'success');
      setRouteCode('');
      setRouteName('');
    } else {
      showToast(res.message, 'error');
    }
  };

  const activeBusesCount = buses.filter((b) => b.isOnline).length;
  const totalPassengersNow = buses.reduce((acc, b) => acc + b.currentPassengers, 0);
  const totalCapacityNow = buses.reduce((acc, b) => acc + b.maxCapacity, 0);
  const globalOccupancyPercent =
    totalCapacityNow > 0 ? Math.round((totalPassengersNow / totalCapacityNow) * 100) : 0;

  const driversList = registeredUsers.filter((u) => u.role === 'conductor');

  const simulatedRaw = fareConfig.baseFare + testDistanceKm * fareConfig.costPerKm;
  const simulatedRounded = Math.max(1.0, Math.ceil(simulatedRaw * 10) / 10);

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-200">
        <div>
          <span className="text-xs font-semibold text-sky-700 block mb-1">
            Módulo de Administración · SIT Arequipa
          </span>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Panel de Control y Tarifación Central
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Gestión de políticas tarifarias, registro y habilitación de conductores, rutas y auditoría.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-semibold text-xs rounded-xl shadow-xs transition-all border border-slate-700 whitespace-nowrap"
          >
            <span>Swagger API Docs</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>

          <button
            onClick={() => setIsRegisterDriverModalOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-semibold text-xs rounded-xl shadow-xs transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Conductor y Unidad</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Flota Activa</span>
            <Bus className="w-4 h-4 text-sky-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-black text-slate-900 font-mono tabular-nums">
              {activeBusesCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">de {buses.length} unidades</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-1">
            <Radio className="w-3 h-3" /> Telemetría activa
          </span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Pasajeros a Bordo</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-black text-slate-900 font-mono tabular-nums">
              {totalPassengersNow}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">/ {totalCapacityNow} plazas</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block tabular-nums">
            Ocupación global: <b>{globalOccupancyPercent}%</b>
          </span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Tarifa Base SIT</span>
            <DollarSign className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-black text-slate-900 font-mono tabular-nums">
              S/ {fareConfig.baseFare.toFixed(2)}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block tabular-nums">
            +S/ {fareConfig.costPerKm.toFixed(2)} por cada km
          </span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Rutas Operativas</span>
            <Route className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-black text-emerald-600 font-mono tabular-nums">
              {routes.filter((r) => r.isActive !== false).length}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">de {routes.length} rutas</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Red troncal y alimentadora
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveAdminSection('tariffs')}
          className={`min-h-[44px] py-3 px-4 font-bold text-xs flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeAdminSection === 'tariffs'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Configuración de Tarifas</span>
        </button>

        <button
          onClick={() => setActiveAdminSection('fleet')}
          className={`min-h-[44px] py-3 px-4 font-bold text-xs flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeAdminSection === 'fleet'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Bus className="w-4 h-4" />
          <span>Conductores y Vehículos ({driversList.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminSection('routes')}
          className={`min-h-[44px] py-3 px-4 font-bold text-xs flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeAdminSection === 'routes'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Route className="w-4 h-4" />
          <span>Rutas y Paraderos ({routes.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminSection('audit')}
          className={`min-h-[44px] py-3 px-4 font-bold text-xs flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeAdminSection === 'audit'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Bitácora de Auditoría ({auditLogs.length})</span>
        </button>
      </div>

      {/* Tab 1: Tariff Configuration */}
      {activeAdminSection === 'tariffs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 md:p-7 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Parámetros de Cálculo Tarifario
                </h2>
                <p className="text-xs text-slate-500">
                  Fórmula aplicada en tiempo real: Costo Total = Tarifa Base + (Distancia × Costo/Km)
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveTariff} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tarifa Base (Soles):
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs font-bold text-slate-400">
                      S/
                    </span>
                    <input
                      type="number"
                      step="0.05"
                      min="0.10"
                      value={baseFareInput}
                      onChange={(e) => setBaseFareInput(parseFloat(e.target.value) || 0)}
                      className="w-full min-h-[44px] text-xs font-semibold pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Tarifa mínima de partida
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Costo por Kilómetro Recorrido (Soles/km):
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs font-bold text-slate-400">
                      S/
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={costPerKmInput}
                      onChange={(e) => setCostPerKmInput(parseFloat(e.target.value) || 0)}
                      className="w-full min-h-[44px] text-xs font-semibold pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Costo proporcional a la distancia exacta
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Recargo Horario Nocturno (%):
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="100"
                      value={nightSurchargeInput}
                      onChange={(e) => setNightSurchargeInput(parseInt(e.target.value) || 0)}
                      className="w-full min-h-[44px] text-xs font-semibold px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                    <span className="absolute right-3 top-3 text-xs font-bold text-slate-400">
                      %
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Aplica entre las 21:00 y las 05:00 hrs
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Esquema de Cobro Primario:
                  </label>
                  <select
                    value={tariffTypeInput}
                    onChange={(e) => setTariffTypeInput(e.target.value as 'distancia' | 'fija')}
                    className="w-full min-h-[44px] text-xs font-semibold px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="distancia">Dinámico Proporcional por Distancia (km)</option>
                    <option value="fija">Tarifa Fija por Tramo Institucional</option>
                  </select>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Regulado por la plataforma ENRUTA
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Motivo de Modificación (Auditoría):
                </label>
                <input
                  type="text"
                  placeholder="Ej. Actualización tarifaria según acuerdo municipal"
                  value={auditNotesInput}
                  onChange={(e) => setAuditNotesInput(e.target.value)}
                  className="w-full min-h-[44px] text-xs font-medium px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="min-h-[44px] py-3 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Guardar Parámetros Tarifarios</span>
                </button>
              </div>
            </form>
          </div>

          {/* Current Live Policy Card */}
          <div className="bg-slate-50 rounded-3xl p-5 md:p-6 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Política Vigente</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">
                  Última Modificación
                </span>
                <span className="font-semibold text-slate-800">{fareConfig.lastUpdated}</span>
                <span className="text-slate-500 text-[11px] block mt-0.5">
                  Por: {fareConfig.updatedBy}
                </span>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">
                  Medio Pasaje Escolar/Universitario
                </span>
                <span className="font-bold text-emerald-600">50% de Descuento</span>
                <span className="text-slate-500 text-[11px] block mt-0.5">
                  Amparado por la Ley 26271
                </span>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">
                  Radio de Cobertura Urbano
                </span>
                <span className="font-bold text-slate-800 tabular-nums">
                  {fareConfig.arequipaMaxRadiusKm} km
                </span>
                <span className="text-slate-500 text-[11px] block mt-0.5">
                  Desde Plaza de Armas de Arequipa
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Simulador en Tiempo Real</span>
                </span>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Distancia de prueba:</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="30"
                      value={testDistanceKm}
                      onChange={(e) => setTestDistanceKm(parseFloat(e.target.value) || 1)}
                      className="w-16 px-1.5 py-1 text-right font-mono font-bold text-xs bg-slate-50 border border-slate-200 rounded"
                    />
                    <span className="text-slate-400 text-xs">km</span>
                  </div>
                </div>

                <div className="text-[11px] font-mono tabular-nums text-slate-600 space-y-0.5 pt-1 border-t border-slate-100">
                  <div className="flex justify-between">
                    <span>Tarifa Base:</span>
                    <span>S/ {fareConfig.baseFare.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Distancia ({testDistanceKm} km):</span>
                    <span>S/ {(testDistanceKm * fareConfig.costPerKm).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-700 text-xs pt-1 border-t border-slate-200">
                    <span>Total Redondeado:</span>
                    <span>S/ {simulatedRounded.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Conductores y Vehículos */}
      {activeAdminSection === 'fleet' && (
        <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Padrón de Conductores y Unidades Habilitadas
              </h2>
              <p className="text-xs text-slate-500">
                Los conductores registrados aquí ya pueden iniciar sesión con su correo y contraseña.
              </p>
            </div>
            <button
              onClick={() => setIsRegisterDriverModalOpen(true)}
              className="min-h-[40px] px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Conductor</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">Conductor</th>
                  <th className="py-3 px-3">Correo de Acceso</th>
                  <th className="py-3 px-3">DNI / Licencia</th>
                  <th className="py-3 px-3">Empresa</th>
                  <th className="py-3 px-3">Placa / Capacidad</th>
                  <th className="py-3 px-3">Estado</th>
                  <th className="py-3 px-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {driversList.map((driver) => {
                  const details = driver.driverDetails;
                  const status = details?.status || 'Pendiente';
                  const isApproved = status === 'Aprobado';

                  const statusClass =
                    status === 'Aprobado'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : status === 'Pendiente'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200';

                  return (
                    <tr key={driver.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 block">{driver.name}</span>
                        <span className="text-[11px] text-slate-400">
                          {driver.phone || 'Sin teléfono'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-700">
                        {driver.email}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-mono block text-slate-800">{driver.dni || '---'}</span>
                        <span className="text-[11px] text-slate-500">
                          {details?.license || '---'} ({details?.licenseType || 'A-IIb'})
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {details?.company || 'Operador SIT'}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-mono font-bold text-sky-700 block">
                          {details?.vehiclePlate || '---'}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {details?.maxCapacity ? `${details.maxCapacity} pas.` : '---'} ·{' '}
                          {details?.vehicleModel || 'Unidad SIT'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${statusClass}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {!isApproved && (
                            <button
                              onClick={() => toggleDriverStatus(driver.id, 'Aprobado')}
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold inline-flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Aprobar</span>
                            </button>
                          )}
                          {isApproved && (
                            <button
                              onClick={() => toggleDriverStatus(driver.id, 'Suspendido')}
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold inline-flex items-center gap-1"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Suspender</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Gestión de Rutas y Paraderos */}
      {activeAdminSection === 'routes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 md:p-7 border border-slate-200 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Catálogo de Rutas SIT Registradas
              </h2>
              <p className="text-xs text-slate-500">
                Activa o desactiva rutas visibles para pasajeros y conductores en tiempo real.
              </p>
            </div>

            <div className="space-y-2.5">
              {routes.map((route) => {
                const active = route.isActive !== false;
                return (
                  <div
                    key={route.id}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-xs shrink-0"
                        style={{ backgroundColor: route.color }}
                      >
                        {route.code}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-slate-900 truncate">{route.name}</h3>
                        <p className="text-[11px] text-slate-500">
                          {route.category} · {route.lengthKm} km · {route.stops.length} paraderos · Ref: S/{' '}
                          {route.fixedFare.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${
                          active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-200 text-slate-600 border-slate-300'
                        }`}
                      >
                        {active ? 'Activa' : 'Inactiva'}
                      </span>
                      <button
                        onClick={() => toggleRouteStatus(route.id)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        {active ? 'Desactivar' : 'Activar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form to Add New Route */}
          <div className="bg-white rounded-3xl p-5 md:p-6 border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-1">Registrar Nueva Ruta</h3>
            <p className="text-xs text-slate-500 mb-4">
              Agrega un corredor adicional al catálogo oficial del sistema.
            </p>

            <form onSubmit={handleAddRoute} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Código:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. A-3"
                    value={routeCode}
                    onChange={(e) => setRouteCode(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Categoría:</label>
                  <select
                    value={routeCategory}
                    onChange={(e) =>
                      setRouteCategory(e.target.value as 'Troncal' | 'Alimentadora' | 'Interurbana')
                    }
                    className="w-full min-h-[42px] px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Troncal">Troncal</option>
                    <option value="Alimentadora">Alimentadora</option>
                    <option value="Interurbana">Interurbana</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nombre del Corredor:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Socabaya - Cercado"
                  value={routeName}
                  onChange={(e) => setRouteName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Longitud (km):</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    value={routeLengthKm}
                    onChange={(e) => setRouteLengthKm(parseFloat(e.target.value) || 5)}
                    className="w-full min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tarifa Ref (S/):</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={routeFixedFare}
                    onChange={(e) => setRouteFixedFare(parseFloat(e.target.value) || 1)}
                    className="w-full min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Frecuencia:</label>
                  <input
                    type="text"
                    value={routeFrequency}
                    onChange={(e) => setRouteFrequency(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Color Trazado:</label>
                  <input
                    type="color"
                    value={routeColor}
                    onChange={(e) => setRouteColor(e.target.value)}
                    className="w-full h-[42px] p-1 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors mt-2"
              >
                <Plus className="w-4 h-4" />
                <span>Guardar Ruta en Catálogo</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 4: Bitácora de Auditoría */}
      {activeAdminSection === 'audit' && (
        <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Bitácora Formal de Auditoría del Sistema
            </h2>
            <p className="text-xs text-slate-500">
              Registro de modificaciones de tarifas, registros vehiculares y cambios de estado operativo.
            </p>
          </div>

          <div className="space-y-3">
            {auditLogs.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{item.action}</span>
                    <span className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] font-mono rounded">
                      {item.target}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px]">{item.notes}</p>
                </div>

                <div className="flex items-center gap-4 text-[11px] text-slate-500 shrink-0">
                  <div className="text-right">
                    <div className="font-mono text-slate-700">
                      <span className="text-rose-600">{item.oldValue}</span> →{' '}
                      <span className="text-emerald-600 font-bold">{item.newValue}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{item.timestamp}</span>
                  </div>
                  <span className="font-semibold text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    {item.adminName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
