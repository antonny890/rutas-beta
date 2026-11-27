export type UserRole = 'pasajero' | 'conductor' | 'admin';

export type OccupancyLevel = 'libre' | 'medio' | 'lleno';

export type DriverAccountStatus = 'Aprobado' | 'Pendiente' | 'Suspendido';

export type LicenseCategory = 'A-IIb' | 'A-IIIa' | 'A-IIIb' | 'A-IIIc';

export type PaymentMethod = 'yape' | 'plin' | 'tarjeta' | 'billetera';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  token?: string;
  isGuest?: boolean;
  dni?: string;
  phone?: string;
  consentAccepted?: boolean;
  consentDate?: string;
  failedAttempts?: number;
  lockedUntil?: number | null;
  driverDetails?: {
    license: string;
    licenseType: LicenseCategory;
    company: string;
    assignedRouteId: string;
    vehiclePlate: string;
    vehicleModel: string;
    maxCapacity: number;
    status: DriverAccountStatus;
  };
}

export interface BusStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  district: string;
  order: number;
}

export interface TransitRoute {
  id: string;
  code: string;
  name: string;
  category: 'Troncal' | 'Alimentadora' | 'Interurbana';
  color: string;
  operatingHours: string;
  frequencyMinutes: string;
  lengthKm: number;
  fixedFare: number;
  isActive?: boolean;
  stops: BusStop[];
  path: [number, number][];
}

export interface BusTelemetry {
  id: string;
  plate: string;
  driverName: string;
  driverDni: string;
  driverUserId?: string;
  company?: string;
  routeId: string;
  routeCode: string;
  lat: number;
  lng: number;
  speedKmH: number;
  headingDeg: number;
  currentPassengers: number;
  maxCapacity: number;
  occupancy: OccupancyLevel;
  lastUpdated: string;
  isOnline: boolean;
  model: string;
}

export interface FareConfig {
  tariffType: 'distancia' | 'fija';
  baseFare: number;
  costPerKm: number;
  nightSurchargePercent: number;
  studentDiscountPercent: number;
  arequipaMaxRadiusKm: number;
  lastUpdated: string;
  updatedBy: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  adminName: string;
  action: string;
  target: string;
  oldValue: string;
  newValue: string;
  notes?: string;
}

export interface SuggestedRouteMatch {
  route: TransitRoute;
  boardingStop: BusStop;
  alightingStop: BusStop;
  walkToBoardMin: number;
  walkFromAlightMin: number;
}

export interface TripQuote {
  originName: string;
  originCoords: [number, number];
  destinationName: string;
  destinationCoords: [number, number];
  distanceKm: number;
  estimatedMinutes: number;
  baseFare: number;
  distanceFare: number;
  nightSurcharge: number;
  isNightTime: boolean;
  totalFare: number;
  studentFare: number;
  isWithinArequipaCoverage: boolean;
  suggestedRoute?: TransitRoute;
  suggestedMatches?: SuggestedRouteMatch[];
}

export interface TicketReceipt {
  id: string;
  code: string;
  passengerName: string;
  passengerEmail: string;
  routeCode: string;
  routeName: string;
  originName: string;
  destinationName: string;
  distanceKm: number;
  passengerType: 'general' | 'estudiante';
  paymentMethod: PaymentMethod;
  paymentLabel: string;
  amountPaid: number;
  timestamp: string;
  status: 'Pagado' | 'Validado';
}
