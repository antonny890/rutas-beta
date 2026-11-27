import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SIT_OPERATORS } from '../../data/mockData';
import { LicenseCategory } from '../../types';
import { X, AlertCircle, UserPlus, CheckSquare } from 'lucide-react';

export const RegisterDriverModal: React.FC = () => {
  const {
    isRegisterDriverModalOpen,
    setIsRegisterDriverModalOpen,
    registerDriverAndVehicle,
    routes,
    showToast,
  } = useApp();

  const [regDni, setRegDni] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regLicenseType, setRegLicenseType] = useState<LicenseCategory>('A-IIIc');
  const [regLicense, setRegLicense] = useState('');
  const [regCompany, setRegCompany] = useState('Consorcio TransCayma S.A.');
  const [regRouteId, setRegRouteId] = useState(routes[0]?.id || 'route-c1');
  const [regPlate, setRegPlate] = useState('');
  const [regModel, setRegModel] = useState('');
  const [regCapacity, setRegCapacity] = useState<number>(35);
  const [regConsent, setRegConsent] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  if (!isRegisterDriverModalOpen) return null;

  const handleRegisterDriver = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    const result = registerDriverAndVehicle({
      dni: regDni,
      name: regName,
      phone: regPhone,
      email: regEmail,
      password: regPassword,
      licenseType: regLicenseType,
      license: regLicense,
      company: regCompany,
      assignedRouteId: regRouteId,
      vehiclePlate: regPlate,
      vehicleModel: regModel,
      maxCapacity: Number(regCapacity),
      consentAccepted: regConsent,
    });

    if (!result.success) {
      setRegError(result.message);
      showToast(result.message, 'error');
    } else {
      showToast(result.message, 'success');
      setRegDni('');
      setRegName('');
      setRegPhone('');
      setRegEmail('');
      setRegPassword('');
      setRegLicense('');
      setRegPlate('');
      setRegModel('');
      setRegCapacity(35);
      setRegConsent(false);
      setIsRegisterDriverModalOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90dvh]">
        {/* Header - Exclusively for Driver Registration */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                Registrar Conductor y Vehículo
              </h2>
              <p className="text-xs text-slate-500">
                Crea las credenciales de acceso y vincula la unidad al padrón
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsRegisterDriverModalOpen(false)}
            aria-label="Cerrar ventana"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleRegisterDriver} className="p-6 space-y-4 overflow-y-auto">
          {regError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{regError}</span>
            </div>
          )}

          {/* Personal Information */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-700 block">
              Datos del Conductor y Credenciales de Acceso
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  placeholder="Ej. Jorge Ramírez Condori"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    DNI (8 dígitos) *
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="74859612"
                    value={regDni}
                    onChange={(e) => setRegDni(e.target.value.replace(/\D/g, ''))}
                    className="w-full min-h-[42px] text-xs font-mono tabular-nums font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Teléfono *
                  </label>
                  <input
                    type="tel"
                    maxLength={12}
                    placeholder="958123456"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value.replace(/[^\d+]/g, ''))}
                    className="w-full min-h-[42px] text-xs font-mono tabular-nums font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Correo Electrónico (Para iniciar sesión) *
                </label>
                <input
                  type="email"
                  placeholder="conductor.nuevo@enruta.pe"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Contraseña (mín. 8 caracteres) *
                </label>
                <input
                  type="password"
                  minLength={8}
                  placeholder="••••••••"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* License and Vehicle Details */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <span className="text-xs font-bold text-slate-700 block">
              Licencia y Unidad Vehicular Asignada
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Categoría de Licencia *
                </label>
                <select
                  value={regLicenseType}
                  onChange={(e) => setRegLicenseType(e.target.value as LicenseCategory)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="A-IIb">A-IIb (Transporte Urbano)</option>
                  <option value="A-IIIa">A-IIIa (Ómnibus / Pasajeros)</option>
                  <option value="A-IIIb">A-IIIb (Carga / Transporte)</option>
                  <option value="A-IIIc">A-IIIc (Profesional Todo Tipo)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  N° de Licencia *
                </label>
                <input
                  type="text"
                  placeholder="Q-74859612"
                  value={regLicense}
                  onChange={(e) => setRegLicense(e.target.value.toUpperCase())}
                  className="w-full min-h-[42px] text-xs font-mono font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Empresa Operadora *
                </label>
                <input
                  type="text"
                  list="sit-operators-list"
                  placeholder="Consorcio TransCayma S.A."
                  value={regCompany}
                  onChange={(e) => setRegCompany(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
                <datalist id="sit-operators-list">
                  {SIT_OPERATORS.map((op) => (
                    <option key={op} value={op} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ruta Autorizada *
                </label>
                <select
                  value={regRouteId}
                  onChange={(e) => setRegRouteId(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code} · {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Placa *
                </label>
                <input
                  type="text"
                  maxLength={7}
                  placeholder="V8Z-954"
                  value={regPlate}
                  onChange={(e) => setRegPlate(e.target.value.toUpperCase())}
                  className="w-full min-h-[42px] text-xs font-mono font-bold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sky-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Capacidad (máx. 65) *
                </label>
                <input
                  type="number"
                  min={1}
                  max={65}
                  value={regCapacity}
                  onChange={(e) => setRegCapacity(parseInt(e.target.value) || 35)}
                  className="w-full min-h-[42px] text-xs font-mono tabular-nums font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Marca / Modelo
                </label>
                <input
                  type="text"
                  placeholder="Hyundai County"
                  value={regModel}
                  onChange={(e) => setRegModel(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Consent Checkbox */}
          <label className="flex items-start gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={regConsent}
              onChange={(e) => setRegConsent(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              required
            />
            <span className="text-xs text-slate-600 leading-relaxed">
              Confirmo la veracidad de los datos del conductor y autorizo su registro y tratamiento conforme a la Ley N.º 29733 de Protección de Datos Personales.
            </span>
          </label>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsRegisterDriverModalOpen(false)}
              className="flex-1 min-h-[44px] py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-2 min-h-[44px] py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Guardar Conductor y Habilitar Acceso</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
