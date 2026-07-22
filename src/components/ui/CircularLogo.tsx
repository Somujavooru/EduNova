"use client";

interface CircularLogoProps {
  className?: string;
}

export function CircularLogo({ className = "w-[60px] h-[60px]" }: CircularLogoProps) {
  return (
    <div className={`relative ${className}`}>
      {/* Outer animated pulse glow */}
      <div className="absolute -inset-1.5 bg-gradient-to-tr from-[var(--color-neon-blue)] to-[var(--color-neon-purple)] rounded-full blur-[8px] opacity-60 animate-pulse z-0" />
      
      {/* Inner logo container */}
      <div 
        className="rounded-full overflow-hidden border-[1.5px] border-[var(--color-neon-blue)] shadow-[inset_0_0_15px_rgba(0,240,255,0.4)] group-hover:border-white transition-all duration-500 relative bg-[#080814] z-10 flex-shrink-0 w-full h-full flex items-start justify-center"
      >
        <img 
          src="/logo.jpg" 
          alt="SV Logo" 
          className="h-[150%] w-auto max-w-none object-cover object-top -mt-[8%] brightness-[1.35] contrast-[1.25] saturate-[1.4]"
        />
      </div>
    </div>
  );
}
