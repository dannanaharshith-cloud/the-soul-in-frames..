
import React from 'react';
import { ViewState } from '../types';

interface HeroProps {
  setView: (view: ViewState) => void;
}

const DHLogo = () => (
  <svg viewBox="0 0 120 120" className="w-[0.88em] h-[0.88em] inline-block align-baseline mx-[0.02em] -mb-[0.12em] overflow-visible">
    <defs>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>
    
    {/* Outer Ring (The 'O' Shape) */}
    {/* Increased stroke width to match font weight */}
    <circle cx="60" cy="60" r="54" stroke="#D4AF37" strokeWidth="2.5" fill="#0a0a0a" />
    <circle cx="60" cy="60" r="48" stroke="#D4AF37" strokeWidth="1" fill="none" opacity="0.5" />

    {/* The 'D' - Formed by Wine Bottle */}
    <g transform="translate(25, 30) scale(0.6)">
       {/* Bottle Body (Vertical of D) */}
       <path d="M10 0 L10 20 Q10 25 5 30 L5 90 L35 90 L35 30 Q30 25 30 20 L30 0 Z" fill="#1a1a1a" stroke="#D4AF37" strokeWidth="3" />
       {/* Bottle Label */}
       <rect x="10" y="40" width="20" height="30" fill="#D4AF37" rx="2" />
       {/* D Curve */}
       <path d="M20 5 Q 70 5 70 45 Q 70 85 20 85" fill="none" stroke="#D4AF37" strokeWidth="6" strokeLinecap="round" />
    </g>

    {/* The 'H' - Formed by Cigarette */}
    <g transform="translate(68, 30) scale(0.6)">
        {/* Left Leg of H (Solid Gold) */}
        <line x1="10" y1="5" x2="10" y2="85" stroke="#D4AF37" strokeWidth="6" strokeLinecap="square" />
        
        {/* Right Leg of H (Solid Gold) */}
        <line x1="60" y1="5" x2="60" y2="85" stroke="#D4AF37" strokeWidth="6" strokeLinecap="square" />
        
        {/* Crossbar (The Cigarette) */}
        <g transform="rotate(-15, 35, 45)">
            {/* Cigarette Body */}
            <rect x="-10" y="42" width="90" height="6" fill="#fff" rx="1" />
            {/* Filter (Gold) */}
            <rect x="-10" y="42" width="25" height="6" fill="#D4AF37" rx="1" />
            {/* Burning Tip */}
            <circle cx="80" cy="45" r="3" fill="#ff4500" filter="url(#glow)">
               <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
            </circle>
            {/* Smoke forming part of the H structure visually */}
            <path d="M80 45 Q 90 35 85 25 T 95 5" fill="none" stroke="#ccc" strokeWidth="1" opacity="0.6" strokeDasharray="2,2" />
        </g>
    </g>

    {/* Intertwined Effect */}
    <path d="M45 55 L55 55" stroke="#0a0a0a" strokeWidth="4" />
  </svg>
);

const Hero: React.FC<HeroProps> = ({ setView }) => {
  // Styles for film strip sprockets
  const sprocketVertical = {
    backgroundImage: 'repeating-linear-gradient(to bottom, #0a0a0a 0px, #0a0a0a 6px, transparent 6px, transparent 18px)'
  };
  const sprocketHorizontal = {
    backgroundImage: 'repeating-linear-gradient(to right, #0a0a0a 0px, #0a0a0a 6px, transparent 6px, transparent 18px)'
  };

  return (
    <div className="relative h-screen w-full bg-black flex items-center justify-center p-4 md:p-8 overflow-hidden">
      
      {/* Background Image Layer */}
      <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/80 z-10"></div>
          {/* Cinematic theater audience shot */}
          <img 
              src="https://images.unsplash.com/photo-1517604931442-71053e6e7466?q=80&w=2070&auto=format&fit=crop" 
              alt="Cinema Audience" 
              className="w-full h-full object-cover opacity-50 filter contrast-125 sepia-[0.2]"
          />
      </div>

      {/* Main Container with Custom Film Strip Frame */}
      <div className="relative z-20 w-full max-w-6xl h-[90vh] flex flex-col items-center justify-between py-16 px-4 md:px-12 backdrop-blur-[2px]">
        
        {/* === Custom Film Strip Border === */}
        {/* Top Border */}
        <div className="absolute top-0 left-0 right-0 h-4 bg-cinema-gold flex items-center justify-center z-10">
           <div className="w-full h-2" style={sprocketHorizontal}></div>
        </div>
        {/* Bottom Border */}
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-cinema-gold flex items-center justify-center z-10">
           <div className="w-full h-2" style={sprocketHorizontal}></div>
        </div>
        {/* Left Border */}
        <div className="absolute left-0 top-0 bottom-0 w-4 bg-cinema-gold flex items-center justify-center z-10">
           <div className="h-full w-2" style={sprocketVertical}></div>
        </div>
        {/* Right Border */}
        <div className="absolute right-0 top-0 bottom-0 w-4 bg-cinema-gold flex items-center justify-center z-10">
           <div className="h-full w-2" style={sprocketVertical}></div>
        </div>
        
        {/* Corner Anchors (Solid Gold Squares) */}
        <div className="absolute top-0 left-0 w-4 h-4 bg-cinema-gold z-20"></div>
        <div className="absolute top-0 right-0 w-4 h-4 bg-cinema-gold z-20"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 bg-cinema-gold z-20"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 bg-cinema-gold z-20"></div>
        {/* ================================ */}

        {/* Top Spacer */}
        <div className="w-full h-8"></div>

        {/* Central Title Block */}
        <div className="flex flex-col items-center text-center space-y-6">
             <h1 className="font-display text-6xl md:text-8xl lg:text-9xl text-white tracking-tighter leading-[0.9] drop-shadow-2xl">
                THE S<DHLogo />UL<br/>
                <span className="text-gray-200">IN FRAMES</span>
             </h1>
             <div className="w-24 h-[1px] bg-cinema-gold/50 my-6"></div>
        </div>

        {/* Bottom Button Area */}
        <div className="text-center space-y-8">
            <button 
                onClick={() => setView(ViewState.CURATOR)}
                className="group relative px-10 py-3 bg-transparent border border-cinema-gold text-cinema-gold hover:bg-cinema-gold hover:text-black transition-all duration-500 ease-out uppercase tracking-[0.25em] font-display text-sm md:text-base"
            >
                <span className="relative z-10">Begin Your High</span>
            </button>
        </div>

      </div>
    </div>
  );
};

export default Hero;
