"use client";

export function HolographicCore() {
  return (
    <>
      <style>{`
        @keyframes holo-spin-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes holo-spin-ccw { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
        @keyframes holo-pulse { 0%, 100% { opacity: 0.6; transform: scale(1); } 50% { opacity: 1; transform: scale(1.18); } }
        .holo-orbit-1 { animation: holo-spin-cw 25s linear infinite; }
        .holo-orbit-2 { animation: holo-spin-ccw 30s linear infinite; }
        .holo-orbit-3 { animation: holo-spin-cw 20s linear infinite; }
        .holo-pulse   { animation: holo-pulse 4s ease-in-out infinite; }
        .holo-logo    { animation: holo-spin-cw 60s linear infinite; }
      `}</style>
      <div
        className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] md:w-[650px] md:h-[650px] pointer-events-none flex items-center justify-center opacity-[0.18] z-0"
      >
        {/* Outer orbit 1 */}
        <div className="holo-orbit-1 absolute w-full h-full rounded-full border border-dashed border-[var(--color-neon-blue)]/80" />
        {/* Outer orbit 2 */}
        <div className="holo-orbit-2 absolute w-[85%] h-[85%] rounded-full border-2 border-dotted border-[var(--color-neon-purple)]/60" />
        {/* Inner orbit */}
        <div className="holo-orbit-3 absolute w-[70%] h-[70%] rounded-full border border-white/30" />
        {/* Pulsing core glow */}
        <div className="holo-pulse absolute w-[50%] h-[50%] bg-gradient-to-tr from-[var(--color-neon-purple)] to-[var(--color-neon-blue)] rounded-full blur-[70px]" />
        {/* Center logo */}
        <div className="holo-logo relative w-[50%] h-[50%] rounded-full overflow-hidden border border-[var(--color-neon-blue)]/50 shadow-[0_0_30px_rgba(0,240,255,0.4)] flex items-start justify-center bg-[#080814]">
          <img
            src="/logo.jpg"
            alt="Holographic SV Logo"
            className="h-[150%] w-auto max-w-none object-cover object-top -mt-[8%] brightness-[1.5] contrast-[1.3] saturate-[1.5]"
          />
        </div>
      </div>
    </>
  );
}
