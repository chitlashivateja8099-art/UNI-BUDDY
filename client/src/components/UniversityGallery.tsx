import { useEffect, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  X,
} from 'lucide-react';
import { CampusImage } from './CampusImage';
import type { GalleryPhoto } from '../types';

interface UniversityGalleryProps {
  universityName: string;
  photos: GalleryPhoto[];
}

export function UniversityGallery({ universityName, photos }: UniversityGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const categories = ['All', ...Array.from(new Set(photos.map((p) => p.category)))];
  const filteredPhotos =
    selectedCategory === 'All'
      ? photos
      : photos.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedCategory, universityName]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveIndex((i) => (i + 1) % filteredPhotos.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((i) => (i - 1 + filteredPhotos.length) % filteredPhotos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, filteredPhotos.length]);

  if (!photos || photos.length === 0) {
    return (
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm">
        <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] flex items-center gap-2 mb-3">
          <Camera size={20} className="text-[#9A7430]" />
          Campus Photo Gallery
        </h2>
        <CampusImage
          alt={`${universityName} Campus Overview`}
          universityName={universityName}
          category="Campus Reference"
          className="w-full h-56 rounded-2xl"
        />
      </section>
    );
  }

  const currentPhoto = filteredPhotos[activeIndex] || filteredPhotos[0];

  const handlePrev = () => {
    setActiveIndex((i) => (i - 1 + filteredPhotos.length) % filteredPhotos.length);
  };

  const handleNext = () => {
    setActiveIndex((i) => (i + 1) % filteredPhotos.length);
  };

  return (
    <section className="rounded-3xl bg-[#FFFDF9] border border-[#E6D9C7] p-6 shadow-warm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#2C1B10] flex items-center gap-2">
            <Camera size={20} className="text-[#9A7430]" />
            Campus Photo Gallery — {universityName}
          </h2>
          <p className="text-xs text-[#6E5846] mt-0.5">
            {photos.length} verified campus photographs • Click any card to preview or browse the carousel
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4A2E1B] border-[#4A2E1B] text-[#FFFDF9]'
                    : 'bg-[#FAF6F0] border-[#E2D5C3] text-[#5C3A21] hover:border-[#9A7430]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Interactive Carousel */}
      {currentPhoto && (
        <div className="relative rounded-2xl overflow-hidden border border-[#E2D4C0] bg-[#FAF6F0]">
          <div className="relative h-64 sm:h-80 md:h-96">
            <CampusImage
              key={currentPhoto.id}
              src={currentPhoto.url}
              alt={currentPhoto.title}
              universityName={universityName}
              category={currentPhoto.category}
              className="w-full h-full"
            />

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E1108]/90 via-[#1E1108]/55 to-transparent p-4 sm:p-5 text-[#FFFDF9]">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#C69F59] text-[#2C1B10] text-[10px] font-bold uppercase tracking-wider">
                    {currentPhoto.category}
                  </span>
                  <h3 className="font-editorial text-xl sm:text-2xl font-bold mt-1.5 truncate">
                    {currentPhoto.title}
                  </h3>
                  <p className="text-xs text-[#E6D9C7] mt-0.5 line-clamp-2">
                    {currentPhoto.description}
                  </p>
                  <p className="text-[10px] text-[#C69F59] mt-1">
                    Source: {currentPhoto.source} • Photo {activeIndex + 1} of {filteredPhotos.length}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open fullscreen image preview"
                  className="p-2.5 rounded-xl bg-[#FFFDF9]/15 hover:bg-[#FFFDF9]/25 border border-[#FFFDF9]/30 text-[#FFFDF9] shrink-0 cursor-pointer"
                >
                  <Maximize2 size={16} />
                </button>
              </div>
            </div>

            {filteredPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous campus photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#2C1B10]/70 hover:bg-[#2C1B10] text-[#FFFDF9] flex items-center justify-center border border-[#FFFDF9]/20 cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next campus photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#2C1B10]/70 hover:bg-[#2C1B10] text-[#FFFDF9] flex items-center justify-center border border-[#FFFDF9]/20 cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Thumbnail Image Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {filteredPhotos.map((photo, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              onDoubleClick={() => {
                setActiveIndex(idx);
                setLightboxOpen(true);
              }}
              className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer bg-[#FAF6F0] ${
                isCurrent
                  ? 'border-[#9A7430] ring-2 ring-[#9A7430]/25 shadow-sm'
                  : 'border-[#E6D9C7] hover:border-[#C69F59]'
              }`}
            >
              <div className="h-24 sm:h-28 overflow-hidden">
                <CampusImage
                  src={photo.url}
                  alt={photo.title}
                  universityName={universityName}
                  category={photo.category}
                  className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-2.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#9A7430]">
                  {photo.category}
                </span>
                <p className="text-xs font-semibold text-[#2C1B10] truncate mt-0.5">
                  {photo.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox Preview Modal */}
      {lightboxOpen && currentPhoto && (
        <div
          className="fixed inset-0 z-[800] bg-[#1A0F08]/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#FFFDF9] rounded-3xl overflow-hidden border border-[#C69F59]/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EFE4D4] bg-[#FAF6F0]">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A7430]">
                  {currentPhoto.category} • {universityName}
                </span>
                <h3 className="font-editorial text-lg font-bold text-[#2C1B10] truncate">
                  {currentPhoto.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={currentPhoto.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#D8C7B0] text-[11px] font-semibold text-[#4A2E1B] inline-flex items-center gap-1"
                >
                  Original <ExternalLink size={11} />
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close image preview"
                  className="p-2 rounded-lg hover:bg-[#EFE4D4] text-[#4A2E1B] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="relative h-[55vh] sm:h-[65vh] bg-[#1E1108]">
              <CampusImage
                src={currentPhoto.url}
                alt={currentPhoto.title}
                universityName={universityName}
                category={currentPhoto.category}
                className="w-full h-full"
              />
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#2C1B10]/80 text-[#FFFDF9] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#2C1B10]/80 text-[#FFFDF9] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A2E1B]">
              <p>{currentPhoto.description}</p>
              <span className="text-[11px] font-semibold text-[#9A7430] shrink-0">
                {activeIndex + 1} / {filteredPhotos.length} • {currentPhoto.source}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
