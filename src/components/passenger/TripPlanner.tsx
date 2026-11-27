import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { POPULAR_LOCATIONS } from '../../data/mockData';
import { calculateTripFare, isWithinArequipaCoverage } from '../../utils/geoUtils';
import { PaymentMethod, TicketReceipt } from '../../types';
import {
  Calculator,
  Navigation,
  Clock,
  AlertTriangle,
  RotateCcw,
  Moon,
  Sun,
  GraduationCap,
  Coins,
  ChevronRight,
  Map as MapIcon,
  Bus,
  CreditCard,
  Smartphone,
  Wallet,
  CheckCircle2,
  Ticket,
  Lock,
  LogIn,
} from 'lucide-react';

interface TripPlannerProps {
  onStartMapPick?: (type: 'origin' | 'destination') => void;
  originCoords?: [number, number] | null;
  destinationCoords?: [number, number] | null;
  setOriginCoords?: (coords: [number, number] | null) => void;
  setDestinationCoords?: (coords: [number, number] | null) => void;
}

export const TripPlanner: React.FC<TripPlannerProps> = ({
  onStartMapPick,
  originCoords,
  destinationCoords,
  setOriginCoords,
  setDestinationCoords,
}) => {
  const {
    fareConfig,
    routes,
    setSelectedRoute,
    setRouteFilterId,
    activeTripQuote,
    setActiveTripQuote,
    setActiveTab,
    payForTrip,
    currentUser,
    isGuest,
    requireAuthPrompt,
    showToast,
  } = useApp();

  const [originName, setOriginName] = useState<string>('Plaza de Armas de Arequipa');
  const [destinationName, setDestinationName] = useState<string>('Mall Aventura Porongoche');
  const [forceNightMode, setForceNightMode] = useState<boolean>(false);
  const [isStudentView, setIsStudentView] = useState<boolean>(false);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('yape');
  const [phoneInput, setPhoneInput] = useState<string>(currentUser.phone || '958412309');
  const [cardLast4, setCardLast4] = useState<string>('4557891044328492');
  const [cardExpiry, setCardExpiry] = useState<string>('08/29');
  const [cardCvv, setCardCvv] = useState<string>('742');
  const [paidReceipt, setPaidReceipt] = useState<TicketReceipt | null>(null);

  const handleCalculateFare = () => {
    const oCoords =
      originCoords ||
      POPULAR_LOCATIONS.find((l) => l.name === originName)?.coords ||
      [-16.3988, -71.5369];
    const dCoords =
      destinationCoords ||
      POPULAR_LOCATIONS.find((l) => l.name === destinationName)?.coords ||
      [-16.4162, -71.5165];

    const oValid = isWithinArequipaCoverage(oCoords[0], oCoords[1]);
    const dValid = isWithinArequipaCoverage(dCoords[0], dCoords[1]);

    if (!oValid || !dValid) {
      showToast('El origen o destino se encuentra fuera del área urbana de Arequipa.', 'error');
    }

    const quote = calculateTripFare(oCoords, dCoords, fareConfig, forceNightMode, routes);
    quote.originName = originName;
    quote.destinationName = destinationName;

    setPaidReceipt(null);
    setActiveTripQuote(quote);

    fetch('/api/tarifas/cotizar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        distancia_km: quote.distanceKm,
        ruta_id: quote.suggestedRoute?.id || 'ruta-c1',
        es_nocturno: forceNightMode,
      }),
    }).catch(() => {});

    if (quote.isWithinArequipaCoverage) {
      const displayAmount = isStudentView ? quote.studentFare : quote.totalFare;
      showToast(`Tarifa calculada: S/ ${displayAmount.toFixed(2)} (${quote.distanceKm} km)`, 'success');
    }
  };

  const handleReset = () => {
    setActiveTripQuote(null);
    setPaidReceipt(null);
    if (setOriginCoords) setOriginCoords(null);
    if (setDestinationCoords) setDestinationCoords(null);
    showToast('Planificador reiniciado', 'info');
  };

  const handlePayNow = () => {
    if (!activeTripQuote) return;
    if (!activeTripQuote.isWithinArequipaCoverage) {
      showToast('No es posible emitir boleto fuera del perímetro de Arequipa.', 'error');
      return;
    }

    let detail = '';
    if (paymentMethod === 'yape' || paymentMethod === 'plin') {
      const cleanPhone = phoneInput.replace(/\D/g, '');
      if (cleanPhone.length !== 9 || !cleanPhone.startsWith('9')) {
        showToast('Ingresa un número de celular válido de 9 dígitos (ej. 958412309).', 'warning');
        return;
      }
      detail = cleanPhone;
    } else if (paymentMethod === 'tarjeta') {
      const digits = cardLast4.replace(/\D/g, '');
      if (digits.length < 12) {
        showToast('Ingresa un número de tarjeta válido.', 'warning');
        return;
      }
      if (!cardExpiry.trim() || cardCvv.trim().length < 3) {
        showToast('Completa la fecha de vencimiento y CVV.', 'warning');
        return;
      }
      detail = `•••• ${digits.slice(-4)}`;
    } else {
      detail = 'Saldo disponible S/ 45.00';
    }

    const receipt = payForTrip(activeTripQuote, paymentMethod, detail, isStudentView);
    if (receipt) {
      setPaidReceipt(receipt);
    }
  };

  const activeAmount = activeTripQuote
    ? isStudentView
      ? activeTripQuote.studentFare
      : activeTripQuote.totalFare
    : 0;

  return (
    <div className="flex flex-col h-full bg-white md:border-r border-slate-200 overflow-y-auto">
      {/* Title Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/60">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                Tarifa y Pago por Distancia
              </h2>
              <p className="text-xs text-slate-500">
                Cotización proporcional y emisión de boleto digital
              </p>
            </div>
          </div>

          {activeTripQuote && (
            <button
              onClick={handleReset}
              className="min-h-[36px] text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Origin Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-emerald-600 flex items-center justify-center text-[10px] font-bold text-white">
                A
              </span>
              Punto de Origen:
            </span>
            {onStartMapPick && (
              <button
                type="button"
                onClick={() => onStartMapPick('origin')}
                className="min-h-[32px] px-2 text-[11px] text-emerald-600 hover:text-emerald-700 font-semibold underline"
              >
                Elegir en Mapa
              </button>
            )}
          </label>

          <select
            value={originName}
            onChange={(e) => {
              setOriginName(e.target.value);
              const found = POPULAR_LOCATIONS.find((l) => l.name === e.target.value);
              if (found && setOriginCoords) setOriginCoords(found.coords);
            }}
            className="w-full min-h-[44px] text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {POPULAR_LOCATIONS.map((loc) => (
              <option key={`orig-${loc.name}`} value={loc.name}>
                {loc.name} ({loc.district})
              </option>
            ))}
          </select>
        </div>

        {/* Destination Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-rose-600 flex items-center justify-center text-[10px] font-bold text-white">
                B
              </span>
              Punto de Destino:
            </span>
            {onStartMapPick && (
              <button
                type="button"
                onClick={() => onStartMapPick('destination')}
                className="min-h-[32px] px-2 text-[11px] text-rose-600 hover:text-rose-700 font-semibold underline"
              >
                Elegir en Mapa
              </button>
            )}
          </label>

          <select
            value={destinationName}
            onChange={(e) => {
              setDestinationName(e.target.value);
              const found = POPULAR_LOCATIONS.find((l) => l.name === e.target.value);
              if (found && setDestinationCoords) setDestinationCoords(found.coords);
            }}
            className="w-full min-h-[44px] text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            {POPULAR_LOCATIONS.map((loc) => (
              <option key={`dest-${loc.name}`} value={loc.name}>
                {loc.name} ({loc.district})
              </option>
            ))}
          </select>
        </div>

        {/* Schedule & Fare Type Options */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setForceNightMode(!forceNightMode)}
            className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              forceNightMode
                ? 'bg-indigo-900 text-white border-indigo-900 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {forceNightMode ? (
              <Moon className="w-4 h-4 text-indigo-300 shrink-0" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500 shrink-0" />
            )}
            <span className="truncate">
              {forceNightMode ? `Nocturno (+${fareConfig.nightSurchargePercent}%)` : 'Tarifa Diurna'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsStudentView(!isStudentView)}
            className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              isStudentView
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span className="truncate">{isStudentView ? 'Medio Pasaje' : 'Tarifa General'}</span>
          </button>
        </div>

        {/* Action Button: Calculate */}
        <button
          type="button"
          onClick={handleCalculateFare}
          className="w-full min-h-[48px] py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
        >
          <Coins className="w-4 h-4" />
          <span>Calcular Tarifa Exacta (km)</span>
        </button>

        {/* Calculated Results */}
        {activeTripQuote && (
          <div className="mt-4 space-y-3">
            {/* Coverage Alert */}
            {!activeTripQuote.isWithinArequipaCoverage && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Fuera del Perímetro Arequipa:</span>
                  <p className="mt-0.5 text-rose-700 text-[11px]">
                    El origen o destino excede los {fareConfig.arequipaMaxRadiusKm} km del radio urbano regulado en Arequipa.
                  </p>
                </div>
              </div>
            )}

            {/* Main Price Card */}
            <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Tarifa Estimada por Distancia</span>
                <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                  Redondeo S/ 0.10
                </span>
              </div>

              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-4xl font-black text-white tracking-tight tabular-nums font-mono">
                  S/ {activeAmount.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400">
                  {isStudentView ? '(Medio Pasaje · 50%)' : '(Tarifa General)'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-slate-700/60">
                <div className="flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-sky-400" />
                  <div>
                    <span className="text-[10px] text-slate-400 block">Distancia</span>
                    <span className="font-bold tabular-nums">{activeTripQuote.distanceKm} km</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <div>
                    <span className="text-[10px] text-slate-400 block">Tiempo Estimado</span>
                    <span className="font-bold tabular-nums">~ {activeTripQuote.estimatedMinutes} min</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Formula Breakdown */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2">
              <span className="font-bold text-slate-700 block text-[11px]">
                Desglose del Cálculo Tarifario
              </span>

              <div className="flex justify-between text-slate-600">
                <span>Tarifa Base SIT</span>
                <span className="font-mono tabular-nums font-medium">
                  S/ {fareConfig.baseFare.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>
                  Distancia ({activeTripQuote.distanceKm} km × S/ {fareConfig.costPerKm.toFixed(2)})
                </span>
                <span className="font-mono tabular-nums font-medium">
                  S/ {activeTripQuote.distanceFare.toFixed(2)}
                </span>
              </div>

              {activeTripQuote.nightSurcharge > 0 && (
                <div className="flex justify-between text-indigo-700 font-medium">
                  <span>Recargo Nocturno ({fareConfig.nightSurchargePercent}%)</span>
                  <span className="font-mono tabular-nums">
                    +S/ {activeTripQuote.nightSurcharge.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900 text-xs">
                <span>Total a Pagar</span>
                <span className="text-emerald-700 font-mono tabular-nums text-sm">
                  S/ {activeAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Suggested Routes for Origin -> Destination */}
            {activeTripQuote.suggestedMatches && activeTripQuote.suggestedMatches.length > 0 && (
              <div className="p-3.5 bg-sky-50/70 border border-sky-200/80 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-950 flex items-center gap-1.5">
                    <Bus className="w-4 h-4 text-sky-600" />
                    <span>Rutas SIT Sugeridas</span>
                  </span>
                  <span className="text-[10px] font-semibold text-sky-700">
                    {activeTripQuote.suggestedMatches.length} disponibles
                  </span>
                </div>

                <div className="space-y-2">
                  {activeTripQuote.suggestedMatches.slice(0, 2).map((match) => (
                    <button
                      key={match.route.id}
                      type="button"
                      onClick={() => {
                        setSelectedRoute(match.route);
                        setRouteFilterId(match.route.id);
                        setActiveTab('map');
                        showToast(`Mostrando ruta ${match.route.code} en el mapa`, 'info');
                      }}
                      className="w-full text-left p-2.5 bg-white hover:bg-sky-50/80 rounded-xl border border-sky-100 transition-colors space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="px-2 py-0.5 rounded-md text-[11px] font-black text-white shrink-0"
                            style={{ backgroundColor: match.route.color }}
                          >
                            {match.route.code}
                          </span>
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {match.route.name}
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </div>
                      <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-2">
                        <span>
                          Subir: <b>{match.boardingStop.name}</b> ({match.walkToBoardMin} min)
                        </span>
                        <span>·</span>
                        <span>
                          Bajar: <b>{match.alightingStop.name}</b> ({match.walkFromAlightMin} min)
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Payment Methods Section (Authenticated passengers only) */}
            {activeTripQuote.isWithinArequipaCoverage && (
              <div className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                    <span>Formas de Pago</span>
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {isGuest ? 'Requiere cuenta' : 'Boleto QR inmediato'}
                  </span>
                </div>

                {isGuest ? (
                  <div className="p-4 bg-amber-50/90 border border-amber-200 rounded-xl space-y-3">
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 bg-amber-100 text-amber-800 rounded-lg shrink-0">
                        <Lock className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-slate-900">
                          Inicia sesión para realizar pagos
                        </h4>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Estás navegando en modo consulta sin cuenta. Puedes revisar el mapa, rutas y tarifas libremente, pero para pagar tu pasaje y emitir boletos QR debes iniciar sesión o registrarte.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        requireAuthPrompt(
                          'Inicia sesión o regístrate como pasajero para completar tu pago.'
                        )
                      }
                      className="w-full min-h-[44px] py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Iniciar Sesión o Registrarse</span>
                    </button>
                  </div>
                ) : paidReceipt ? (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-2 text-emerald-800">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-xs font-bold block">
                          Pago Confirmado · {paidReceipt.code}
                        </span>
                        <span className="text-[11px] text-emerald-700">
                          {paidReceipt.paymentLabel} · S/ {paidReceipt.amountPaid.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('tickets')}
                      className="w-full min-h-[44px] py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Ticket className="w-4 h-4" />
                      <span>Ver Boleto QR en Mis Viajes</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'yape', label: 'Yape', icon: Smartphone },
                          { id: 'plin', label: 'Plin', icon: Smartphone },
                          { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard },
                          { id: 'billetera', label: 'Billetera', icon: Wallet },
                        ] as const
                      ).map((method) => {
                        const Icon = method.icon;
                        const active = paymentMethod === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setPaymentMethod(method.id)}
                            className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                              active
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{method.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {(paymentMethod === 'yape' || paymentMethod === 'plin') && (
                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Número celular afiliado a {paymentMethod === 'yape' ? 'Yape' : 'Plin'}:
                        </label>
                        <input
                          type="tel"
                          maxLength={9}
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="958412309"
                          className="w-full min-h-[42px] px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    )}

                    {paymentMethod === 'tarjeta' && (
                      <div className="space-y-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Número de Tarjeta Débito / Crédito:
                          </label>
                          <input
                            type="text"
                            maxLength={19}
                            value={cardLast4}
                            onChange={(e) => setCardLast4(e.target.value)}
                            placeholder="4557 8910 4432 8492"
                            className="w-full min-h-[42px] px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/AA"
                            className="min-h-[40px] px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                          <input
                            type="password"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="CVV"
                            className="min-h-[40px] px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'billetera' && (
                      <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-medium">Saldo Billetera ENRUTA</span>
                        <span className="font-mono font-bold text-emerald-700 tabular-nums">
                          S/ 45.00
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handlePayNow}
                      className="w-full min-h-[46px] py-3 px-4 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white rounded-xl font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
                    >
                      <Ticket className="w-4 h-4 text-emerald-400" />
                      <span>Confirmar y Pagar S/ {activeAmount.toFixed(2)}</span>
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Mobile shortcut to inspect A->B route on map */}
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className="md:hidden w-full min-h-[44px] py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-200"
            >
              <MapIcon className="w-4 h-4 text-emerald-600" />
              <span>Ver recorrido A → B en el Mapa</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
