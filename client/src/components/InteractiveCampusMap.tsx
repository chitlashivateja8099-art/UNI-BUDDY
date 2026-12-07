import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type {
  CampusBuilding,
  CampusMapMeta,
  OsmPolygon,
  OsmRoad,
  WalkingRoute,
} from '../types';

const CATEGORY_COLORS: Record<string, { bg: string; border: string; short: string }> = {
  'Academic Block': { bg: '#4A2E1B', border: '#E6C78B', short: 'AC' },
  Library: { bg: '#8C5B32', border: '#F6E6C9', short: 'LB' },
  Laboratory: { bg: '#6B4423', border: '#D8C7B0', short: 'LAB' },
  Hostel: { bg: '#5C3A21', border: '#E6C78B', short: 'HS' },
  Canteen: { bg: '#9A7430', border: '#FFFDF9', short: 'CN' },
  Auditorium: { bg: '#7A3E26', border: '#F6E6C9', short: 'AU' },
  'Sports Ground': { bg: '#3E5C3A', border: '#D8E8D0', short: 'SP' },
  'Admin Office': { bg: '#2C1B10', border: '#C69F59', short: 'AD' },
  'Entrance / Exit': { bg: '#B68D40', border: '#2C1B10', short: 'GT' },
  Parking: { bg: '#5D534A', border: '#FAF6F0', short: 'PK' },
};

function getCategoryStyle(category: string) {
  return CATEGORY_COLORS[category] || { bg: '#4A2E1B', border: '#E6C78B', short: 'BL' };
}

interface InteractiveCampusMapProps {
  universitySlug: string;
  mapMeta: CampusMapMeta;
  buildings: CampusBuilding[];
  osmPolygons: OsmPolygon[];
  osmRoads: OsmRoad[];
  showRoads: boolean;
  selectedBuilding: CampusBuilding | null;
  startPoint: { lat: number; lng: number; label: string } | null;
  userLocation: { lat: number; lng: number } | null;
  walkingRoute: WalkingRoute | null;
  addPinMode: boolean;
  onSelectBuilding: (building: CampusBuilding) => void;
  onMapClickForNewPin?: (lat: number, lng: number) => void;
  resetSignal?: number;
}

