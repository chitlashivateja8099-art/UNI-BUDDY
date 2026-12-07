import { db } from '../db/database.js';

const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getCardinalDirection(lat1, lng1, lat2, lng2) {
  const dy = lat2 - lat1;
  const dx = (lng2 - lng1) * Math.cos((lat1 * Math.PI) / 180);
  const angle = (Math.atan2(dx, dy) * 180) / Math.PI;
  const norm = (angle + 360) % 360;
  const dirs = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
  return dirs[Math.round(norm / 45) % 8];
}

function classifyOsmTags(tags = {}) {
  const name = (tags.name || tags['name:en'] || '').toLowerCase();
  const amenity = (tags.amenity || '').toLowerCase();
  const building = (tags.building || '').toLowerCase();
  const leisure = (tags.leisure || '').toLowerCase();
  const barrier = (tags.barrier || '').toLowerCase();

  if (tags.entrance || barrier === 'gate' || /gate|entrance|exit/.test(name)) {
    return 'Entrance / Exit';
  }
  if (amenity === 'parking' || /parking/.test(name)) {
    return 'Parking';
  }
  if (amenity === 'library' || /library|knowledge centre/.test(name)) {
    return 'Library';
  }
  if (
    amenity === 'cafe' ||
    amenity === 'restaurant' ||
    amenity === 'fast_food' ||
    amenity === 'food_court' ||
    /canteen|cafeteria|mess|food court|dining/.test(name)
  ) {
    return 'Canteen';
  }
  if (
    building === 'dormitory' ||
    amenity === 'dormitory' ||
    /hostel|bhawan|hall of residence|dorm|residence/.test(name)
  ) {
    return 'Hostel';
  }
  if (/auditorium|audi|hall|oat|amphitheatre|convocation/.test(name) || amenity === 'theatre') {
    return 'Auditorium';
  }
  if (/lab|laboratory|workshop|research|centre for|center for|innovation/.test(name)) {
    return 'Laboratory';
  }
  if (
    leisure === 'pitch' ||
    leisure === 'sports_centre' ||
    leisure === 'stadium' ||
    leisure === 'track' ||
    /ground|stadium|sports|gymkhana|court|pool|marena/.test(name)
  ) {
    return 'Sports Ground';
  }
  if (/admin|registrar|dean|principal|chancellor|admission|examination|office/.test(name)) {
    return 'Admin Office';
  }
  if (
    building === 'university' ||
    building === 'college' ||
    building === 'school' ||
    amenity === 'university' ||
    amenity === 'college' ||
    /block|department|academic|lecture|tower|school of/.test(name)
  ) {
    return 'Academic Block';
  }
  return 'Academic Block';
}

function computePolygonCentroid(coords) {
  if (!coords.length) return null;
  let latSum = 0;
  let lngSum = 0;
  for (const [lat, lng] of coords) {
    latSum += lat;
    lngSum += lng;
  }
  return [
    Number((latSum / coords.length).toFixed(6)),
    Number((lngSum / coords.length).toFixed(6)),
  ];
}

