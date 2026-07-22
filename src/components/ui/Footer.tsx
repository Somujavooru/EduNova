"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CircularLogo } from "./CircularLogo";
import { getSocialLinks, SocialMediaLinks } from "@/lib/data/contact";
import { ArrowRight } from "lucide-react";

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

const TwitterIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
  </svg>
);

const GithubIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>
);

export function Footer() {
  const [socials, setSocials] = useState<SocialMediaLinks | null>(null);

  useEffect(() => {
    setSocials(getSocialLinks());
  }, []);

  return (
    <footer className="w-full border-t border-white/10 mt-auto bg-[var(--color-dark-bg)]">
      <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 py-12 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex flex-col items-center md:items-start gap-3">
          <Link href="/" className="flex items-center gap-3 sm:gap-4 group transition-transform hover:scale-105 duration-300">
            <CircularLogo className="w-[45px] md:w-[55px] h-[45px] md:h-[55px]" />
            <span className="text-xl md:text-2xl font-black tracking-widest text-glow text-white">EduNova</span>
          </Link>
          <p className="text-gray-500 text-sm">Where Student Ideas Become Reality</p>
        </div>
        
        <div className="flex flex-col gap-6 w-full md:w-auto mt-6 md:mt-0">
          <div className="flex flex-wrap justify-center md:justify-end gap-6 text-sm text-gray-400">
            <Link href="/marketplace" className="hover:text-[var(--color-neon-blue)] transition-colors">Marketplace</Link>
            <Link href="/requests" className="hover:text-[var(--color-neon-purple)] transition-colors">Custom Projects</Link>
            <Link href="/contact" className="hover:text-[var(--color-neon-blue)] transition-colors font-bold text-white">Contact Us</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          </div>
          
          <div className="flex justify-center md:justify-end gap-4">
            {socials?.instagram?.enabled && (
              <a href={socials.instagram.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-pink-500 transition-all hover:scale-110 hover:drop-shadow-[0_0_10px_rgba(236,72,153,0.5)]"><InstagramIcon className="w-5 h-5" /></a>
            )}
            {socials?.linkedin?.enabled && (
              <a href={socials.linkedin.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-500 transition-all hover:scale-110 hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]"><LinkedinIcon className="w-5 h-5" /></a>
            )}
            {socials?.twitter?.enabled && (
              <a href={socials.twitter.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-sky-400 transition-all hover:scale-110 hover:drop-shadow-[0_0_10px_rgba(56,189,248,0.5)]"><TwitterIcon className="w-5 h-5" /></a>
            )}
            {socials?.github?.enabled && (
              <a href={socials.github.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-all hover:scale-110 hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"><GithubIcon className="w-5 h-5" /></a>
            )}
            {socials?.youtube?.enabled && (
              <a href={socials.youtube.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-red-500 transition-all hover:scale-110 hover:drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]"><YoutubeIcon className="w-5 h-5" /></a>
            )}
            {socials?.facebook?.enabled && (
              <a href={socials.facebook.url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-600 transition-all hover:scale-110 hover:drop-shadow-[0_0_10px_rgba(37,99,235,0.5)]"><FacebookIcon className="w-5 h-5" /></a>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-gray-600 text-xs">
        &copy; {new Date().getFullYear()} EduNova. All rights reserved.
      </div>
    </footer>
  );
}
