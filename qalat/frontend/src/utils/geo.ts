import { SITE_LAT, SITE_LON } from './mapTiles';

export interface GeoLocationState {
  lat: number;
  lon: number;
  accuracyM: number;
  distanceKm: number;
  bearingDeg: number;
  bearingLabel: string;
  localX: number;
  localZ: number;
  inMapBounds: boolean;
  isSimulated?: boolean;
}

export interface CityLandmark {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  elevationM: number;
  localX: number;
  localZ: number;
  type: 'city' | 'roman' | 'river' | 'hill';
}

const EARTH_RADIUS_M = 6371000;

/**
 * Convert WGS84 (lat, lon) to local scene meters (+X East, +Z South)
 * centered on Alcalá la Vieja (40.4825° N, -3.3372° W).
 */
export function latLonToLocal(lat: number, lon: number): { localX: number; localZ: number } {
  const cosLat = Math.cos((SITE_LAT * Math.PI) / 180);
  const metersPerDegLat = 111132.92;
  const metersPerDegLon = 111319.49 * cosLat;

  const localX = (lon - SITE_LON) * metersPerDegLon;
  const localZ = -(lat - SITE_LAT) * metersPerDegLat;
  return { localX, localZ };
}

/**
 * Convert local scene meters (+X East, +Z South) back to WGS84 (lat, lon).
 */
export function localToLatLon(localX: number, localZ: number): { lat: number; lon: number } {
  const cosLat = Math.cos((SITE_LAT * Math.PI) / 180);
  const metersPerDegLat = 111132.92;
  const metersPerDegLon = 111319.49 * cosLat;
  return {
    lat: SITE_LAT - localZ / metersPerDegLat,
    lon: SITE_LON + localX / metersPerDegLon,
  };
}

/**
 * Haversine geodesic distance (km) and initial bearing (deg) from point A to Alcalá la Vieja.
 */
export function computeDistanceAndBearingToSite(lat: number, lon: number) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(SITE_LAT - lat);
  const dLon = toRad(SITE_LON - lon);
  const lat1 = toRad(lat);
  const lat2 = toRad(SITE_LAT);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = (EARTH_RADIUS_M * c) / 1000;

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const bearingDeg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;

  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const bearingLabel = dirs[Math.round(bearingDeg / 45) % 8];

  return { distanceKm, bearingDeg, bearingLabel };
}

/**
 * Real georeferenced landmarks of modern Alcalá de Henares around Alcalá la Vieja
 */
const RAW_CITY_LANDMARKS: Omit<CityLandmark, 'localX' | 'localZ'>[] = [
  {
    id: 'CITY-VAL',
    name: 'Barrio del Val (Alcalá actual)',
    subtitle: 'Orilla norte del Henares · 1,1 km NO',
    lat: 40.4875,
    lon: -3.3485,
    elevationM: 588,
    type: 'city',
  },
  {
    id: 'CITY-CERVANTES',
    name: 'Plaza de Cervantes · Universidad de Alcalá',
    subtitle: 'Centro histórico actual · 2,25 km O',
    lat: 40.4818,
    lon: -3.3638,
    elevationM: 588,
    type: 'city',
  },
  {
    id: 'CITY-CATEDRAL',
    name: 'Catedral Magistral (Santos Niños)',
    subtitle: 'Núcleo urbano tras 1118 · 2,68 km O',
    lat: 40.4806,
    lon: -3.3688,
    elevationM: 587,
    type: 'city',
  },
  {
    id: 'CITY-PALACIO',
    name: 'Palacio Arzobispal de Alcalá',
    subtitle: 'Sede del Arzobispado de Toledo · 2,72 km O',
    lat: 40.4824,
    lon: -3.3693,
    elevationM: 587,
    type: 'city',
  },
  {
    id: 'CITY-ZULEMA',
    name: 'Puente del Zulema (Río Henares · M-300)',
    subtitle: 'Acceso actual a Los Cerros · 1,68 km OSO',
    lat: 40.4775,
    lon: -3.3560,
    elevationM: 584,
    type: 'river',
  },
  {
    id: 'CITY-COMPLUTUM',
    name: 'Complutum Romana (Ciudad romana)',
    subtitle: 'Origen de sillares reutilizados · 4,1 km OSO',
    lat: 40.4735,
    lon: -3.3845,
    elevationM: 585,
    type: 'roman',
  },
  {
    id: 'CITY-NUEVA-ALCALA',
    name: 'Nueva Alcalá / Parque de la Juventud',
    subtitle: 'Ensanche moderno junto al río · 1,55 km O',
    lat: 40.4795,
    lon: -3.3555,
    elevationM: 586,
    type: 'city',
  },
];

export const MODERN_CITY_LANDMARKS: CityLandmark[] = RAW_CITY_LANDMARKS.map((lm) => {
  const { localX, localZ } = latLonToLocal(lm.lat, lm.lon);
  return { ...lm, localX, localZ };
});
