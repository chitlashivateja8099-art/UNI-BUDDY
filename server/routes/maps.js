import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { BUILDING_CATEGORIES } from '../data/campusMapsSeed.js';
import { requireAuth } from '../middleware/auth.js';
import {
  computeWalkingRoute,
  fetchOsmCampusData,
  haversineMeters,
  searchOsmNominatim,
} from '../services/osmMapService.js';

const router = express.Router();

router.get('/search/nominatim', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.json({ results: [] });
  }
  const results = await searchOsmNominatim(q);
  res.json({ results });
});

router.get('/:slug', async (req, res) => {
  const { slug } = req.params;
  const uni = db.prepare('SELECT slug, name, short_name, location, city, state, website FROM universities WHERE slug = ?').get(slug);
  if (!uni) {
    return res.status(404).json({ error: 'University not found.' });
  }

  const mapRow = db.prepare('SELECT * FROM campus_maps WHERE university_slug = ?').get(slug);
  if (!mapRow) {
    return res.status(404).json({ error: 'Campus map configuration not found for this university.' });
  }

  const bbox = JSON.parse(mapRow.bbox_json);
  const outlinePolygon = JSON.parse(mapRow.outline_polygon_json);

  const curatedBuildings = db
    .prepare('SELECT id, university_slug as universitySlug, name, category, lat, lng, description, floor_info as floorInfo, source FROM campus_buildings WHERE university_slug = ? ORDER BY name ASC')
    .all(slug);

  const osmData = await fetchOsmCampusData(slug, bbox);

  // Merge OSM buildings with curated reference pins without duplicating obvious identical names within 60m
  const mergedBuildings = [...curatedBuildings];
  for (const osmB of osmData.osmBuildings || []) {
    const duplicate = curatedBuildings.some(
      (cb) =>
        cb.name.toLowerCase() === osmB.name.toLowerCase() ||
        (cb.category === osmB.category &&
          haversineMeters(cb.lat, cb.lng, osmB.lat, osmB.lng) < 55)
    );
    if (!duplicate) {
      mergedBuildings.push({
        ...osmB,
        universitySlug: slug,
      });
    }
  }

  res.json({
    university: {
      slug: uni.slug,
      name: uni.name,
      shortName: uni.short_name,
      location: uni.location,
      city: uni.city,
      state: uni.state,
      website: uni.website,
    },
    mapMeta: {
      centerLat: mapRow.center_lat,
      centerLng: mapRow.center_lng,
      zoom: mapRow.zoom,
      bbox,
      outlinePolygon,
      campusAreaLabel: mapRow.campus_area_label,
      dataTransparencyNote: mapRow.data_transparency_note,
    },
    buildings: mergedBuildings,
    osmPolygons: osmData.osmPolygons || [],
    osmRoads: osmData.osmRoads || [],
    osmStatus: {
      available: Boolean(osmData.available),
      osmBuildingsCount: (osmData.osmBuildings || []).length,
      osmPolygonsCount: (osmData.osmPolygons || []).length,
      osmRoadsCount: (osmData.osmRoads || []).length,
      note: osmData.available
        ? (osmData.osmPolygons || []).length > 0
          ? 'Live/Cached OpenStreetMap campus roads and building footprints loaded.'
          : 'OpenStreetMap reachable, but detailed building footprints are sparse here — showing verified campus outline & known landmarks.'
        : 'OpenStreetMap Overpass data unavailable right now — showing verified campus outline & reference landmarks.',
    },
    categories: BUILDING_CATEGORIES,
  });
});

router.post('/:slug/buildings', requireAuth, (req, res) => {
  const { slug } = req.params;
  const uni = db.prepare('SELECT slug FROM universities WHERE slug = ?').get(slug);
  if (!uni) {
    return res.status(404).json({ error: 'University not found.' });
  }

  const { name, category = 'Academic Block', lat, lng, description = '', floorInfo = '' } = req.body || {};
  if (!name || !name.trim() || typeof lat !== 'number' || typeof lng !== 'number') {
    return res.status(400).json({ error: 'Building name and valid lat/lng coordinates are required.' });
  }

  const safeCategory = BUILDING_CATEGORIES.includes(category) ? category : 'Academic Block';
  const id = `usr_bldg_${crypto.randomUUID()}`;

  db.prepare(`
    INSERT INTO campus_buildings (id, university_slug, name, category, lat, lng, description, floor_info, source, created_by_user_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Community Contributed', ?)
  `).run(
    id,
    slug,
    name.trim(),
    safeCategory,
    lat,
    lng,
    description.trim() || `${safeCategory} added by ${req.user.name}.`,
    floorInfo.trim(),
    req.user.id
  );

  const created = db
    .prepare('SELECT id, university_slug as universitySlug, name, category, lat, lng, description, floor_info as floorInfo, source FROM campus_buildings WHERE id = ?')
    .get(id);

  res.status(201).json({ building: created });
});

router.post('/:slug/route', async (req, res) => {
  const { slug } = req.params;
  const { startLat, startLng, endLat, endLng, destinationName = 'Destination' } = req.body || {};

  if (
    typeof startLat !== 'number' ||
    typeof startLng !== 'number' ||
    typeof endLat !== 'number' ||
    typeof endLng !== 'number'
  ) {
    return res.status(400).json({ error: 'Valid numeric start and end coordinates are required.' });
  }

  const mapRow = db.prepare('SELECT bbox_json FROM campus_maps WHERE university_slug = ?').get(slug);
  if (!mapRow) {
    return res.status(404).json({ error: 'Campus map not found.' });
  }

  const osmData = await fetchOsmCampusData(slug, JSON.parse(mapRow.bbox_json));
  const route = await computeWalkingRoute({
    startLat,
    startLng,
    endLat,
    endLng,
    destinationName,
    roads: osmData.osmRoads || [],
  });

  res.json({ route });
});

export default router;
