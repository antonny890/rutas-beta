import { AREQUIPA_CENTER, AREQUIPA_MAX_RADIUS_KM } from '../data/mockData';
import {
  BusStop,
  BusTelemetry,
  FareConfig,
  SuggestedRouteMatch,
  TransitRoute,
  TripQuote,
} from '../types';

/**
 * Calculates distance in kilometers between two lat/lng coordinates via Haversine formula
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Verifies if a given coordinate lies within the recognized Arequipa urban perimeter
 */
export function isWithinArequipaCoverage(lat: number, lng: number): boolean {
  const distFromCenter = calculateDistanceKm(
    AREQUIPA_CENTER[0],
    AREQUIPA_CENTER[1],
    lat,
    lng
  );
  return distFromCenter <= AREQUIPA_MAX_RADIUS_KM;
}

/**
 * Determines occupancy level string based on passenger count and capacity
 */
export function getOccupancyLevel(current: number, max: number): 'libre' | 'medio' | 'lleno' {
  if (max <= 0) return 'libre';
  const ratio = current / max;
  if (ratio < 0.5) return 'libre';
  if (ratio < 0.9) return 'medio';
  return 'lleno';
}

/**
 * Finds matching active SIT routes whose stops pass near origin and destination
 */
export function findSuggestedRoutes(
  originCoords: [number, number],
  destinationCoords: [number, number],
  routes: TransitRoute[]
): SuggestedRouteMatch[] {
  const matches: SuggestedRouteMatch[] = [];

  for (const route of routes) {
    if (route.isActive === false || route.stops.length < 2) continue;

    let bestBoard: BusStop = route.stops[0];
    let minBoardDist = Infinity;
    for (const stop of route.stops) {
      const d = calculateDistanceKm(originCoords[0], originCoords[1], stop.lat, stop.lng);
      if (d < minBoardDist) {
        minBoardDist = d;
        bestBoard = stop;
      }
    }

    let bestAlight: BusStop = route.stops[route.stops.length - 1];
    let minAlightDist = Infinity;
    for (const stop of route.stops) {
      const d = calculateDistanceKm(destinationCoords[0], destinationCoords[1], stop.lat, stop.lng);
      if (d < minAlightDist) {
        minAlightDist = d;
        bestAlight = stop;
      }
    }

    if (bestBoard.id !== bestAlight.id && minBoardDist <= 2.5 && minAlightDist <= 2.5) {
      matches.push({
        route,
        boardingStop: bestBoard,
        alightingStop: bestAlight,
        walkToBoardMin: Math.max(1, Math.round((minBoardDist * 1000) / 75)),
        walkFromAlightMin: Math.max(1, Math.round((minAlightDist * 1000) / 75)),
      });
    }
  }

  return matches.sort(
    (a, b) => a.walkToBoardMin + a.walkFromAlightMin - (b.walkToBoardMin + b.walkFromAlightMin)
  );
}

/**
 * Estimates ETA in minutes for active buses approaching a specific stop
 */
export function estimateStopEtas(
  stop: BusStop,
  routeId: string,
  buses: BusTelemetry[]
): Array<{ bus: BusTelemetry; etaMinutes: number; distanceKm: number }> {
  return buses
    .filter((b) => b.isOnline && b.routeId === routeId)
    .map((bus) => {
      const distanceKm = calculateDistanceKm(bus.lat, bus.lng, stop.lat, stop.lng);
      const speed = Math.max(14, bus.speedKmH || 20);
      const etaMinutes = Math.max(1, Math.round((distanceKm / speed) * 60));
      return { bus, etaMinutes, distanceKm };
    })
    .sort((a, b) => a.etaMinutes - b.etaMinutes);
}

/**
 * Calculate dynamic or fixed public transport fare rounded to S/ 0.10
 */
export function calculateTripFare(
  originCoords: [number, number],
  destinationCoords: [number, number],
  fareConfig: FareConfig,
  forceNight: boolean = false,
  routes: TransitRoute[] = []
): TripQuote {
  const distKm = calculateDistanceKm(
    originCoords[0],
    originCoords[1],
    destinationCoords[0],
    destinationCoords[1]
  );

  const withinCoverage =
    isWithinArequipaCoverage(originCoords[0], originCoords[1]) &&
    isWithinArequipaCoverage(destinationCoords[0], destinationCoords[1]);

  const currentHour = new Date().getHours();
  const isNightTime = forceNight || currentHour >= 21 || currentHour < 5;

  const baseFare = fareConfig.baseFare;
  let distanceFare = 0;

  if (fareConfig.tariffType === 'distancia') {
    distanceFare = Number((distKm * fareConfig.costPerKm).toFixed(2));
  } else {
    distanceFare = 0.5;
  }

  const subtotal = baseFare + distanceFare;
  const nightSurcharge = isNightTime
    ? Number(((subtotal * fareConfig.nightSurchargePercent) / 100).toFixed(2))
    : 0;

  const rawTotal = subtotal + nightSurcharge;
  // Round to nearest S/ 0.10 upper / standard Peruvian coinage
  const totalFare = Math.max(1.0, Math.ceil(rawTotal * 10) / 10);
  const studentFare = Math.max(0.5, Math.ceil(totalFare * 0.5 * 10) / 10);

  const estimatedMinutes = Math.max(5, Math.round((distKm / 22) * 60) + 3);
  const suggestedMatches =
    withinCoverage && routes.length > 0
      ? findSuggestedRoutes(originCoords, destinationCoords, routes)
      : [];

  return {
    originName: 'Punto de Origen',
    originCoords,
    destinationName: 'Punto de Destino',
    destinationCoords,
    distanceKm: distKm,
    estimatedMinutes,
    baseFare,
    distanceFare,
    nightSurcharge,
    isNightTime,
    totalFare,
    studentFare,
    isWithinArequipaCoverage: withinCoverage,
    suggestedRoute: suggestedMatches[0]?.route,
    suggestedMatches,
  };
}
