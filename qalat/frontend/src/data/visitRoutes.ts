import { latLonToLocal } from '../utils/geo';

export interface RouteWaypoint {
  label: string;
  lat: number;
  lon: number;
  localX: number;
  localZ: number;
}

export interface VisitRoute {
  id: string;
  name: string;
  originName: string;
  badge: string;
  color: string;
  distanceKm: number;
  durationMin: number;
  elevationGainM: number;
  difficulty: 'Fácil–Media' | 'Media';
  summary: string;
  waypoints: RouteWaypoint[];
  overviewCam: [number, number, number];
  overviewTarget: [number, number, number];
  googleMapsUrl: string;
}

function wp(label: string, lat: number, lon: number): RouteWaypoint {
  const { localX, localZ } = latLonToLocal(lat, lon);
  return { label, lat, lon, localX, localZ };
}

const DEST_LAT = 40.4820;
const DEST_LON = -3.3376;

function buildGoogleMapsWalkUrl(originLat: number, originLon: number): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLon}&destination=${DEST_LAT},${DEST_LON}&travelmode=walking`;
}

export const VISIT_ROUTES: VisitRoute[] = [
  {
    id: 'ruta-zulema-parking',
    name: 'Desde Parking Los Cerros (Puente del Zulema)',
    originName: 'Parking Parque Natural de Los Cerros',
    badge: 'Más recomendada',
    color: '#22c55e',
    distanceKm: 1.8,
    durationMin: 28,
    elevationGainM: 60,
    difficulty: 'Fácil–Media',
    summary:
      'Acceso clásico y más cómodo en coche o autobús urbano. Parte del aparcamiento oficial de Los Cerros junto al Puente del Zulema y sube por la pista forestal hasta el collado sur y la Puerta Suroeste.',
    waypoints: [
      wp('Parking Los Cerros (M-300)', 40.4783, -3.3536),
      wp('Aula de Naturaleza', 40.4789, -3.3492),
      wp('Senda de la Puerta Verde', 40.4798, -3.3442),
      wp('Subida por el Collado Sur', 40.4809, -3.3402),
      wp('Puerta Suroeste · Alcalá la Vieja', DEST_LAT, DEST_LON),
    ],
    overviewCam: [-450, 320, 720],
    overviewTarget: [-620, -25, 220],
    googleMapsUrl: buildGoogleMapsWalkUrl(40.4783, -3.3536),
  },
  {
    id: 'ruta-plaza-cervantes',
    name: 'Desde Plaza de Cervantes (Casco Histórico)',
    originName: 'Plaza de Cervantes · Universidad de Alcalá',
    badge: 'Ruta histórica',
    color: '#38bdf8',
    distanceKm: 3.4,
    durationMin: 50,
    elevationGainM: 62,
    difficulty: 'Media',
    summary:
      'Recorrido peatonal completo que une el corazón universitario de Alcalá de Henares con la antigua fortaleza andalusí, cruzando el río Henares por el Puente del Zulema.',
    waypoints: [
      wp('Plaza de Cervantes', 40.4818, -3.3638),
      wp('Ronda de la Pescadería', 40.4796, -3.3608),
      wp('Puente del Zulema (Río Henares)', 40.4775, -3.3560),
      wp('Parking Parque Natural de Los Cerros', 40.4783, -3.3536),
      wp('Senda de Los Cerros', 40.4798, -3.3442),
      wp('Puerta Suroeste · Alcalá la Vieja', DEST_LAT, DEST_LON),
    ],
    overviewCam: [-820, 480, 1080],
    overviewTarget: [-1100, -35, 180],
    googleMapsUrl: buildGoogleMapsWalkUrl(40.4818, -3.3638),
  },
  {
    id: 'ruta-catedral-magistral',
    name: 'Desde Catedral Magistral (Ruta del Traslado 1118)',
    originName: 'Plaza de los Santos Niños · Catedral Magistral',
    badge: 'Patrimonial',
    color: '#f59e0b',
    distanceKm: 3.9,
    durationMin: 55,
    elevationGainM: 64,
    difficulty: 'Media',
    summary:
      'Sigue en sentido inverso el traslado histórico de la población tras la conquista de 1118: desde el sepulcro de los Santos Niños hasta la fortaleza medieval sobre el Henares.',
    waypoints: [
      wp('Catedral Magistral (Santos Niños)', 40.4806, -3.3688),
      wp('Paseo de los Curas / Parque Juventud', 40.4790, -3.3618),
      wp('Puente del Zulema (M-300)', 40.4775, -3.3560),
      wp('Entrada Parque de Los Cerros', 40.4785, -3.3515),
      wp('Collado Sur · Foso defensivo', 40.4810, -3.3396),
      wp('Puerta Suroeste · Alcalá la Vieja', DEST_LAT, DEST_LON),
    ],
    overviewCam: [-1020, 540, 1220],
    overviewTarget: [-1250, -35, 190],
    googleMapsUrl: buildGoogleMapsWalkUrl(40.4806, -3.3688),
  },
  {
    id: 'ruta-barrio-val',
    name: 'Desde Barrio del Val (Ribera Norte del Henares)',
    originName: 'Ciudad Deportiva / Barrio del Val',
    badge: 'Por la ribera',
    color: '#c084fc',
    distanceKm: 2.1,
    durationMin: 32,
    elevationGainM: 60,
    difficulty: 'Media',
    summary:
      'Acceso directo desde la zona este de la ciudad bordeando el bosque de ribera del río Henares y ascendiendo junto al barranco y el Arrabal Occidental.',
    waypoints: [
      wp('Barrio del Val (Ciudad Deportiva)', 40.4875, -3.3485),
      wp('Senda de la Ribera del Henares', 40.4852, -3.3452),
      wp('Cruce peatonal del Henares', 40.4836, -3.3422),
      wp('Ladera del Arrabal Occidental', 40.4822, -3.3394),
      wp('Puerta Suroeste · Alcalá la Vieja', DEST_LAT, DEST_LON),
    ],
    overviewCam: [-520, 340, 480],
    overviewTarget: [-440, -20, -180],
    googleMapsUrl: buildGoogleMapsWalkUrl(40.4875, -3.3485),
  },
];
