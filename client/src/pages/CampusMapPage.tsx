import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Bot,
  Compass,
  Crosshair,
  ExternalLink,
  Footprints,
  Info,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAssistant } from '../context/AssistantContext';
import { InteractiveCampusMap } from '../components/InteractiveCampusMap';
import { AddCollegeModal } from '../components/AddCollegeModal';
import type {
  CampusBuilding,
  CampusMapResponse,
  University,
  WalkingRoute,
} from '../types';

export function CampusMapPage() {
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const {
    universities,
    refreshUniversities,
    selectedUniversitySlug,
    setSelectedUniversitySlug,
    openAssistantWithQuery,
    latestMapAction,
    clearMapAction,
  } = useAssistant();

  const activeSlug = routeSlug || selectedUniversitySlug || 'reva-university';

  const [mapData, setMapData] = useState<CampusMapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showRoads, setShowRoads] = useState(true);

  // Selection & Routing
  const [selectedBuilding, setSelectedBuilding] = useState<CampusBuilding | null>(null);
  const [startPointId, setStartPointId] = useState<string>('auto-gate');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locateNotice, setLocateNotice] = useState('');
  const [walkingRoute, setWalkingRoute] = useState<WalkingRoute | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);

  // UI Helpers
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [addCollegeOpen, setAddCollegeOpen] = useState(false);

  // Add Building Pin Mode
  const [addPinMode, setAddPinMode] = useState(false);
  const [draftPinCoords, setDraftPinCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [draftPinName, setDraftPinName] = useState('');
  const [draftPinCat, setDraftPinCat] = useState('Academic Block');
  const [draftPinDesc, setDraftPinDesc] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const mapWrapperRef = useRef<HTMLDivElement>(null);

  // Sync URL slug -> AssistantContext so Chatbot & Map always match
  useEffect(() => {
    if (routeSlug && routeSlug !== selectedUniversitySlug) {
      setSelectedUniversitySlug(routeSlug);
    }
  }, [routeSlug, selectedUniversitySlug, setSelectedUniversitySlug]);

  // Fetch Campus Map data when activeSlug changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setSelectedBuilding(null);
    setWalkingRoute(null);
    setStartPointId('auto-gate');
    setSearchQuery('');
    setSelectedCategory('All');

    apiRequest<CampusMapResponse>(`/api/maps/${activeSlug}`)
      .then((res) => {
        if (cancelled) return;
        setMapData(res);
        if (res.buildings.length > 0) {
          const preferred =
            res.buildings.find((b) => b.category === 'Academic Block') || res.buildings[0];
          setSelectedBuilding(preferred);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load campus map.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeSlug]);

  // Compute start coordinates from startPointId
  const resolvedStartPoint = useMemo(() => {
    if (!mapData) return null;
    if (startPointId === 'gps' && userLocation) {
      return { lat: userLocation.lat, lng: userLocation.lng, label: 'My Current Location' };
    }
    if (startPointId === 'auto-gate') {
      const gate =
        mapData.buildings.find((b) => b.category === 'Entrance / Exit') || mapData.buildings[0];
      return gate
        ? { lat: gate.lat, lng: gate.lng, label: gate.name }
        : { lat: mapData.mapMeta.centerLat, lng: mapData.mapMeta.centerLng, label: 'Campus Center' };
    }
    const chosen = mapData.buildings.find((b) => b.id === startPointId);
    return chosen ? { lat: chosen.lat, lng: chosen.lng, label: chosen.name } : null;
  }, [mapData, startPointId, userLocation]);

  const handleComputeDirections = useCallback(
    async (target: CampusBuilding) => {
      if (!mapData) return;
      const origin = resolvedStartPoint || {
        lat: mapData.mapMeta.centerLat,
        lng: mapData.mapMeta.centerLng,
        label: 'Campus Center',
      };
      setRouteLoading(true);
      try {
        const res = await apiRequest<{ route: WalkingRoute }>(`/api/maps/${activeSlug}/route`, {
          method: 'POST',
          body: JSON.stringify({
            startLat: origin.lat,
            startLng: origin.lng,
            endLat: target.lat,
            endLng: target.lng,
            destinationName: target.name,
          }),
        });
        setWalkingRoute(res.route);
      } catch {
        setLocateNotice('Unable to calculate walking route right now.');
      } finally {
        setRouteLoading(false);
      }
    },
    [activeSlug, mapData, resolvedStartPoint]
  );

  // React to AI Chatbot / Voice Assistant Map Actions!
  useEffect(() => {
    if (!latestMapAction || !mapData) return;
    if (latestMapAction.universitySlug !== activeSlug) {
      navigate(`/maps/${latestMapAction.universitySlug}`);
      return;
    }

    const target =
      mapData.buildings.find((b) => b.id === latestMapAction.buildingId) ||
      mapData.buildings.find(
        (b) => b.name.toLowerCase() === latestMapAction.buildingName.toLowerCase()
      );

    if (target) {
      setSelectedCategory('All');
      setSelectedBuilding(target);
      if (latestMapAction.type === 'route') {
        handleComputeDirections(target);
      } else {
        setWalkingRoute(null);
      }
    }
    clearMapAction();
  }, [latestMapAction, mapData, activeSlug, navigate, handleComputeDirections, clearMapAction]);

  const handleUniversitySwitch = (newSlug: string) => {
    setSelectedUniversitySlug(newSlug);
    navigate(`/maps/${newSlug}`);
  };

  const handleLocateMe = () => {
    setLocateNotice('');
    if (!navigator.geolocation) {
      setLocateNotice('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setUserLocation(coords);
        setStartPointId('gps');
        setLocateNotice('GPS location detected & set as your walking start point.');
      },
      () => {
        setLocateNotice(
          'Location permission denied or unavailable. Using Campus Main Gate as start point.'
        );
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleToggleFullscreen = () => {
    const el = mapWrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    } else if (el.requestFullscreen) {
      el.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => setIsFullscreen((v) => !v));
    } else {
      setIsFullscreen((v) => !v);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const filteredBuildings = useMemo(() => {
    if (!mapData) return [];
    const q = searchQuery.trim().toLowerCase();
    return mapData.buildings.filter((b) => {
      if (selectedCategory !== 'All' && b.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
      );
    });
  }, [mapData, selectedCategory, searchQuery]);

  const searchSuggestions = useMemo(() => {
    if (!mapData || !searchQuery.trim()) return [];
    const q = searchQuery.trim().toLowerCase();
    return mapData.buildings
      .filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [mapData, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of mapData?.buildings || []) {
      counts[b.category] = (counts[b.category] || 0) + 1;
    }
    return counts;
  }, [mapData]);

  const handleSearchSelect = (b: CampusBuilding) => {
    setSelectedCategory('All');
    setSelectedBuilding(b);
    setSearchQuery(b.name);
    handleComputeDirections(b);
  };

  const handleSaveNewPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftPinCoords || !draftPinName.trim()) return;
    setSavingPin(true);
    try {
      const res = await apiRequest<{ building: CampusBuilding }>(
        `/api/maps/${activeSlug}/buildings`,
        {
          method: 'POST',
          body: JSON.stringify({
            name: draftPinName.trim(),
            category: draftPinCat,
            lat: draftPinCoords.lat,
            lng: draftPinCoords.lng,
            description: draftPinDesc.trim(),
          }),
        }
      );
      setMapData((prev) =>
        prev ? { ...prev, buildings: [...prev.buildings, res.building] } : prev
      );
      setSelectedBuilding(res.building);
      setDraftPinCoords(null);
      setDraftPinName('');
      setDraftPinDesc('');
      setAddPinMode(false);
    } finally {
      setSavingPin(false);
    }
  };

  const handleCollegeAdded = async (newUni: University) => {
    await refreshUniversities();
    setSelectedUniversitySlug(newUni.slug);
    navigate(`/maps/${newUni.slug}`);
  };

  return (
    <div className="space-y-4">
      {/* Top University Header & Selector */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-5 shadow-warm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#9A7430]">
              Interactive 2D Campus Map • OpenStreetMap
            </span>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2C1B10] mt-0.5 truncate">
              {mapData?.university.name || 'Loading Campus Map...'}
            </h1>
            {mapData && (
              <p className="text-xs text-[#6E5846] flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} className="text-[#9A7430]" />
                  {mapData.mapMeta.campusAreaLabel}
                </span>
                <a
                  href={mapData.university.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#9A7430] font-semibold hover:underline"
                >
                  Official Portal <ExternalLink size={11} />
                </a>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Select University Campus Map"
              value={activeSlug}
              onChange={(e) => handleUniversitySwitch(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#D8C7B0] text-xs sm:text-sm font-semibold text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            >
              {universities.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name} ({u.city})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setAddCollegeOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus size={14} className="text-[#E6C78B]" />
              Add College
            </button>
          </div>
        </div>

        {/* Building Search Bar Above Map */}
        <div className="relative mt-4">
          <div className="relative flex items-center">
            <Search size={17} className="absolute left-4 text-[#8C7561] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search campus buildings: Find Library, Main Block, Canteen, Hostel, Administration Office..."
              className="w-full pl-11 pr-28 py-3 rounded-2xl bg-[#FAF6F0] border border-[#D8C7B0] text-xs sm:text-sm text-[#2C1B10] placeholder:text-[#9E8A78] focus:outline-none focus:border-[#9A7430]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-xs font-semibold text-[#6E5846] hover:text-[#2C1B10] px-2 py-1 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {searchSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-1.5 bg-[#FFFDF9] border border-[#E2D4C0] rounded-2xl shadow-warm-lg p-1.5 z-30">
              {searchSuggestions.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleSearchSelect(b)}
                  className="w-full px-3 py-2 rounded-xl hover:bg-[#FAF6F0] flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-[#2C1B10]">{b.name}</p>
                    <p className="text-[11px] text-[#6E5846]">
                      {b.category} • {b.source}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-[#9A7430]">
                    Locate & Route →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Transparency Banner */}
        {mapData && (
          <div className="mt-3 rounded-xl bg-[#FAF6F0] border border-[#E6D9C7] px-3.5 py-2 flex items-start gap-2 text-[11px] text-[#6E5846]">
            <Info size={14} className="text-[#9A7430] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#4A2E1B]">{mapData.osmStatus.note}</strong>{' '}
              {mapData.mapMeta.dataTransparencyNote}
            </span>
          </div>
        )}
      </section>

      {error && (
        <div className="rounded-2xl bg-[#FDF2F0] border border-[#E5B8B0] p-4 text-xs text-[#8C2D19]">
          {error}
        </div>
      )}

      {/* Main 3-Column Map Workspace: Left Category Filters | Center Leaflet Map | Right Building Info */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left Sidebar: Category Filters */}
        <aside className="xl:col-span-3 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-4 shadow-warm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-bold text-[#2C1B10] flex items-center gap-1.5">
              <Layers size={16} className="text-[#9A7430]" />
              Campus Layers
            </h2>
            <span className="text-[11px] font-semibold text-[#6E5846]">
              {filteredBuildings.length} pins
            </span>
          </div>

          <div className="flex flex-wrap xl:flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-[#4A2E1B] text-[#FFFDF9]'
                  : 'bg-[#FAF6F0] hover:bg-[#F4EDE2] text-[#4A2E1B]'
              }`}
            >
              <span>All Buildings & Places</span>
              <span className="opacity-80">{mapData?.buildings.length || 0}</span>
            </button>

            {(mapData?.categories || []).map((cat) => {
              const count = categoryCounts[cat] || 0;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4A2E1B] text-[#FFFDF9]'
                      : 'bg-[#FAF6F0] hover:bg-[#F4EDE2] text-[#4A2E1B]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="opacity-75">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#EFE4D4] space-y-2">
            <label className="flex items-center justify-between text-xs font-semibold text-[#4A2E1B] cursor-pointer">
              <span>Show Campus Roads (OSM)</span>
              <input
                type="checkbox"
                checked={showRoads}
                onChange={(e) => setShowRoads(e.target.checked)}
                className="accent-[#4A2E1B]"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                setAddPinMode((v) => !v);
                setDraftPinCoords(null);
              }}
              className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer ${
                addPinMode
                  ? 'bg-[#9A7430] border-[#9A7430] text-[#FFFDF9]'
                  : 'bg-[#FAF6F0] border-[#D8C7B0] text-[#4A2E1B] hover:bg-[#F4EDE2]'
              }`}
            >
              <MapPin size={13} />
              {addPinMode ? 'Cancel Pin Placement' : '+ Contribute Building Pin'}
            </button>

            {addPinMode && (
              <p className="text-[11px] text-[#7A541C] bg-[#FAF6F0] p-2 rounded-xl border border-[#DFC79C]">
                Click anywhere on the campus map to place a new building/landmark pin.
              </p>
            )}
          </div>
        </aside>

        {/* Center: Interactive 2D Leaflet Map */}
        <div
          ref={mapWrapperRef}
          className={`xl:col-span-6 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] shadow-warm overflow-hidden relative ${
            isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen w-screen' : 'h-[540px]'
          }`}
        >
          {loading || !mapData ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAF6F0] gap-3">
              <div className="w-9 h-9 rounded-full border-3 border-[#D8C7B0] border-t-[#4A2E1B] animate-spin" />
              <p className="text-xs font-semibold text-[#4A2E1B]">
                Loading OpenStreetMap & campus layout...
              </p>
            </div>
          ) : (
            <InteractiveCampusMap
              universitySlug={activeSlug}
              mapMeta={mapData.mapMeta}
              buildings={filteredBuildings}
              osmPolygons={mapData.osmPolygons}
              osmRoads={mapData.osmRoads}
              showRoads={showRoads}
              selectedBuilding={selectedBuilding}
              startPoint={resolvedStartPoint}
              userLocation={userLocation}
              walkingRoute={walkingRoute}
              addPinMode={addPinMode}
              onSelectBuilding={(b) => {
                setSelectedBuilding(b);
                setWalkingRoute(null);
              }}
              onMapClickForNewPin={(lat, lng) => setDraftPinCoords({ lat, lng })}
              resetSignal={resetSignal}
            />
          )}

          {/* Top Floating Map Controls */}
          <div className="absolute top-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={handleLocateMe}
                className="px-3 py-1.5 rounded-xl bg-[#FFFDF9]/95 hover:bg-[#FAF6F0] border border-[#D8C7B0] text-xs font-semibold text-[#2C1B10] shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Crosshair size={14} className="text-[#9A7430]" />
                Locate Me
              </button>

              {selectedBuilding && (
                <button
                  type="button"
                  onClick={() => handleComputeDirections(selectedBuilding)}
                  disabled={routeLoading}
                  className="px-3 py-1.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-xs font-semibold text-[#FFFDF9] shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Footprints size={14} className="text-[#E6C78B]" />
                  {routeLoading ? 'Routing...' : 'Walking Directions'}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setWalkingRoute(null);
                  setResetSignal((n) => n + 1);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF9]/95 hover:bg-[#FAF6F0] border border-[#D8C7B0] text-xs font-semibold text-[#4A2E1B] shadow-sm flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="pointer-events-auto px-2.5 py-1.5 rounded-xl bg-[#FFFDF9]/95 hover:bg-[#FAF6F0] border border-[#D8C7B0] text-xs font-semibold text-[#2C1B10] shadow-sm flex items-center gap-1 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
            </button>
          </div>

          {locateNotice && (
            <div className="absolute bottom-3 left-3 z-[400] max-w-xs rounded-xl bg-[#2C1B10]/90 text-[#FFFDF9] px-3 py-2 text-[11px] shadow-md flex items-center justify-between gap-2">
              <span>{locateNotice}</span>
              <button type="button" onClick={() => setLocateNotice('')} className="cursor-pointer">
                <X size={12} />
              </button>
            </div>
          )}

          {/* New Pin Modal Overlay inside Map */}
          {draftPinCoords && (
            <form
              onSubmit={handleSaveNewPin}
              className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-80 z-[450] rounded-2xl bg-[#FFFDF9] border border-[#D8C7B0] shadow-warm-lg p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2C1B10]">New Campus Pin</span>
                <button
                  type="button"
                  onClick={() => setDraftPinCoords(null)}
                  className="text-[#6E5846] cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
              <p className="text-[10px] font-mono text-[#6E5846]">
                {draftPinCoords.lat}, {draftPinCoords.lng}
              </p>
              <input
                type="text"
                required
                value={draftPinName}
                onChange={(e) => setDraftPinName(e.target.value)}
                placeholder="Building / Landmark name"
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#E2D5C3] text-xs"
              />
              <select
                value={draftPinCat}
                onChange={(e) => setDraftPinCat(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold"
              >
                {(mapData?.categories || []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={draftPinDesc}
                onChange={(e) => setDraftPinDesc(e.target.value)}
                placeholder="Short description (optional)"
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#E2D5C3] text-xs"
              />
              <button
                type="submit"
                disabled={savingPin}
                className="w-full py-2 rounded-lg bg-[#4A2E1B] text-[#FFFDF9] text-xs font-semibold cursor-pointer"
              >
                {savingPin ? 'Saving...' : 'Save Campus Building Pin'}
              </button>
            </form>
          )}
        </div>

        {/* Right Panel: Selected Building Info & Walking Directions */}
        <aside className="xl:col-span-3 rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-5 shadow-warm space-y-4">
          {!selectedBuilding ? (
            <div className="py-10 text-center space-y-2">
              <Compass size={28} className="mx-auto text-[#B68D40]" />
              <p className="font-editorial text-xl font-bold text-[#2C1B10]">
                Select a Campus Building
              </p>
              <p className="text-xs text-[#6E5846]">
                Click any marker on the map or search above to inspect details and get walking
                directions.
              </p>
            </div>
          ) : (
            <>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#4A2E1B] text-[#E6C78B] text-[10px] font-bold">
                    {selectedBuilding.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F4EDE2] text-[#6B4423] text-[10px] font-semibold">
                    {selectedBuilding.source}
                  </span>
                </div>
                <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] mt-2 leading-tight">
                  {selectedBuilding.name}
                </h2>
                {selectedBuilding.floorInfo && (
                  <p className="text-[11px] font-semibold text-[#9A7430] mt-0.5">
                    {selectedBuilding.floorInfo}
                  </p>
                )}
                <p className="text-xs text-[#4A2E1B] mt-2.5 leading-relaxed">
                  {selectedBuilding.description}
                </p>
                <p className="text-[10px] font-mono text-[#8C7561] mt-2">
                  Coords: {selectedBuilding.lat}, {selectedBuilding.lng}
                </p>
              </div>

              {/* Start Point & Directions */}
              <div className="pt-3 border-t border-[#EFE4D4] space-y-2.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E5846]">
                  Walking Start Point
                </label>
                <select
                  value={startPointId}
                  onChange={(e) => setStartPointId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10]"
                >
                  <option value="auto-gate">Campus Main Gate / Entrance</option>
                  {userLocation && <option value="gps">My Current GPS Location</option>}
                  {(mapData?.buildings || [])
                    .filter((b) => b.id !== selectedBuilding.id)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        From: {b.name}
                      </option>
                    ))}
                </select>

                <button
                  type="button"
                  onClick={() => handleComputeDirections(selectedBuilding)}
                  disabled={routeLoading}
                  className="w-full py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Navigation size={14} className="text-[#E6C78B]" />
                  {routeLoading ? 'Calculating Route...' : 'Show Walking Directions'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openAssistantWithQuery(
                      activeSlug,
                      `Tell me about ${selectedBuilding.name} and how to reach it at ${mapData?.university.shortName || activeSlug}.`
                    )
                  }
                  className="w-full py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#D8C7B0] text-[#4A2E1B] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Bot size={14} className="text-[#9A7430]" />
                  Ask AI About This Building
                </button>
              </div>

              {/* Walking Route Summary */}
              {walkingRoute && (
                <div className="rounded-2xl bg-[#FAF6F0] border border-[#DFC79C] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2C1B10]">
                      {walkingRoute.distanceMeters} m • ~{walkingRoute.durationMinutes} min walk
                    </span>
                    <button
                      type="button"
                      onClick={() => setWalkingRoute(null)}
                      className="text-[10px] font-semibold text-[#8C2D19] cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  <p className="text-[10px] font-semibold text-[#9A7430]">
                    {walkingRoute.routeSource}
                  </p>
                  <ol className="space-y-1.5 text-[11px] text-[#4A2E1B] list-decimal list-inside">
                    {walkingRoute.steps.map((st, idx) => (
                      <li key={idx} className="leading-snug">
                        {st}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          )}
        </aside>
      </div>

      <AddCollegeModal
        isOpen={addCollegeOpen}
        onClose={() => setAddCollegeOpen(false)}
        onAdded={handleCollegeAdded}
      />
    </div>
  );
}
