import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EnrutaLogo } from '../common/EnrutaLogo';
import {
  Users,
  Bus,
  Lock,
  Mail,
  Shield,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
  UserPlus,
  AlertCircle,
  KeyRound,
} from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const {
    loginAsRole,
    loginAs,
    registeredUsers,
    registerPassenger,
    authenticateWithCredentials,
    resetPasswordLocal,
    showToast,
  } = useApp();

  const [selectedRole, setSelectedRole] = useState<'pasajero' | 'conductor'>('pasajero');
  const [emailOrDni, setEmailOrDni] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Passenger Registration Modal State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [regComplete, setRegComplete] = useState(false);
  const [regName, setRegName] = useState('');
  const [regDni, setRegDni] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regConsent, setRegConsent] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Admin Login Modal State
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);

  // Password Recovery Modal State
  const [isRecoverModalOpen, setIsRecoverModalOpen] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState('');
  const [recoverPassword, setRecoverPassword] = useState('');
  const [recoverMessage, setRecoverMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleGoogleLogin = () => {
    if (selectedRole === 'pasajero') {
      const passengerUser = registeredUsers.find((u) => u.role === 'pasajero') || {
        id: 'usr-google-pass',
        name: 'Pasajero Google',
        email: 'pasajero@gmail.com',
        role: 'pasajero' as const,
      };
      loginAs(passengerUser);
    } else {
      const approvedDriver = registeredUsers.find(
        (u) => u.role === 'conductor' && u.driverDetails?.status === 'Aprobado'
      );
      if (!approvedDriver) {
        setLoginError('No hay un conductor aprobado vinculado a Google. Use su correo registrado.');
        return;
      }
      loginAs(approvedDriver);
    }
  };

  const handleStandardLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const res = authenticateWithCredentials(selectedRole, emailOrDni, password);
    if (!res.success) {
      setLoginError(res.message);
      showToast(res.message, 'error');
    }
  };

  const handleOpenRegisterModal = () => {
    setRegError(null);
    setRegComplete(false);
    setIsRegisterModalOpen(true);
  };

  const handlePassengerRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (regPassword !== regConfirmPassword) {
      setRegError('Las contraseñas no coinciden.');
      return;
    }

    const res = registerPassenger({
      name: regName,
      dni: regDni,
      phone: regPhone,
      email: regEmail,
      password: regPassword,
      consentAccepted: regConsent,
    });

    if (!res.success) {
      setRegError(res.message);
      showToast(res.message, 'error');
    } else {
      setRegComplete(true);
      showToast('Registro completo. Vuelva a iniciar sesión.', 'success');
    }
  };

  const handleFinishRegistrationAndReturnToLogin = () => {
    setEmailOrDni(regEmail.trim().toLowerCase());
    setPassword('');
    setSelectedRole('pasajero');
    setLoginError(null);
    setRegName('');
    setRegDni('');
    setRegPhone('');
    setRegEmail('');
    setRegPassword('');
    setRegConfirmPassword('');
    setRegConsent(false);
    setRegComplete(false);
    setIsRegisterModalOpen(false);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    const res = authenticateWithCredentials('admin', adminEmail, adminPassword);
    if (!res.success) {
      setAdminError(res.message);
      showToast(res.message, 'error');
    } else {
      setIsAdminModalOpen(false);
    }
  };

  const handleRecoverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = resetPasswordLocal(recoverEmail, recoverPassword);
    setRecoverMessage({ type: res.success ? 'ok' : 'err', text: res.message });
    if (res.success) {
      showToast(res.message, 'success');
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-slate-100 via-sky-50/40 to-slate-200 flex flex-col items-center justify-between p-4 sm:p-6 overflow-y-auto">
      {/* Top Bar with Admin quick access */}
      <div className="w-full max-w-md flex justify-end pt-1">
        <button
          onClick={() => {
            setAdminError(null);
            setIsAdminModalOpen(true);
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white/90 hover:bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs transition-all"
        >
          <Shield className="w-3.5 h-3.5 text-slate-700" />
          <span>Acceso Administrador</span>
        </button>
      </div>

      {/* Main Unified Login Card */}
      <div className="w-full max-w-md my-4">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/90 p-6 sm:p-8 relative overflow-hidden">
          <div className="text-center mb-5">
            <div className="inline-block">
              <EnrutaLogo size="lg" showTagline={true} variant="full" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-3">
              Iniciar Sesión
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {selectedRole === 'pasajero'
                ? 'Monitorea rutas en vivo, calcula tarifas y paga tu pasaje'
                : 'Ingresa con las credenciales registradas por administración'}
            </p>
          </div>

          {/* Google Sign-In Button (Passenger primarily) */}
          {selectedRole === 'pasajero' && (
            <>
              <div className="mb-3">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full min-h-[44px] py-2.5 px-4 bg-white hover:bg-slate-50 active:scale-[0.99] border border-slate-300 rounded-xl font-semibold text-xs text-slate-700 shadow-xs transition-all flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continuar con Google</span>
                </button>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-3 text-[11px] font-medium text-slate-400">
                  o ingresa con tu cuenta
                </span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>
            </>
          )}

          {loginError && (
            <div className="mb-3 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Standard Login Form */}
          <form onSubmit={handleStandardLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {selectedRole === 'pasajero'
                  ? 'Correo electrónico o DNI'
                  : 'Correo electrónico o DNI del conductor'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder={
                    selectedRole === 'pasajero'
                      ? 'ej. pasajero@enruta.pe'
                      : 'ej. conductor@enruta.pe o DNI'
                  }
                  value={emailOrDni}
                  onChange={(e) => setEmailOrDni(e.target.value)}
                  className="w-full min-h-[44px] text-xs font-medium pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setRecoverMessage(null);
                    setIsRecoverModalOpen(true);
                  }}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[44px] text-xs font-medium pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Mostrar u ocultar contraseña"
                  className="absolute right-2 top-1.5 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`w-full min-h-[46px] py-3 px-4 font-bold text-xs text-white rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-[0.99] ${
                selectedRole === 'pasajero'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  : 'bg-sky-600 hover:bg-sky-700 shadow-sky-600/20'
              }`}
            >
              <span>
                {selectedRole === 'pasajero'
                  ? 'Iniciar sesión como Pasajero'
                  : 'Ingresar a Cabina del Conductor'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Passenger Actions: Register + Guest Consultation */}
          {selectedRole === 'pasajero' ? (
            <div className="mt-4 space-y-2.5 text-center">
              <button
                type="button"
                onClick={handleOpenRegisterModal}
                className="w-full min-h-[44px] py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <UserPlus className="w-4 h-4 text-emerald-700" />
                <span>Registrar nueva cuenta de Pasajero</span>
              </button>

              <button
                type="button"
                onClick={() => loginAsRole('pasajero', 'Pasajero Invitado', true)}
                className="text-xs font-medium text-slate-500 hover:text-emerald-700 underline py-1"
              >
                Consultar mapa y tarifas sin cuenta
              </button>
            </div>
          ) : (
            <p className="mt-4 text-center text-[11px] text-slate-500">
              Las cuentas de conductores son registradas y habilitadas por la administración del sistema.
            </p>
          )}

          {/* Bottom 2-Option Selector: Pasajero | Conductor */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <span className="block text-center text-[11px] font-semibold text-slate-400 mb-2">
              Tipo de Acceso
            </span>

            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('pasajero');
                  setLoginError(null);
                }}
                className={`min-h-[42px] py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  selectedRole === 'pasajero'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Pasajero</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('conductor');
                  setLoginError(null);
                }}
                className={`min-h-[42px] py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  selectedRole === 'conductor'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Bus className="w-4 h-4" />
                <span>Conductor</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Footer */}
      <div className="w-full max-w-md text-center pb-2 text-[11px] text-slate-400">
        ENRUTA · Transporte Urbano Arequipa
      </div>

      {/* Passenger Registration Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col max-h-[90dvh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-base">
                    Registro de Pasajero
                  </h2>
                  <p className="text-xs text-slate-500">
                    Completa tus datos para crear tu cuenta personal
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                aria-label="Cerrar registro"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {regComplete ? (
              <div className="p-7 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Registro completo
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Tu cuenta ha sido guardada correctamente. Por seguridad,{' '}
                    <span className="font-bold text-slate-900">vuelva a iniciar sesión</span> con su correo y contraseña registrados.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium">
                  Correo registrado: <span className="font-bold text-emerald-700">{regEmail}</span>
                </div>

                <button
                  type="button"
                  onClick={handleFinishRegistrationAndReturnToLogin}
                  className="w-full min-h-[46px] py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <span>Volver a Iniciar Sesión</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handlePassengerRegister} className="p-6 space-y-3.5 overflow-y-auto">
                {regError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{regError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombres y Apellidos *
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Valeria Huamán Quispe"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      DNI (8 dígitos) *
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      placeholder="76891023"
                      value={regDni}
                      onChange={(e) => setRegDni(e.target.value.replace(/\D/g, ''))}
                      className="w-full min-h-[42px] text-xs font-mono tabular-nums font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Celular *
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

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    placeholder="tu.correo@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Contraseña (mín. 8 car.) *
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

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Confirmar Contraseña *
                    </label>
                    <input
                      type="password"
                      minLength={8}
                      placeholder="••••••••"
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>
                </div>

                {/* Mandatory Confirmation Checkbox */}
                <label className="flex items-start gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={regConsent}
                    onChange={(e) => setRegConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    required
                  />
                  <span className="text-xs text-slate-600 leading-relaxed">
                    Confirmo que mis datos son correctos y acepto los Términos del Servicio y Política de Privacidad (Ley N.º 29733).
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full min-h-[46px] py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
                >
                  Completar Registro
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Admin Login Modal (admin@enruta.pe / enruta2026) */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-sm p-6 relative">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-slate-100 rounded-xl text-slate-800">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Acceso Administrativo
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Gestión de tarifas y conductores
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsAdminModalOpen(false)}
                aria-label="Cerrar acceso administrativo"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {adminError && (
              <div className="mb-3 p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{adminError}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Correo Administrador
                </label>
                <input
                  type="email"
                  placeholder="admin@enruta.pe"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contraseña de Seguridad
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors mt-1"
              >
                Ingresar al Panel Administrativo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Password Recovery Modal */}
      {isRecoverModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-sm p-6 relative">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Restablecer Contraseña
                </h3>
              </div>
              <button
                onClick={() => setIsRecoverModalOpen(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {recoverMessage && (
              <div
                className={`mb-3 p-2.5 rounded-xl text-xs border ${
                  recoverMessage.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {recoverMessage.text}
              </div>
            )}

            <form onSubmit={handleRecoverSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Correo Registrado
                </label>
                <input
                  type="email"
                  placeholder="tu.correo@enruta.pe"
                  value={recoverEmail}
                  onChange={(e) => setRecoverEmail(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nueva Contraseña (mín. 8 car.)
                </label>
                <input
                  type="password"
                  minLength={8}
                  placeholder="••••••••"
                  value={recoverPassword}
                  onChange={(e) => setRecoverPassword(e.target.value)}
                  className="w-full min-h-[42px] text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors"
              >
                Actualizar Contraseña
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