export function InteractiveCampusMap({
  universitySlug,
  mapMeta,
  buildings,
  osmPolygons,
  osmRoads,
  showRoads,
  selectedBuilding,
  startPoint,
  userLocation,
  walkingRoute,
  addPinMode,
  onSelectBuilding,
  onMapClickForNewPin,
  resetSignal = 0,
}: InteractiveCampusMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markerLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const routeLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const lastCenteredSlugRef = useRef<string>('');

  // Initialize Leaflet map instance once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [mapMeta.centerLat, mapMeta.centerLng],
      zoom: mapMeta.zoom || 16,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    baseLayerGroupRef.current = L.layerGroup().addTo(map);
    markerLayerGroupRef.current = L.layerGroup().addTo(map);
    routeLayerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Handle add-pin click listener
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      if (addPinMode && onMapClickForNewPin) {
        onMapClickForNewPin(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6))
        );
      }
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [addPinMode, onMapClickForNewPin]);

  // Re-center map when switching university or pressing Reset View
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (lastCenteredSlugRef.current !== universitySlug || resetSignal > 0) {
      map.setView([mapMeta.centerLat, mapMeta.centerLng], mapMeta.zoom || 16, {
        animate: true,
      });
      lastCenteredSlugRef.current = universitySlug;
    }
  }, [universitySlug, mapMeta.centerLat, mapMeta.centerLng, mapMeta.zoom, resetSignal]);

  // Render campus outline polygon, OSM building polygons, and OSM campus roads
  useEffect(() => {
    const group = baseLayerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (mapMeta.outlinePolygon?.length >= 3) {
      L.polygon(mapMeta.outlinePolygon, {
        color: '#9A7430',
        weight: 2,
        dashArray: '6, 6',
        fillColor: '#E6C78B',
        fillOpacity: 0.09,
      })
        .bindTooltip(mapMeta.campusAreaLabel || 'Campus Boundary Reference', {
          sticky: true,
        })
        .addTo(group);
    }

    if (showRoads) {
      for (const road of osmRoads) {
        L.polyline(road.coords, {
          color: road.highway === 'footway' || road.highway === 'path' ? '#8C5B32' : '#6E5846',
          weight: road.highway === 'footway' || road.highway === 'path' ? 2 : 3,
          opacity: 0.55,
          dashArray: road.highway === 'footway' || road.highway === 'path' ? '4, 4' : undefined,
        })
          .bindTooltip(road.name)
          .addTo(group);
      }
    }

    for (const poly of osmPolygons) {
      L.polygon(poly.coords, {
        color: '#4A2E1B',
        weight: 1.2,
        fillColor: '#B68D40',
        fillOpacity: 0.28,
      })
        .bindTooltip(`${poly.name} (${poly.category})`)
        .addTo(group);
    }
  }, [mapMeta, osmPolygons, osmRoads, showRoads]);

  // Render building markers and start/user markers
  useEffect(() => {
    const map = mapRef.current;
    const group = markerLayerGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();

    for (const b of buildings) {
      const isSelected = selectedBuilding?.id === b.id;
      const st = getCategoryStyle(b.category);

      const iconHtml = `
        <div style="
          display:flex;
          align-items:center;
          gap:5px;
          transform: translate(-50%, -50%);
          transition: transform 0.15s ease;
        ">
          <div style="
            min-width:${isSelected ? '32px' : '26px'};
            height:${isSelected ? '32px' : '26px'};
            padding:0 5px;
            border-radius:9999px;
            background:${st.bg};
            color:${st.border};
            border:${isSelected ? '3px solid #FFFDF9' : '2px solid ' + st.border};
            box-shadow:${isSelected ? '0 0 0 4px rgba(154,116,48,0.45), 0 6px 14px rgba(44,27,16,0.35)' : '0 3px 8px rgba(44,27,16,0.28)'};
            font-size:10px;
            font-weight:700;
            display:flex;
            align-items:center;
            justify-content:center;
            white-space:nowrap;
          ">${st.short}</div>
          ${
            isSelected
              ? `<span style="
                  background:#2C1B10;
                  color:#FFFDF9;
                  padding:3px 8px;
                  border-radius:8px;
                  font-size:11px;
                  font-weight:700;
                  white-space:nowrap;
                  box-shadow:0 4px 10px rgba(44,27,16,0.25);
                ">${b.name.replace(/</g, '&lt;')}</span>`
              : ''
          }
        </div>
      `;

      const icon = L.divIcon({
        className: 'unibuddy-custom-marker',
        html: iconHtml,
        iconSize: [0, 0],
      });

      const marker = L.marker([b.lat, b.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : 100,
      });

      marker.bindTooltip(`<strong>${b.name}</strong><br/><span style="font-size:11px">${b.category} • ${b.source}</span>`, {
        direction: 'top',
        offset: [0, -12],
      });

      marker.on('click', () => {
        onSelectBuilding(b);
      });

      marker.addTo(group);
    }

    if (startPoint) {
      L.circleMarker([startPoint.lat, startPoint.lng], {
        radius: 8,
        color: '#FFFDF9',
        weight: 2.5,
        fillColor: '#2F6F4E',
        fillOpacity: 1,
      })
        .bindTooltip(`Start: ${startPoint.label}`)
        .addTo(group);
    }

    if (userLocation) {
      L.circleMarker([userLocation.lat, userLocation.lng], {
        radius: 9,
        color: '#FFFDF9',
        weight: 3,
        fillColor: '#1D6FA5',
        fillOpacity: 0.95,
      })
        .bindTooltip('Your Current GPS Location')
        .addTo(group);
    }

    if (selectedBuilding && !walkingRoute) {
      map.panTo([selectedBuilding.lat, selectedBuilding.lng], { animate: true });
    }
  }, [buildings, selectedBuilding, startPoint, userLocation, walkingRoute, onSelectBuilding]);

  // Render walking route polyline
  useEffect(() => {
    const map = mapRef.current;
    const group = routeLayerGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();

    if (walkingRoute?.path && walkingRoute.path.length >= 2) {
      const outline = L.polyline(walkingRoute.path, {
        color: '#FFFDF9',
        weight: 7,
        opacity: 0.9,
      }).addTo(group);

      const line = L.polyline(walkingRoute.path, {
        color: '#4A2E1B',
        weight: 4,
        dashArray: '8, 6',
        opacity: 0.95,
      }).addTo(group);

      void outline;
      map.fitBounds(line.getBounds().pad(0.28), { animate: true });
    }
  }, [walkingRoute]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full min-h-[430px] ${addPinMode ? 'cursor-crosshair' : ''}`}
    />
  );
}
