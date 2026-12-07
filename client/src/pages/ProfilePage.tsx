import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Heart, Save, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import type { UserRole } from '../types';

export function ProfilePage() {
  const { user, favorites, updateProfile } = useAuth();
  const { universities } = useAssistant();

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState<UserRole>(user?.role || 'Student');
  const [preferredUniversitySlug, setPreferredUniversitySlug] = useState(
    user?.preferredUniversitySlug || ''
  );
  const [preferredState, setPreferredState] = useState(user?.preferredState || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const states = [...new Set(universities.map((u) => u.state))].sort();
  const favoriteObjects = universities.filter((u) => favorites.includes(u.slug));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice('');
    try {
      await updateProfile({
        name,
        role,
        preferredUniversitySlug,
        preferredState,
        bio,
      });
      setSavedNotice('Profile preferences updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#9A7430]">
          Account Settings
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#2C1B10] mt-1 flex items-center gap-2.5">
          <UserIcon size={28} className="text-[#9A7430]" />
          Profile & Academic Preferences
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 sm:p-8 shadow-warm space-y-5"
      >
        {savedNotice && (
          <div className="rounded-xl bg-[#F4F7EE] border border-[#C6D4AE] px-4 py-3 text-xs text-[#3D5220] flex items-center gap-2">
            <CheckCircle2 size={15} />
            <span>{savedNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
              Email (Read-Only)
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4EDE2] border border-[#E2D5C3] text-sm text-[#6E5846]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm font-medium text-[#2C1B10]"
            >
              <option value="Student">Student</option>
              <option value="Parent">Parent</option>
              <option value="Applicant">Applicant</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
              Default University for AI Assistant
            </label>
            <select
              value={preferredUniversitySlug}
              onChange={(e) => setPreferredUniversitySlug(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm font-medium text-[#2C1B10]"
            >
              <option value="">None (Ask before scoping)</option>
              {universities.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
              Preferred State
            </label>
            <select
              value={preferredState}
              onChange={(e) => setPreferredState(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm font-medium text-[#2C1B10]"
            >
              <option value="">Any State</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
            Academic Goals / Bio
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your target degree or entrance exam focus..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E2D5C3] text-sm text-[#2C1B10] focus:outline-none focus:border-[#9A7430]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#4A2E1B] hover:bg-[#3A2212] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Save size={15} />
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {/* Saved Favourites */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
        <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] flex items-center gap-2 mb-3">
          <Heart size={18} className="text-[#9A7430] fill-[#9A7430]/20" />
          Saved Universities ({favoriteObjects.length})
        </h2>
        {favoriteObjects.length === 0 ? (
          <p className="text-xs text-[#6E5846]">
            No favourite universities saved yet. Explore campuses to bookmark your top picks.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favoriteObjects.map((u) => (
              <Link
                key={u.slug}
                to={`/universities/${u.slug}`}
                className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#E2D5C3] text-xs font-semibold text-[#2C1B10]"
              >
                {u.name}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
