import { motion } from 'framer-motion';

export type BuddyState = 'idle' | 'listening' | 'thinking' | 'speaking';

interface BuddyAvatarProps {
  state?: BuddyState;
  size?: 'sm' | 'md' | 'lg';
}

export function BuddyAvatar({ state = 'idle', size = 'md' }: BuddyAvatarProps) {
  const dims =
    size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${dims}`}>
      {/* Listening concentric soundwave rings */}
      {state === 'listening' && (
        <>
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-[#C69F59]"
            initial={{ scale: 0.95, opacity: 0.85 }}
            animate={{ scale: 1.55, opacity: 0 }}
            transition={{ duration: 1.3, repeat: Infinity, ease: 'easeOut' }}
          />
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-[#9A7430]"
            initial={{ scale: 0.95, opacity: 0.85 }}
            animate={{ scale: 1.35, opacity: 0 }}
            transition={{ duration: 1.3, delay: 0.45, repeat: Infinity, ease: 'easeOut' }}
          />
        </>
      )}

      {/* Speaking warm golden aura */}
      {state === 'speaking' && (
        <motion.span
          className="absolute -inset-1 rounded-full bg-[#C69F59]/30"
          animate={{ scale: [1, 1.15, 1], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Thinking orbiting golden dot */}
      {state === 'thinking' && (
        <motion.div
          className="absolute -inset-1 rounded-full pointer-events-none"
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        >
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#E6C78B] shadow-sm" />
        </motion.div>
      )}

      {/* Main Avatar Body */}
      <motion.div
        className="relative w-full h-full rounded-full bg-gradient-to-br from-[#5C3A21] via-[#4A2E1B] to-[#2C1B10] border-2 border-[#C69F59] shadow-md flex items-center justify-center overflow-hidden"
        animate={
          state === 'idle'
            ? { y: [0, -1.5, 0] }
            : state === 'thinking'
            ? { rotate: [-4, 4, -4] }
            : state === 'speaking'
            ? { scale: [1, 1.04, 1] }
            : { scale: [1, 1.05, 1] }
        }
        transition={{
          duration: state === 'idle' ? 3 : 0.9,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <svg viewBox="0 0 64 64" className="w-[84%] h-[84%]" aria-hidden="true">
          {/* Subtle academic cap crest */}
          <path
            d="M32 7 L49 14 L32 21 L15 14 Z"
            fill="#C69F59"
            opacity="0.95"
          />
          <rect x="29" y="18" width="6" height="4" rx="1.5" fill="#E6C78B" />

          {/* Warm cream faceplate */}
          <rect
            x="14"
            y="22"
            width="36"
            height="28"
            rx="13"
            fill="#FAF6F0"
            stroke="#E6C78B"
            strokeWidth="1.5"
          />

          {/* Left & Right Eyes */}
          {state === 'thinking' ? (
            <>
              <motion.circle
                cx="25"
                cy="34"
                r="2.6"
                fill="#2C1B10"
                animate={{ cy: [34, 32.5, 34] }}
                transition={{ duration: 0.9, repeat: Infinity }}
              />
              <motion.circle
                cx="39"
                cy="34"
                r="2.6"
                fill="#2C1B10"
                animate={{ cy: [34, 32.5, 34] }}
                transition={{ duration: 0.9, delay: 0.2, repeat: Infinity }}
              />
            </>
          ) : (
            <>
              <motion.ellipse
                cx="25"
                cy="34"
                rx="2.6"
                ry="3"
                fill="#2C1B10"
                animate={{ scaleY: [1, 1, 0.15, 1] }}
                transition={{ duration: 4.2, times: [0, 0.9, 0.95, 1], repeat: Infinity }}
              />
              <motion.ellipse
                cx="39"
                cy="34"
                rx="2.6"
                ry="3"
                fill="#2C1B10"
                animate={{ scaleY: [1, 1, 0.15, 1] }}
                transition={{ duration: 4.2, times: [0, 0.9, 0.95, 1], repeat: Infinity }}
              />
            </>
          )}

          {/* Soft warm cheek blush */}
          <circle cx="20.5" cy="39" r="2.2" fill="#D8A48F" opacity="0.55" />
          <circle cx="43.5" cy="39" r="2.2" fill="#D8A48F" opacity="0.55" />

          {/* Expressive Mouth: Voice waveform when speaking, listening O/bar, or friendly smile */}
          {state === 'speaking' ? (
            <g>
              <motion.rect
                x="26"
                y="40"
                width="2.5"
                height="5"
                rx="1.2"
                fill="#9A7430"
                animate={{ height: [3, 7, 3], y: [41, 39, 41] }}
                transition={{ duration: 0.45, repeat: Infinity }}
              />
              <motion.rect
                x="30.7"
                y="39"
                width="2.5"
                height="7"
                rx="1.2"
                fill="#4A2E1B"
                animate={{ height: [4, 8, 4], y: [40.5, 38.5, 40.5] }}
                transition={{ duration: 0.38, delay: 0.1, repeat: Infinity }}
              />
              <motion.rect
                x="35.5"
                y="40"
                width="2.5"
                height="5"
                rx="1.2"
                fill="#9A7430"
                animate={{ height: [3, 7, 3], y: [41, 39, 41] }}
                transition={{ duration: 0.45, delay: 0.2, repeat: Infinity }}
              />
            </g>
          ) : state === 'listening' ? (
            <motion.circle
              cx="32"
              cy="42"
              r="3"
              fill="#9A7430"
              animate={{ r: [2.4, 3.6, 2.4] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          ) : state === 'thinking' ? (
            <path
              d="M28 42.5 Q32 41 36 42.5"
              stroke="#4A2E1B"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <path
              d="M26.5 41 Q32 45.5 37.5 41"
              stroke="#4A2E1B"
              strokeWidth="2.3"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </svg>
      </motion.div>
    </div>
  );
}