function parseOverpassResponse(data) {
  const elements = data?.elements || [];
  const osmPolygons = [];
  const osmBuildings = [];
  const osmRoads = [];

  for (const el of elements) {
    const tags = el.tags || {};

    if (el.type === 'way' && Array.isArray(el.geometry) && el.geometry.length >= 2) {
      const coords = el.geometry.map((pt) => [pt.lat, pt.lon]);

      if (tags.highway) {
        osmRoads.push({
          id: `osm_road_${el.id}`,
          name: tags.name || (tags.highway === 'footway' ? 'Campus Walkway' : 'Campus Road'),
          highway: tags.highway,
          coords,
        });
        continue;
      }

      if (tags.building || tags.leisure || tags.amenity === 'parking' || tags.amenity === 'library') {
        const category = classifyOsmTags(tags);
        const name =
          tags.name ||
          tags['name:en'] ||
          (tags.amenity === 'parking'
            ? 'Campus Parking Area'
            : tags.leisure
            ? `${tags.leisure.replace(/_/g, ' ')}`
            : null);

        osmPolygons.push({
          id: `osm_poly_${el.id}`,
          name: name || 'Campus Structure',
          category,
          coords,
        });

        if (name) {
          const center = computePolygonCentroid(coords);
          if (center) {
            osmBuildings.push({
              id: `osm_${el.id}`,
              name,
              category,
              lat: center[0],
              lng: center[1],
              description: `Mapped from OpenStreetMap (${Object.entries(tags)
                .filter(([k]) => ['building', 'amenity', 'leisure', 'operator'].includes(k))
                .map(([k, v]) => `${k}: ${v}`)
                .join(', ') || 'campus feature'}).`,
              floorInfo: tags['building:levels'] ? `${tags['building:levels']} Levels (OSM)` : '',
              source: 'OpenStreetMap',
            });
          }
        }
      }
    } else if (el.type === 'node' && el.lat && el.lon) {
      const name = tags.name || tags['name:en'] || (tags.barrier === 'gate' ? 'Campus Gate' : '');
      if (name || tags.amenity || tags.entrance || tags.barrier === 'gate') {
        const category = classifyOsmTags(tags);
        osmBuildings.push({
          id: `osm_node_${el.id}`,
          name: name || category,
          category,
          lat: el.lat,
          lng: el.lon,
          description: `OpenStreetMap point of interest (${tags.amenity || tags.barrier || tags.entrance || 'landmark'}).`,
          floorInfo: '',
          source: 'OpenStreetMap',
        });
      }
    }
  }

  return { osmPolygons, osmBuildings, osmRoads };
}

