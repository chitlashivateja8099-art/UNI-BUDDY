import React, { useState } from 'react';
import { MapPin, Plus, Search, X, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import type { University } from '../types';

interface NominatimCandidate {
  placeId: string;
  displayName: string;
  name: string;
  lat: number;
  lng: number;
  city: string;
  state: string;
  bbox: [number, number, number, number] | null;
}

interface AddCollegeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded: (uni: University) => void;
}

export function AddCollegeModal({ isOpen, onClose, onAdded }: AddCollegeModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [candidates, setCandidates] = useState<NominatimCandidate[]>([]);

  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [type, setType] = useState('Engineering / University Campus');
  const [website, setWebsite] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [bbox, setBbox] = useState<[number, number, number, number] | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleOsmSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    setError('');
    try {
      const res = await apiRequest<{ results: NominatimCandidate[] }>(
        `/api/maps/search/nominatim?q=${encodeURIComponent(searchQuery.trim())}`
      );
      setCandidates(res.results || []);
      if (!res.results?.length) {
        setError('No OpenStreetMap matches found (or network offline). You can enter campus details & coordinates below.');
      }
    } catch {
      setError('Could not reach OpenStreetMap search. You can enter coordinates manually below.');
    } finally {
      setSearching(false);
    }
  };

  const applyCandidate = (c: NominatimCandidate) => {
    setName(c.name);
    setShortName(c.name.split(' ').slice(0, 2).join(' '));
    setCity(c.city || 'Bengaluru');
    setState(c.state || 'Karnataka');
    setLat(String(c.lat));
    setLng(String(c.lng));
    setBbox(c.bbox);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const numLat = Number(lat);
    const numLng = Number(lng);
    if (!Number.isFinite(numLat) || !Number.isFinite(numLng)) {
      setError('Please enter valid numeric Latitude and Longitude (or select an OpenStreetMap match above).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ university: University }>('/api/universities', {
        method: 'POST',
        body: JSON.stringify({
          name,
          shortName,
          city,
          state,
          type,
          website: website || 'https://www.education.gov.in',
          lat: numLat,
          lng: numLng,
          bbox,
        }),
      });
      onAdded(res.university);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add university.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2C1B10]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#FFFDF9] border border-[#E6D9C7] rounded-3xl shadow-warm-lg p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFE4D4]">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#2C1B10]">
              Search & Add College Campus
            </h2>
            <p className="text-xs text-[#6E5846]">
              Locate any Indian college via OpenStreetMap or enter verified coordinates to generate
              its interactive 2D campus map.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#6E5846] hover:bg-[#F4EDE2] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step 1: Search OpenStreetMap Nominatim */}
        <form onSubmit={handleOsmSearch} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7561]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Indian college on OpenStreetMap (e.g., NIT Warangal, IIIT Hyderabad)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs sm:text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-4 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold cursor-pointer shrink-0"
          >
            {searching ? 'Searching...' : 'Search OSM'}
          </button>
        </form>

        {candidates.length > 0 && (
          <div className="mt-3 space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {candidates.map((c) => (
              <button
                key={c.placeId}
                type="button"
                onClick={() => applyCandidate(c)}
                className="w-full p-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#E2D5C3] text-left flex items-start justify-between gap-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#2C1B10] truncate">{c.name}</p>
                  <p className="text-[11px] text-[#6E5846] truncate">{c.displayName}</p>
                </div>
                <span className="text-[10px] font-semibold text-[#9A7430] shrink-0 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Use
                </span>
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-xl bg-[#FDF2F0] border border-[#E5B8B0] p-3 text-xs text-[#8C2D19]">
            {error}
          </div>
        )}

        {/* Step 2: College Form */}
        <form onSubmit={handleCreate} className="mt-5 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                University / College Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., NIT Warangal"
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs text-[#2C1B10]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Short Name
              </label>
              <input
                type="text"
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                placeholder="e.g., NITW"
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs text-[#2C1B10]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Warangal"
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs text-[#2C1B10]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">State *</label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="e.g., Telangana"
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs text-[#2C1B10]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Campus Latitude *
              </label>
              <input
                type="text"
                required
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="e.g., 17.9835"
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-mono text-[#2C1B10]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Campus Longitude *
              </label>
              <input
                type="text"
                required
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="e.g., 79.5308"
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs font-mono text-[#2C1B10]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Institution Type
              </label>
              <input
                type="text"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs text-[#2C1B10]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Official Website
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-xs text-[#2C1B10]"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#D8C7B0] text-xs font-semibold text-[#6E5846] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} />
              <MapPin size={13} className="text-[#E6C78B]" />
              {submitting ? 'Adding Campus...' : 'Add College & Open Map'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
