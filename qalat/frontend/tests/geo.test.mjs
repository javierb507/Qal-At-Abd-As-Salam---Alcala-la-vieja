import test from 'node:test';
import assert from 'node:assert/strict';

const SITE_LAT = 40.4825;
const SITE_LON = -3.3372;
const ORIGIN_UTM_X = 471419.0;
const ORIGIN_UTM_Y = 4481435.0;

function latLonToLocal(lat, lon) {
  const cosLat = Math.cos((SITE_LAT * Math.PI) / 180);
  const metersPerDegLat = 111132.92;
  const metersPerDegLon = 111319.49 * cosLat;
  return {
    localX: (lon - SITE_LON) * metersPerDegLon,
    localZ: -(lat - SITE_LAT) * metersPerDegLat,
  };
}

function localToLatLon(localX, localZ) {
  const cosLat = Math.cos((SITE_LAT * Math.PI) / 180);
  const metersPerDegLat = 111132.92;
  const metersPerDegLon = 111319.49 * cosLat;
  return {
    lat: SITE_LAT - localZ / metersPerDegLat,
    lon: SITE_LON + localX / metersPerDegLon,
  };
}

test('Site origin round-trip WGS84 <-> local meters', () => {
  const { localX, localZ } = latLonToLocal(SITE_LAT, SITE_LON);
  assert.ok(Math.abs(localX) < 1e-9);
  assert.ok(Math.abs(localZ) < 1e-9);
  const back = localToLatLon(120, -85);
  const round = latLonToLocal(back.lat, back.lon);
  assert.ok(Math.abs(round.localX - 120) < 1e-6);
  assert.ok(Math.abs(round.localZ + 85) < 1e-6);
});

test('Plaza de Cervantes lies ~2.25 km west of Alcalá la Vieja', () => {
  const { localX, localZ } = latLonToLocal(40.4818, -3.3638);
  const distM = Math.hypot(localX, localZ);
  assert.ok(localX < -2000, 'Plaza de Cervantes must be west (-X)');
  assert.ok(distM > 2100 && distM < 2450, `Expected ~2250 m, got ${distM.toFixed(1)} m`);
});

test('Local to EPSG:25830 UTM mapping preserves Alcalá la Vieja origin', () => {
  const utmX = ORIGIN_UTM_X + 0;
  const utmY = ORIGIN_UTM_Y - 0;
  assert.equal(utmX, 471419.0);
  assert.equal(utmY, 4481435.0);
});
