import { GraduationCap } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
}

export function Logo({ size = 'md', light = false }: LogoProps) {
  const iconBox =
    size === 'lg' ? 'w-12 h-12 rounded-2xl' : size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'lg' ? 26 : size === 'sm' ? 18 : 21;
  const textSize = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-xl' : 'text-2xl';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-[#4A2E1B] to-[#6B4423] text-[#FAF6F0] flex items-center justify-center shadow-sm border border-[#B68D40]/40`}
      >
        <GraduationCap size={iconSize} className="text-[#E6C78B]" />
      </div>
      <div className="leading-none">
        <span
          className={`font-editorial font-bold tracking-tight ${textSize} ${
            light ? 'text-[#FAF6F0]' : 'text-[#2C1B10]'
          }`}
        >
          Uni<span className="text-[#9A7430]">Buddy</span>
        </span>
        {size !== 'sm' && (
          <p
            className={`text-[10px] uppercase tracking-[0.18em] font-medium mt-0.5 ${
              light ? 'text-[#D8C7B0]' : 'text-[#6E5846]'
            }`}
          >
            Smart University Companion
          </p>
        )}
      </div>
    </div>
  );
}
