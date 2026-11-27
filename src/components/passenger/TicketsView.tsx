import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Ticket,
  Calculator,
  Navigation,
  CheckCircle2,
  Clock,
  CreditCard,
  ArrowRight,
  MapPin,
  Lock,
} from 'lucide-react';

/**
 * Generates a deterministic scannable-style QR SVG pattern from a ticket code
 */
const TicketQrSvg: React.FC<{ code: string }> = ({ code }) => {
  const size = 9;
  const cells: boolean[] = [];
  let seed = 0;
  for (let i = 0; i < code.length; i++) {
    seed = (seed * 31 + code.charCodeAt(i)) % 9973;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Three finder corners
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c >= size - 3;
      const inBottomLeft = r >= size - 3 && c < 3;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const localR = r >= size - 3 ? r - (size - 3) : r;
        const localC = c >= size - 3 ? c - (size - 3) : c;
        const isBorder = localR === 0 || localR === 2 || localC === 0 || localC === 2;
        const isCenter = localR === 1 && localC === 1;
        cells.push(isBorder || isCenter);
      } else {
        const hash = (seed + r * 17 + c * 29 + r * c * 7) % 11;
        cells.push(hash < 6);
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-20 h-20 rounded-lg bg-white p-1.5 border border-slate-200 shrink-0"
      aria-label={`Código QR del boleto ${code}`}
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const x = idx % size;
        const y = Math.floor(idx / size);
        return <rect key={idx} x={x} y={y} width={0.9} height={0.9} rx={0.12} fill="#0F172A" />;
      })}
    </svg>
  );
};

export const TicketsView: React.FC = () => {
  const { tickets, setActiveTab, currentUser, isGuest, requireAuthPrompt } = useApp();

  if (isGuest) {
    return (
      <div className="w-full max-w-2xl mx-auto p-4 md:p-8">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-xs mt-4">
          <div className="w-14 h-14 bg-amber-50 text-amber-700 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-200">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-black text-slate-900 mb-2">
            Inicia sesión para gestionar tus boletos
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed mb-6 max-w-md mx-auto">
            Estás en modo consulta sin cuenta. Para pagar pasajes por distancia, guardar comprobantes QR y revisar tu historial de viajes, inicia sesión o crea tu cuenta de pasajero.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              onClick={() =>
                requireAuthPrompt(
                  'Inicia sesión o regístrate para pagar y guardar tus boletos QR.'
                )
              }
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Iniciar Sesión o Registrarse</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('plan')}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              Seguir Calculando Tarifas
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalSpent = tickets.reduce((acc, t) => acc + t.amountPaid, 0);

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 lg:p-8 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <span className="text-xs font-semibold text-emerald-700 block mb-0.5">
            Pasajero · {currentUser.name || 'Usuario ENRUTA'}
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Mis Viajes y Boletos Digitales
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Comprobantes QR generados por distancia recorrida en el sistema SIT Arequipa.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('plan')}
          className="min-h-[44px] px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-all whitespace-nowrap shrink-0"
        >
          <Calculator className="w-4 h-4" />
          <span>Cotizar y Pagar Nuevo Viaje</span>
        </button>
      </div>

      {/* Summary metrics bar */}
      {tickets.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
            <span className="text-[11px] font-medium text-slate-500 block">Boletos Emitidos</span>
            <span className="text-xl font-black text-slate-900 font-mono tabular-nums">
              {tickets.length}
            </span>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
            <span className="text-[11px] font-medium text-slate-500 block">Total Pagado</span>
            <span className="text-xl font-black text-emerald-700 font-mono tabular-nums">
              S/ {totalSpent.toFixed(2)}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-white border border-slate-200 rounded-2xl p-3.5">
            <span className="text-[11px] font-medium text-slate-500 block">Último Pago</span>
            <span className="text-xs font-bold text-slate-800 truncate block mt-1">
              {tickets[0].paymentLabel}
            </span>
          </div>
        </div>
      )}

      {/* Tickets List or Empty State */}
      {tickets.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center max-w-lg mx-auto mt-6">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100">
            <Ticket className="w-7 h-7" />
          </div>
          <h2 className="text-base font-bold text-slate-900 mb-1.5">
            Aún no tienes boletos pagados
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed mb-5">
            Calcula la distancia exacta entre tu origen y destino en la pestaña{' '}
            <strong className="text-slate-700">Calcular Tarifa</strong> y elige tu método de pago
            (Yape, Plin, Tarjeta o Billetera ENRUTA) para obtener tu pase digital con código QR.
          </p>
          <button
            onClick={() => setActiveTab('plan')}
            className="min-h-[44px] px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors"
          >
            <span>Ir a Calcular Tarifa y Pagar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3"
            >
              {/* Top Row: Route badge + status */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-black text-xs shrink-0">
                    {ticket.routeCode}
                  </span>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-900 block truncate">
                      {ticket.routeName}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {ticket.code}
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  {ticket.status}
                </span>
              </div>

              {/* Middle Row: QR + Trip details */}
              <div className="flex items-center gap-3.5 py-2.5 border-y border-dashed border-slate-200">
                <TicketQrSvg code={ticket.code} />

                <div className="flex-1 min-w-0 space-y-1.5 text-xs">
                  <div className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block leading-none">
                        Origen → Destino
                      </span>
                      <span className="font-semibold text-slate-800 block truncate mt-0.5">
                        {ticket.originName}
                      </span>
                      <span className="font-semibold text-slate-700 block truncate">
                        → {ticket.destinationName}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 pt-0.5">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Navigation className="w-3 h-3 text-sky-600" />
                      {ticket.distanceKm} km
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {ticket.passengerType === 'estudiante' ? 'Medio Pasaje' : 'Tarifa General'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer: Payment method + Timestamp + Amount */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1 text-slate-700 font-semibold truncate">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{ticket.paymentLabel}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="w-3 h-3 shrink-0" />
                    <span>{ticket.timestamp}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                    Importe
                  </span>
                  <span className="text-lg font-black text-emerald-700 font-mono tabular-nums">
                    S/ {ticket.amountPaid.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
