import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  UserProfile,
  TransitRoute,
  BusTelemetry,
  FareConfig,
  AuditLogItem,
  TripQuote,
  DriverAccountStatus,
  LicenseCategory,
  PaymentMethod,
  TicketReceipt,
} from '../types';
import {
  MOCK_ROUTES,
  INITIAL_BUSES,
  INITIAL_FARE_CONFIG,
  INITIAL_AUDIT_LOGS,
  DEFAULT_USERS,
} from '../data/mockData';
import { getOccupancyLevel } from '../utils/geoUtils';

const STORAGE_KEYS = {
  users: 'enruta_v2_users',
  buses: 'enruta_v2_buses',
  routes: 'enruta_v2_routes',
  fareConfig: 'enruta_v2_fare_config',
  auditLogs: 'enruta_v2_audit_logs',
  tickets: 'enruta_v2_tickets',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AppContextType {
  currentUser: UserProfile;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  routes: TransitRoute[];
  selectedRoute: TransitRoute | null;
  setSelectedRoute: (route: TransitRoute | null) => void;
  routeFilterId: string;
  setRouteFilterId: (routeId: string) => void;
  toggleRouteStatus: (routeId: string) => void;
  addTransitRoute: (data: {
    code: string;
    name: string;
    category: 'Troncal' | 'Alimentadora' | 'Interurbana';
    color: string;
    operatingHours: string;
    frequencyMinutes: string;
    lengthKm: number;
    fixedFare: number;
  }) => { success: boolean; message: string };
  buses: BusTelemetry[];
  selectedBus: BusTelemetry | null;
  setSelectedBus: (bus: BusTelemetry | null) => void;
  fareConfig: FareConfig;
  updateFareConfig: (newConfig: Partial<FareConfig>, notes?: string) => boolean;
  auditLogs: AuditLogItem[];
  registeredUsers: UserProfile[];
  registerPassenger: (data: {
    name: string;
    dni: string;
    phone: string;
    email: string;
    password: string;
    consentAccepted: boolean;
  }) => { success: boolean; message: string };
  registerDriverAndVehicle: (driverData: {
    dni: string;
    name: string;
    phone: string;
    email: string;
    password: string;
    license: string;
    licenseType: LicenseCategory;
    company: string;
    assignedRouteId: string;
    vehiclePlate: string;
    vehicleModel: string;
    maxCapacity: number;
    consentAccepted: boolean;
  }) => { success: boolean; message: string };
  toggleDriverStatus: (driverId: string, explicitStatus?: DriverAccountStatus) => void;
  authenticateWithCredentials: (
    role: UserRole,
    identifier: string,
    password: string
  ) => { success: boolean; message: string };
  resetPasswordLocal: (email: string, newPassword: string) => { success: boolean; message: string };
  driverPassengerCount: number;
  updateDriverPassengerCount: (delta: number) => { success: boolean; message: string };
  setDriverPassengerCountDirect: (count: number) => { success: boolean; message: string };
  isDriverGpsSharing: boolean;
  setIsDriverGpsSharing: (sharing: boolean) => void;
  isDriverInService: boolean;
  setDriverServiceState: (inService: boolean, routeId?: string) => void;
  isVehicleStopped: boolean;
  setIsVehicleStopped: (stopped: boolean) => void;
  activeTripQuote: TripQuote | null;
  setActiveTripQuote: (quote: TripQuote | null) => void;
  tickets: TicketReceipt[];
  payForTrip: (
    quote: TripQuote,
    paymentMethod: PaymentMethod,
    paymentDetail: string,
    isStudent: boolean
  ) => TicketReceipt | null;
  toasts: ToastNotification[];
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;
  isRegisterDriverModalOpen: boolean;
  setIsRegisterDriverModalOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  isGuest: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  loginAsRole: (role: UserRole, customName?: string, asGuest?: boolean) => void;
  loginAs: (user: UserProfile) => void;
  requireAuthPrompt: (message?: string) => void;
  logout: () => void;
  myDriverBus: BusTelemetry;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    const stored = loadFromStorage<UserProfile[]>(STORAGE_KEYS.users, DEFAULT_USERS);
    const mergedMap = new Map<string, UserProfile>();
    DEFAULT_USERS.forEach((u) => mergedMap.set(u.email.toLowerCase(), u));
    stored.forEach((u) => {
      const key = u.email.toLowerCase();
      if (key === 'admin@enruta.pe') {
        mergedMap.set(key, { ...u, password: u.password || 'enruta2026', role: 'admin' });
      } else if (u.role === 'conductor' && (!u.password || u.password === 'conductor2026')) {
        mergedMap.set(key, { ...u, password: 'enruta2026' });
      } else {
        mergedMap.set(key, u);
      }
    });
    return Array.from(mergedMap.values());
  });

  const [currentUser, setCurrentUser] = useState<UserProfile>(DEFAULT_USERS[0]);
  const [currentRole, setCurrentRoleState] = useState<UserRole>('pasajero');
  const [activeTab, setActiveTab] = useState<string>('map');

  const [routes, setRoutes] = useState<TransitRoute[]>(() => {
    const stored = loadFromStorage<TransitRoute[]>(STORAGE_KEYS.routes, MOCK_ROUTES);
    const mergedMap = new Map<string, TransitRoute>();
    MOCK_ROUTES.forEach((r) => mergedMap.set(r.id, { ...r, isActive: r.isActive !== false }));
    stored.forEach((r) => mergedMap.set(r.id, { ...r, isActive: r.isActive !== false }));
    return Array.from(mergedMap.values());
  });
  const [selectedRoute, setSelectedRoute] = useState<TransitRoute | null>(null);
  const [routeFilterId, setRouteFilterId] = useState<string>('all');

  const [buses, setBuses] = useState<BusTelemetry[]>(() => {
    const stored = loadFromStorage<BusTelemetry[]>(STORAGE_KEYS.buses, INITIAL_BUSES);
    const mergedMap = new Map<string, BusTelemetry>();
    INITIAL_BUSES.forEach((b) => mergedMap.set(b.id, b));
    stored.forEach((b) => mergedMap.set(b.id, b));
    return Array.from(mergedMap.values());
  });
  const [selectedBus, setSelectedBus] = useState<BusTelemetry | null>(null);

  const [fareConfig, setFareConfig] = useState<FareConfig>(() =>
    loadFromStorage<FareConfig>(STORAGE_KEYS.fareConfig, INITIAL_FARE_CONFIG)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() =>
    loadFromStorage<AuditLogItem[]>(STORAGE_KEYS.auditLogs, INITIAL_AUDIT_LOGS)
  );
  const [tickets, setTickets] = useState<TicketReceipt[]>(() =>
    loadFromStorage<TicketReceipt[]>(STORAGE_KEYS.tickets, [])
  );

  // Driver operational states
  const [driverPassengerCount, setDriverPassengerCount] = useState<number>(12);
  const [isDriverGpsSharing, setIsDriverGpsSharing] = useState<boolean>(true);
  const [isDriverInService, setIsDriverInService] = useState<boolean>(true);
  const [isVehicleStopped, setIsVehicleStopped] = useState<boolean>(true);

  const [activeTripQuote, setActiveTripQuote] = useState<TripQuote | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isRegisterDriverModalOpen, setIsRegisterDriverModalOpen] = useState<boolean>(false);

  // Sync collections to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(registeredUsers));
    } catch { /* ignore quota errors */ }
  }, [registeredUsers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.buses, JSON.stringify(buses));
    } catch { /* ignore */ }
  }, [buses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.routes, JSON.stringify(routes));
    } catch { /* ignore */ }
  }, [routes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.fareConfig, JSON.stringify(fareConfig));
    } catch { /* ignore */ }
  }, [fareConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.auditLogs, JSON.stringify(auditLogs));
    } catch { /* ignore */ }
  }, [auditLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(tickets));
    } catch { /* ignore */ }
  }, [tickets]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Resolve the currently logged-in driver's assigned vehicle
  const myDriverBus =
    buses.find(
      (b) =>
        (currentUser.role === 'conductor' &&
          (b.driverUserId === currentUser.id ||
            (currentUser.dni && b.driverDni === currentUser.dni) ||
            (currentUser.driverDetails?.vehiclePlate &&
              b.plate === currentUser.driverDetails.vehiclePlate))) ||
        false
    ) || buses[0];

  const setCurrentRole = (role: UserRole) => {
    setCurrentRoleState(role);
    const matched = registeredUsers.find((u) => u.role === role);
    if (matched) setCurrentUser(matched);
    if (role === 'pasajero') setActiveTab('map');
    else if (role === 'conductor') setActiveTab('hud');
    else if (role === 'admin') setActiveTab('tariffs');
  };

  const isGuest = Boolean(currentUser.isGuest);

  const loginAsRole = (role: UserRole, customName?: string, asGuest?: boolean) => {
    const guestFlag = asGuest ?? customName === 'Pasajero Invitado';
    setIsAuthenticated(true);
    setCurrentRoleState(role);
    const matched = registeredUsers.find((u) => u.role === role);
    if (matched && !customName && !guestFlag) {
      setCurrentUser({ ...matched, isGuest: false });
    } else {
      setCurrentUser({
        id: guestFlag ? `guest-${role}-${Date.now()}` : `user-${role}-${Date.now()}`,
        name:
          customName ||
          (role === 'conductor'
            ? 'Conductor SIT'
            : role === 'admin'
            ? 'Administrador ENRUTA'
            : 'Pasajero Invitado'),
        email: `${role}@enruta.pe`,
        role,
        isGuest: guestFlag,
      });
    }

    if (role === 'pasajero') {
      setActiveTab('map');
      showToast(
        guestFlag
          ? 'Modo consulta activado. Puedes ver el mapa, rutas y calcular tarifas.'
          : 'Bienvenido a ENRUTA. Mapa de Arequipa cargado.',
        guestFlag ? 'info' : 'success'
      );
    } else if (role === 'conductor') {
      setActiveTab('hud');
      showToast('Sesión de Conductor iniciada.', 'success');
    } else if (role === 'admin') {
      setActiveTab('tariffs');
      showToast('Sesión Administrativa iniciada.', 'success');
    }
  };

  const loginAs = (user: UserProfile) => {
    setIsAuthenticated(true);
    setCurrentUser({ ...user, isGuest: false });
    setCurrentRoleState(user.role);
    if (user.role === 'pasajero') setActiveTab('map');
    else if (user.role === 'conductor') {
      setActiveTab('hud');
      const bus = buses.find(
        (b) =>
          b.driverUserId === user.id ||
          (user.dni && b.driverDni === user.dni) ||
          b.plate === user.driverDetails?.vehiclePlate
      );
      if (bus) {
        setDriverPassengerCount(bus.currentPassengers);
        setIsDriverInService(bus.isOnline);
        setIsDriverGpsSharing(bus.isOnline);
      }
    } else if (user.role === 'admin') setActiveTab('tariffs');
    setIsRegisterDriverModalOpen(false);
    showToast(`Sesión iniciada: ${user.name}`, 'success');
  };

  const requireAuthPrompt = (message?: string) => {
    setIsAuthenticated(false);
    showToast(
      message || 'Inicia sesión o regístrate como pasajero para realizar pagos y emitir boletos.',
      'info'
    );
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast('Sesión finalizada. Regresando al inicio.', 'info');
  };

  // Passenger Self-Registration (persisted locally)
  const registerPassenger = (data: {
    name: string;
    dni: string;
    phone: string;
    email: string;
    password: string;
    consentAccepted: boolean;
  }): { success: boolean; message: string } => {
    const cleanName = data.name.trim();
    const cleanDni = data.dni.trim();
    const cleanPhone = data.phone.trim();
    const cleanEmail = data.email.trim().toLowerCase();

    if (!cleanName || cleanName.length < 3) {
      return { success: false, message: 'Ingrese su nombre completo válido.' };
    }
    if (!/^\d{8}$/.test(cleanDni)) {
      return { success: false, message: 'El DNI debe contener exactamente 8 dígitos.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, message: 'Ingrese un correo electrónico válido.' };
    }
    if (!data.password || data.password.length < 8) {
      return { success: false, message: 'La contraseña debe tener al menos 8 caracteres.' };
    }
    if (!data.consentAccepted) {
      return {
        success: false,
        message: 'Debe marcar la casilla de confirmación y tratamiento de datos.',
      };
    }

    const emailExists = registeredUsers.some(
      (u) => u.email.toLowerCase() === cleanEmail
    );
    if (emailExists) {
      return { success: false, message: 'El correo electrónico ya se encuentra registrado.' };
    }

    const dniExists = registeredUsers.some((u) => u.dni === cleanDni);
    if (dniExists) {
      return { success: false, message: 'El número de DNI ya se encuentra registrado.' };
    }

    const newPassenger: UserProfile = {
      id: `usr-pas-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password: data.password,
      role: 'pasajero',
      dni: cleanDni,
      phone: cleanPhone,
      consentAccepted: true,
      consentDate: new Date().toISOString(),
      failedAttempts: 0,
      lockedUntil: null,
      token: `jwt_pas_${Math.random().toString(36).substring(2)}`,
    };

    setRegisteredUsers((prev) => [...prev, newPassenger]);

    return {
      success: true,
      message: 'Registro completo. Vuelva a iniciar sesión con su correo y contraseña.',
    };
  };

  // Register Conductor & Vehicle from Admin Panel
  const registerDriverAndVehicle = (driverData: {
    dni: string;
    name: string;
    phone: string;
    email: string;
    password: string;
    license: string;
    licenseType: LicenseCategory;
    company: string;
    assignedRouteId: string;
    vehiclePlate: string;
    vehicleModel: string;
    maxCapacity: number;
    consentAccepted: boolean;
  }): { success: boolean; message: string } => {
    const cleanDni = driverData.dni.trim();
    const cleanPlate = driverData.vehiclePlate.trim().toUpperCase();
    const cleanEmail = driverData.email.trim().toLowerCase();
    const cleanName = driverData.name.trim();

    if (!/^\d{8}$/.test(cleanDni)) {
      return { success: false, message: 'El DNI debe contener exactamente 8 dígitos numéricos.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, message: 'Ingrese un correo electrónico válido para el conductor.' };
    }
    if (!driverData.password || driverData.password.length < 8) {
      return { success: false, message: 'La contraseña del conductor debe tener mínimo 8 caracteres.' };
    }
    if (!/^[A-Z0-9]{3}-?[A-Z0-9]{3}$/.test(cleanPlate)) {
      return { success: false, message: 'La placa vehicular debe tener formato válido (Ej. V8Z-954).' };
    }
    if (!cleanName || !driverData.license.trim()) {
      return { success: false, message: 'Todos los campos obligatorios deben completarse.' };
    }
    if (driverData.maxCapacity < 1 || driverData.maxCapacity > 65) {
      return { success: false, message: 'La capacidad de pasajeros debe estar entre 1 y 65.' };
    }
    if (!driverData.consentAccepted) {
      return {
        success: false,
        message: 'Debe confirmar el consentimiento de tratamiento de datos personales.',
      };
    }

    if (registeredUsers.some((u) => u.dni === cleanDni)) {
      return { success: false, message: `El DNI ${cleanDni} ya se encuentra registrado.` };
    }
    if (registeredUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: `El correo ${cleanEmail} ya se encuentra registrado.` };
    }
    if (buses.some((b) => b.plate === cleanPlate)) {
      return { success: false, message: `La placa ${cleanPlate} ya se encuentra registrada.` };
    }

    const assignedRoute = routes.find((r) => r.id === driverData.assignedRouteId) || routes[0];
    const newUserId = `usr-drv-${Date.now()}`;
    const newBusId = `bus-${Date.now()}`;

    const newProfile: UserProfile = {
      id: newUserId,
      name: cleanName,
      email: cleanEmail,
      password: driverData.password,
      role: 'conductor',
      dni: cleanDni,
      phone: driverData.phone.trim(),
      consentAccepted: true,
      consentDate: new Date().toISOString(),
      failedAttempts: 0,
      lockedUntil: null,
      token: `jwt_drv_${Math.random().toString(36).substring(2)}`,
      driverDetails: {
        license: driverData.license.trim().toUpperCase(),
        licenseType: driverData.licenseType,
        company: driverData.company.trim() || 'Operador SIT Arequipa',
        assignedRouteId: assignedRoute.id,
        vehiclePlate: cleanPlate,
        vehicleModel: driverData.vehicleModel.trim() || 'Minibús Urbano',
        maxCapacity: driverData.maxCapacity,
        status: 'Aprobado',
      },
    };

    const startPoint = assignedRoute.stops[0] || { lat: -16.3988, lng: -71.5369 };

    const newBus: BusTelemetry = {
      id: newBusId,
      plate: cleanPlate,
      driverName: cleanName,
      driverDni: cleanDni,
      driverUserId: newUserId,
      company: driverData.company.trim() || 'Operador SIT Arequipa',
      routeId: assignedRoute.id,
      routeCode: assignedRoute.code,
      lat: startPoint.lat,
      lng: startPoint.lng,
      speedKmH: 0,
      headingDeg: 140,
      currentPassengers: 0,
      maxCapacity: driverData.maxCapacity,
      occupancy: 'libre',
      lastUpdated: 'Recién registrado',
      isOnline: true,
      model: driverData.vehicleModel.trim() || 'Minibús Urbano',
    };

    setRegisteredUsers((prev) => [...prev, newProfile]);
    setBuses((prev) => [...prev, newBus]);

    const auditItem: AuditLogItem = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toLocaleString('es-PE'),
      adminName: currentUser.name || 'Administrador ENRUTA',
      action: 'Registro de Conductor y Vehículo',
      target: `${cleanPlate} (${cleanName})`,
      oldValue: 'Sin registro',
      newValue: 'Aprobado',
      notes: `Correo ${cleanEmail} · DNI ${cleanDni} · Licencia ${driverData.licenseType}`,
    };
    setAuditLogs((prev) => [auditItem, ...prev]);

    return {
      success: true,
      message: `Conductor ${cleanName} (${cleanEmail}) y unidad ${cleanPlate} registrados y guardados.`,
    };
  };

  // Authenticate strictly against registered users in local storage
  const authenticateWithCredentials = (
    role: UserRole,
    identifier: string,
    password: string
  ): { success: boolean; message: string } => {
    const cleanId = identifier.trim().toLowerCase();
    if (!cleanId || !password) {
      return { success: false, message: 'Ingrese su correo y contraseña.' };
    }

    if (role === 'admin') {
      if (cleanId === 'admin@enruta.pe' && password === 'enruta2026') {
        const adminProfile =
          registeredUsers.find((u) => u.email.toLowerCase() === 'admin@enruta.pe') ||
          DEFAULT_USERS.find((u) => u.role === 'admin')!;
        loginAs(adminProfile);
        return { success: true, message: 'Acceso administrativo autorizado.' };
      }
      return { success: false, message: 'Credenciales de administrador incorrectas.' };
    }

    const userIndex = registeredUsers.findIndex(
      (u) =>
        u.role === role &&
        (u.email.toLowerCase() === cleanId || (u.dni && u.dni === cleanId))
    );

    if (userIndex === -1) {
      return {
        success: false,
        message:
          role === 'conductor'
            ? 'Conductor no registrado. Debe ser registrado previamente desde Administración.'
            : 'Cuenta no encontrada. Regístrese primero para iniciar sesión.',
      };
    }

    const user = registeredUsers[userIndex];

    // Check temporary lockout (5 failed attempts -> 15 min)
    if (user.lockedUntil && Date.now() < user.lockedUntil) {
      const minsLeft = Math.ceil((user.lockedUntil - Date.now()) / 60000);
      return {
        success: false,
        message: `Cuenta bloqueada temporalmente. Intente nuevamente en ${minsLeft} min.`,
      };
    }

    // Check password
    if (user.password !== password) {
      const nextAttempts = (user.failedAttempts || 0) + 1;
      const shouldLock = nextAttempts >= 5;
      setRegisteredUsers((prev) =>
        prev.map((u, idx) =>
          idx === userIndex
            ? {
                ...u,
                failedAttempts: shouldLock ? 0 : nextAttempts,
                lockedUntil: shouldLock ? Date.now() + 15 * 60 * 1000 : null,
              }
            : u
        )
      );
      return {
        success: false,
        message: shouldLock
          ? 'Cuenta bloqueada temporalmente por 15 minutos tras 5 intentos fallidos.'
          : `Credenciales incorrectas. Intentos restantes: ${5 - nextAttempts}.`,
      };
    }

    // For drivers, verify account status is Aprobado
    if (role === 'conductor') {
      const status = user.driverDetails?.status;
      if (status === 'Pendiente') {
        return {
          success: false,
          message: 'Cuenta pendiente de aprobación por el administrador.',
        };
      }
      if (status === 'Suspendido') {
        return {
          success: false,
          message: 'Cuenta suspendida por administración. Contacte al operador SIT.',
        };
      }
    }

    // Reset failed attempts & login
    const updatedUser: UserProfile = {
      ...user,
      failedAttempts: 0,
      lockedUntil: null,
      token: `jwt_${role}_${Date.now()}`,
    };
    setRegisteredUsers((prev) =>
      prev.map((u, idx) => (idx === userIndex ? updatedUser : u))
    );
    loginAs(updatedUser);
    return { success: true, message: 'Sesión iniciada correctamente.' };
  };

  const resetPasswordLocal = (
    email: string,
    newPassword: string
  ): { success: boolean; message: string } => {
    const cleanEmail = email.trim().toLowerCase();
    if (!newPassword || newPassword.length < 8) {
      return { success: false, message: 'La nueva contraseña debe tener mínimo 8 caracteres.' };
    }
    const found = registeredUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found) {
      return { success: false, message: 'No existe una cuenta registrada con ese correo.' };
    }
    setRegisteredUsers((prev) =>
      prev.map((u) =>
        u.email.toLowerCase() === cleanEmail
          ? { ...u, password: newPassword, failedAttempts: 0, lockedUntil: null }
          : u
      )
    );
    return { success: true, message: 'Contraseña actualizada correctamente. Ya puede iniciar sesión.' };
  };

  const toggleDriverStatus = (driverId: string, explicitStatus?: DriverAccountStatus) => {
    const targetUser = registeredUsers.find((u) => u.id === driverId);
    if (!targetUser || !targetUser.driverDetails) return;

    const currentStatus = targetUser.driverDetails.status;
    const nextStatus: DriverAccountStatus =
      explicitStatus || (currentStatus === 'Aprobado' ? 'Suspendido' : 'Aprobado');

    setRegisteredUsers((prev) =>
      prev.map((user) =>
        user.id === driverId && user.driverDetails
          ? {
              ...user,
              driverDetails: {
                ...user.driverDetails,
                status: nextStatus,
              },
            }
          : user
      )
    );

    // Reflect immediately on live fleet map
    const isNowOnline = nextStatus === 'Aprobado';
    setBuses((prev) =>
      prev.map((b) =>
        b.driverUserId === driverId ||
        (targetUser.dni && b.driverDni === targetUser.dni) ||
        b.plate === targetUser.driverDetails?.vehiclePlate
          ? { ...b, isOnline: isNowOnline }
          : b
      )
    );

    const auditItem: AuditLogItem = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toLocaleString('es-PE'),
      adminName: currentUser.name || 'Administrador ENRUTA',
      action: 'Cambio de Estado de Conductor',
      target: `${targetUser.name} (${targetUser.driverDetails.vehiclePlate})`,
      oldValue: currentStatus,
      newValue: nextStatus,
      notes: isNowOnline
        ? 'Conductor habilitado para operar servicio'
        : 'Conductor suspendido · Unidad retirada del mapa en vivo',
    };
    setAuditLogs((prev) => [auditItem, ...prev]);

    showToast(`Conductor ${targetUser.name} marcado como ${nextStatus}.`, 'info');
  };

  // Route Management (Admin)
  const toggleRouteStatus = (routeId: string) => {
    const target = routes.find((r) => r.id === routeId);
    if (!target) return;
    const nextActive = target.isActive === false;
    setRoutes((prev) =>
      prev.map((r) => (r.id === routeId ? { ...r, isActive: nextActive } : r))
    );
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toLocaleString('es-PE'),
        adminName: currentUser.name || 'Administrador ENRUTA',
        action: 'Estado de Ruta',
        target: `${target.code} · ${target.name}`,
        oldValue: target.isActive === false ? 'Inactiva' : 'Activa',
        newValue: nextActive ? 'Activa' : 'Inactiva',
        notes: 'Actualización de catálogo de rutas',
      },
      ...prev,
    ]);
    showToast(`Ruta ${target.code} ${nextActive ? 'activada' : 'desactivada'}.`, 'info');
  };

  const addTransitRoute = (data: {
    code: string;
    name: string;
    category: 'Troncal' | 'Alimentadora' | 'Interurbana';
    color: string;
    operatingHours: string;
    frequencyMinutes: string;
    lengthKm: number;
    fixedFare: number;
  }): { success: boolean; message: string } => {
    const cleanCode = data.code.trim().toUpperCase();
    if (!cleanCode || !data.name.trim()) {
      return { success: false, message: 'El código y nombre de la ruta son obligatorios.' };
    }
    if (routes.some((r) => r.code.toUpperCase() === cleanCode)) {
      return { success: false, message: `La ruta ${cleanCode} ya existe en el catálogo.` };
    }

    const newRoute: TransitRoute = {
      id: `route-${Date.now()}`,
      code: cleanCode,
      name: data.name.trim(),
      category: data.category,
      color: data.color || '#0284C7',
      operatingHours: data.operatingHours.trim() || '05:30 - 22:30 hrs',
      frequencyMinutes: data.frequencyMinutes.trim() || '6 - 8 min',
      lengthKm: data.lengthKm || 8.5,
      fixedFare: data.fixedFare || 1.2,
      isActive: true,
      stops: [
        {
          id: `${cleanCode}-s1`,
          name: 'Paradero Inicial Plaza de Armas',
          lat: -16.3988,
          lng: -71.5369,
          district: 'Cercado',
          order: 1,
        },
        {
          id: `${cleanCode}-s2`,
          name: 'Paradero Intermedio Av. Ejército',
          lat: -16.388,
          lng: -71.5425,
          district: 'Yanahuara',
          order: 2,
        },
      ],
      path: [
        [-16.3988, -71.5369],
        [-16.393, -71.54],
        [-16.388, -71.5425],
      ],
    };

    setRoutes((prev) => [...prev, newRoute]);
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toLocaleString('es-PE'),
        adminName: currentUser.name || 'Administrador ENRUTA',
        action: 'Nueva Ruta Registrada',
        target: `${cleanCode} · ${newRoute.name}`,
        oldValue: 'Inexistente',
        newValue: 'Activa',
        notes: `Categoría ${newRoute.category} · ${newRoute.lengthKm} km`,
      },
      ...prev,
    ]);

    return { success: true, message: `Ruta ${cleanCode} registrada correctamente.` };
  };

  // Driver Service Activation & Safety Speed Lock
  const setDriverServiceState = (inService: boolean, routeId?: string) => {
    setIsDriverInService(inService);
    setIsDriverGpsSharing(inService);
    const nextRoute = routeId ? routes.find((r) => r.id === routeId) : undefined;

    if (!inService) {
      setDriverPassengerCount(0);
    }

    setBuses((prev) =>
      prev.map((b) =>
        b.id === myDriverBus.id
          ? {
              ...b,
              isOnline: inService,
              currentPassengers: inService ? b.currentPassengers : 0,
              occupancy: inService ? b.occupancy : 'libre',
              routeId: nextRoute ? nextRoute.id : b.routeId,
              routeCode: nextRoute ? nextRoute.code : b.routeCode,
              lastUpdated: inService ? 'En servicio ahora' : 'Servicio finalizado',
            }
          : b
      )
    );

    showToast(
      inService
        ? `Servicio iniciado en ruta ${nextRoute?.code || myDriverBus.routeCode}. Unidad visible en mapa.`
        : 'Servicio finalizado. Unidad retirada del mapa en vivo.',
      inService ? 'success' : 'info'
    );
  };

  const updateDriverPassengerCount = (delta: number) => {
    if (!isDriverInService) {
      return {
        success: false,
        message: 'Debes iniciar servicio antes de registrar pasajeros.',
      };
    }
    if (!isVehicleStopped) {
      return {
        success: false,
        message: 'Por seguridad vial, detén el vehículo (< 5 km/h) para modificar el aforo.',
      };
    }

    const nextCount = driverPassengerCount + delta;
    if (nextCount < 0) {
      return { success: false, message: 'El contador de pasajeros ya se encuentra en 0.' };
    }
    if (nextCount > myDriverBus.maxCapacity) {
      return {
        success: false,
        message: `¡Capacidad máxima alcanzada! Límite vehicular: ${myDriverBus.maxCapacity} pasajeros.`,
      };
    }

    setDriverPassengerCount(nextCount);
    const newOccupancy = getOccupancyLevel(nextCount, myDriverBus.maxCapacity);

    setBuses((prev) =>
      prev.map((b) =>
        b.id === myDriverBus.id
          ? {
              ...b,
              currentPassengers: nextCount,
              occupancy: newOccupancy,
              lastUpdated: 'Hace un instante',
            }
          : b
      )
    );

    return {
      success: true,
      message:
        delta > 0
          ? `Pasajero abordado (+${delta}). Total: ${nextCount}/${myDriverBus.maxCapacity}`
          : `Pasajero descendió (${delta}). Total: ${nextCount}/${myDriverBus.maxCapacity}`,
    };
  };

  const setDriverPassengerCountDirect = (count: number) => {
    if (count < 0) {
      return { success: false, message: 'El contador no puede ser negativo.' };
    }
    if (count > myDriverBus.maxCapacity) {
      return {
        success: false,
        message: `¡Capacidad excedida! Límite: ${myDriverBus.maxCapacity} pasajeros.`,
      };
    }
    setDriverPassengerCount(count);
    const newOccupancy = getOccupancyLevel(count, myDriverBus.maxCapacity);
    setBuses((prev) =>
      prev.map((b) =>
        b.id === myDriverBus.id
          ? {
              ...b,
              currentPassengers: count,
              occupancy: newOccupancy,
              lastUpdated: 'Hace un instante',
            }
          : b
      )
    );
    return { success: true, message: `Ocupación fijada en ${count} pasajeros.` };
  };

  // Distance-based Payment Processing -> Digital Ticket Receipt (Authenticated passengers only)
  const payForTrip = (
    quote: TripQuote,
    paymentMethod: PaymentMethod,
    paymentDetail: string,
    isStudent: boolean
  ): TicketReceipt | null => {
    if (isGuest) {
      showToast('Debes iniciar sesión o registrarte antes de pagar un boleto.', 'warning');
      return null;
    }

    const methodLabels: Record<PaymentMethod, string> = {
      yape: 'Yape',
      plin: 'Plin',
      tarjeta: 'Tarjeta Débito/Crédito',
      billetera: 'Billetera ENRUTA',
    };

    const amount = isStudent ? quote.studentFare : quote.totalFare;
    const chosenRoute = quote.suggestedRoute || routes[0];
    const code = `ENR-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now()
      .toString()
      .slice(-4)}`;

    const receipt: TicketReceipt = {
      id: `tkt-${Date.now()}`,
      code,
      passengerName: currentUser.name || 'Pasajero ENRUTA',
      passengerEmail: currentUser.email || 'pasajero@enruta.pe',
      routeCode: chosenRoute?.code || 'C-1',
      routeName: chosenRoute?.name || 'Troncal SIT Arequipa',
      originName: quote.originName,
      destinationName: quote.destinationName,
      distanceKm: quote.distanceKm,
      passengerType: isStudent ? 'estudiante' : 'general',
      paymentMethod,
      paymentLabel: `${methodLabels[paymentMethod]}${paymentDetail ? ` · ${paymentDetail}` : ''}`,
      amountPaid: amount,
      timestamp: new Date().toLocaleString('es-PE'),
      status: 'Pagado',
    };

    setTickets((prev) => [receipt, ...prev]);
    showToast(`Pago confirmado por S/ ${amount.toFixed(2)} (${methodLabels[paymentMethod]})`, 'success');
    return receipt;
  };

  // Update Fare Configuration with Audit Log
  const updateFareConfig = (newVals: Partial<FareConfig>, notes?: string): boolean => {
    if (newVals.baseFare !== undefined && newVals.baseFare <= 0) {
      showToast('La Tarifa Base debe ser un valor positivo mayor a S/ 0.00.', 'error');
      return false;
    }
    if (newVals.costPerKm !== undefined && newVals.costPerKm < 0) {
      showToast('El costo por kilómetro no puede ser negativo.', 'error');
      return false;
    }

    const previousConfig = { ...fareConfig };
    const updated = {
      ...fareConfig,
      ...newVals,
      lastUpdated: new Date().toLocaleDateString('es-PE', { hour: '2-digit', minute: '2-digit' }),
      updatedBy: currentUser.name || 'Administrador',
    };

    setFareConfig(updated);

    const changedKeys = Object.keys(newVals) as (keyof FareConfig)[];
    changedKeys.forEach((key) => {
      const oldVal = previousConfig[key];
      const newVal = newVals[key];
      if (oldVal !== newVal) {
        const auditItem: AuditLogItem = {
          id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          timestamp: new Date().toLocaleString('es-PE'),
          adminName: currentUser.name || 'Administrador ENRUTA',
          action: 'Actualización Parámetros Tarifarios',
          target: String(key),
          oldValue: String(oldVal),
          newValue: String(newVal),
          notes: notes || 'Modificación manual desde consola de administración',
        };
        setAuditLogs((prev) => [auditItem, ...prev]);
      }
    });

    fetch('/api/admin/tarifas/ruta-c1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tarifa_base: newVals.baseFare,
        costo_km: newVals.costPerKm,
        recargo_nocturno:
          newVals.nightSurchargePercent !== undefined
            ? newVals.nightSurchargePercent / 100
            : undefined,
      }),
    }).catch(() => {});

    showToast('Tarifa parametrizada correctamente', 'success');
    return true;
  };

  // Periodic GPS telemetry motion simulation for active online units
  useEffect(() => {
    const interval = setInterval(() => {
      setBuses((prevBuses) =>
        prevBuses.map((bus) => {
          if (!bus.isOnline) return bus;
          if (bus.id === myDriverBus.id && (!isDriverGpsSharing || !isDriverInService)) {
            return { ...bus, speedKmH: 0, lastUpdated: 'GPS pausado' };
          }

          if (bus.id === myDriverBus.id && isVehicleStopped) {
            return { ...bus, speedKmH: 0, lastUpdated: 'Detenido en paradero' };
          }

          const route = routes.find((r) => r.id === bus.routeId);
          if (!route || route.path.length < 2) return bus;

          const angleRad = (bus.headingDeg * Math.PI) / 180;
          const speedFactor = 0.00018;
          let nextLat = bus.lat + Math.cos(angleRad) * speedFactor;
          let nextLng = bus.lng + Math.sin(angleRad) * speedFactor;

          const minLat = Math.min(...route.path.map((p) => p[0])) - 0.004;
          const maxLat = Math.max(...route.path.map((p) => p[0])) + 0.004;
          const minLng = Math.min(...route.path.map((p) => p[1])) - 0.004;
          const maxLng = Math.max(...route.path.map((p) => p[1])) + 0.004;

          let nextHeading = bus.headingDeg + (Math.random() - 0.5) * 14;
          if (nextLat < minLat || nextLat > maxLat || nextLng < minLng || nextLng > maxLng) {
            nextHeading = (bus.headingDeg + 180) % 360;
            nextLat = Math.max(minLat, Math.min(maxLat, nextLat));
            nextLng = Math.max(minLng, Math.min(maxLng, nextLng));
          }

          return {
            ...bus,
            lat: Number(nextLat.toFixed(6)),
            lng: Number(nextLng.toFixed(6)),
            headingDeg: Math.round(nextHeading),
            speedKmH: Math.max(12, Math.min(48, Math.round(bus.speedKmH + (Math.random() - 0.5) * 4))),
            lastUpdated: 'Hace 1 seg',
          };
        })
      );
    }, 1800);

    return () => clearInterval(interval);
  }, [routes, isDriverGpsSharing, isDriverInService, isVehicleStopped, myDriverBus.id]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        setCurrentRole,
        activeTab,
        setActiveTab,
        routes,
        selectedRoute,
        setSelectedRoute,
        routeFilterId,
        setRouteFilterId,
        toggleRouteStatus,
        addTransitRoute,
        buses,
        selectedBus,
        setSelectedBus,
        fareConfig,
        updateFareConfig,
        auditLogs,
        registeredUsers,
        registerPassenger,
        registerDriverAndVehicle,
        toggleDriverStatus,
        authenticateWithCredentials,
        resetPasswordLocal,
        driverPassengerCount,
        updateDriverPassengerCount,
        setDriverPassengerCountDirect,
        isDriverGpsSharing,
        setIsDriverGpsSharing,
        isDriverInService,
        setDriverServiceState,
        isVehicleStopped,
        setIsVehicleStopped,
        activeTripQuote,
        setActiveTripQuote,
        tickets,
        payForTrip,
        toasts,
        showToast,
        removeToast,
        isRegisterDriverModalOpen,
        setIsRegisterDriverModalOpen,
        isAuthenticated,
        isGuest,
        setIsAuthenticated,
        loginAsRole,
        loginAs,
        requireAuthPrompt,
        logout,
        myDriverBus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe utilizarse dentro de un AppProvider');
  }
  return context;
};