export async function fetchOsmCampusData(universitySlug, bbox) {
  const cached = db
    .prepare('SELECT payload_json, fetched_at FROM osm_cache WHERE university_slug = ?')
    .get(universitySlug);

  if (cached && Date.now() - cached.fetched_at < CACHE_TTL_MS) {
    try {
      return JSON.parse(cached.payload_json);
    } catch {
      // ignore corrupted cache
    }
  }

  const [south, west, north, east] = bbox;
  const bboxStr = `${south},${west},${north},${east}`;
  const query = `[out:json][timeout:6];(way["building"](${bboxStr});way["highway"~"footway|path|service|residential|unclassified|pedestrian|cycleway"](${bboxStr});way["leisure"~"pitch|sports_centre|stadium"](${bboxStr});way["amenity"~"parking|library|cafe|restaurant|food_court"](${bboxStr});node["amenity"~"library|cafe|restaurant|fast_food|parking"](${bboxStr});node["barrier"="gate"](${bboxStr});node["entrance"](${bboxStr}););out geom;`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': 'UniBuddyCampusMap/1.0',
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Overpass HTTP ${res.status}`);
    }

    const json = await res.json();
    const parsed = parseOverpassResponse(json);
    const payload = {
      available: true,
      ...parsed,
      fetchedAt: new Date().toISOString(),
    };

    db.prepare(`
      INSERT INTO osm_cache (university_slug, payload_json, fetched_at)
      VALUES (?, ?, ?)
      ON CONFLICT(university_slug) DO UPDATE SET
        payload_json = excluded.payload_json,
        fetched_at = excluded.fetched_at
    `).run(universitySlug, JSON.stringify(payload), Date.now());

    return payload;
  } catch (err) {
    return {
      available: false,
      osmPolygons: [],
      osmBuildings: [],
      osmRoads: [],
      error: err?.name === 'AbortError' ? 'Overpass timeout' : err?.message || 'OSM unavailable',
    };
  }
}

export async function computeWalkingRoute({ startLat, startLng, endLat, endLng, destinationName = 'Destination', roads = [] }) {
  const directMeters = Math.round(haversineMeters(startLat, startLng, endLat, endLng));

  // Try OSRM foot routing first when coordinates are reasonably close (< 25 km)
  if (directMeters < 25000) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const url = `https://router.project-osrm.org/route/v1/foot/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&steps=true`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'UniBuddyCampusMap/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.ok) {
        const data = await res.json();
        const route = data?.routes?.[0];
        if (route?.geometry?.coordinates?.length >= 2 && route.distance <= Math.max(directMeters * 3.5, 400)) {
          const path = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
          const steps = (route.legs?.[0]?.steps || [])
            .map((s) => {
              const dist = Math.round(s.distance || 0);
              const instr = s.maneuver?.type
                ? `${s.maneuver.type.replace(/_/g, ' ')}${s.maneuver.modifier ? ' ' + s.maneuver.modifier : ''}${s.name ? ' onto ' + s.name : ''}`
                : 'Continue';
              return `${instr.charAt(0).toUpperCase() + instr.slice(1)} (${dist} m)`;
            })
            .filter(Boolean);

          return {
            path,
            distanceMeters: Math.round(route.distance),
            durationMinutes: Math.max(1, Math.round(route.duration / 60)),
            steps: steps.length ? steps : [`Walk along campus path to ${destinationName}`],
            routeSource: 'OpenStreetMap Foot Routing (OSRM)',
          };
        }
      }
    } catch {
      // fall through to campus road graph / direct pedestrian guidance
    }
  }

  // Fallback: Campus pedestrian road-snapping or clear campus walkway guide
  if (roads.length > 0 && directMeters < 5000) {
    const startRoadPt = findNearestRoadPoint(startLat, startLng, roads);
    const endRoadPt = findNearestRoadPoint(endLat, endLng, roads);
    if (startRoadPt && endRoadPt) {
      const path = [
        [startLat, startLng],
        startRoadPt,
        endRoadPt,
        [endLat, endLng],
      ];
      let total = 0;
      for (let i = 0; i < path.length - 1; i++) {
        total += haversineMeters(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]);
      }
      const dist = Math.round(total);
      const mins = Math.max(1, Math.round(dist / 78));
      const dir = getCardinalDirection(startLat, startLng, endLat, endLng);
      return {
        path,
        distanceMeters: dist,
        durationMinutes: mins,
        steps: [
          `Step onto nearest campus walkway (${Math.round(haversineMeters(startLat, startLng, startRoadPt[0], startRoadPt[1]))} m).`,
          `Follow internal campus path heading ${dir} toward ${destinationName}.`,
          `Arrive at ${destinationName} (total ~${dist} m, approx. ${mins} min walk).`,
        ],
        routeSource: 'Campus Walkway Estimate (OSM Roads)',
      };
    }
  }

  const mins = Math.max(1, Math.round(directMeters / 78));
  const dir = getCardinalDirection(startLat, startLng, endLat, endLng);
  return {
    path: [
      [startLat, startLng],
      [endLat, endLng],
    ],
    distanceMeters: directMeters,
    durationMinutes: mins,
    steps: [
      `Head ${dir} across campus toward ${destinationName} (~${directMeters} m).`,
      `Estimated walking time: ~${mins} min (campus pedestrian estimate).`,
    ],
    routeSource: 'Direct Campus Pedestrian Guide',
  };
}

function findNearestRoadPoint(lat, lng, roads) {
  let best = null;
  let bestDist = Infinity;
  for (const r of roads) {
    for (const pt of r.coords) {
      const d = haversineMeters(lat, lng, pt[0], pt[1]);
      if (d < bestDist) {
        bestDist = d;
        best = pt;
      }
    }
  }
  return bestDist < 600 ? best : null;
}

export async function searchOsmNominatim(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=6&q=${encodeURIComponent(query)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'UniBuddyCampusExplorer/1.0' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    return (data || []).map((item) => ({
      placeId: String(item.place_id),
      displayName: item.display_name,
      name: item.name || item.display_name.split(',')[0].trim(),
      lat: Number(item.lat),
      lng: Number(item.lon),
      city:
        item.address?.city ||
        item.address?.town ||
        item.address?.village ||
        item.address?.county ||
        '',
      state: item.address?.state || '',
      bbox: item.boundingbox
        ? [
            Number(item.boundingbox[0]),
            Number(item.boundingbox[2]),
            Number(item.boundingbox[1]),
            Number(item.boundingbox[3]),
          ]
        : null,
    }));
  } catch {
    clearTimeout(timer);
    return [];
  }
}
