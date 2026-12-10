import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface CampusImageProps {
  src?: string;
  alt: string;
  universityName: string;
  category?: string;
  className?: string;
}

/**
 * Renders a university campus photograph with an animated loading skeleton
 * and a bespoke architectural fallback card if the remote image cannot load.
 */
export function CampusImage({
  src,
  alt,
  universityName,
  category = 'Campus',
  className = '',
}: CampusImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(!src);

  if (errored || !src) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#4A2E1B] via-[#5C3A21] to-[#2C1B10] text-[#FAF6F0] flex flex-col items-center justify-center p-5 text-center ${className}`}
      >
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, #C69F59 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2 max-w-[85%]">
          <div className="w-10 h-10 rounded-xl bg-[#C69F59]/20 border border-[#C69F59]/40 flex items-center justify-center">
            <Building2 size={20} className="text-[#E6C78B]" />
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0]/10 text-[#E6C78B] text-[10px] font-bold uppercase tracking-wider">
            {category}
          </span>
          <p className="font-editorial text-sm sm:text-base font-bold leading-snug text-[#FFFDF9]">
            {universityName}
          </p>
          <p className="text-[11px] text-[#DFD2C0] line-clamp-2">{alt}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EFE4D4] ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-[#EFE4D4] via-[#F8F1E5] to-[#EFE4D4] animate-pulse" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
