/**
 * Apex Badminton Academy emblem matching the group sessions portal badge.
 */
export function ApexLogo() {
  return (
    <div className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#0f1b35] border border-white/[0.08] shadow-[0_0_20px_rgba(59,130,246,0.25)]">
      <span className="font-display text-2xl font-extrabold tracking-tight text-white leading-none">
        APEX
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 36 36"
        fill="none"
        className="w-7 h-7 text-white shrink-0"
        aria-label="Apex Shuttlecock"
        role="img"
      >
        {/* Shuttlecock skirt feathers */}
        <path
          d="M16 18L27 6M19.5 20.5L31 11M22 23.5L32.5 17"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M15.5 18.5L23.5 26.5L31.5 16L25 6.5L15.5 18.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          opacity="0.9"
        />
        {/* Cork base */}
        <circle cx="12.5" cy="24.5" r="5" fill="currentColor" />
        <path
          d="M9.5 21.5L15.5 27.5"
          stroke="#0f1b35"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
