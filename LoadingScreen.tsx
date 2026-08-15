import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Loader2, Shield } from 'lucide-react';

interface LoadingScreenProps {
  targetYear: string;
}

const TELEMETRY_MESSAGES = [
  'Aligning tachyon containment fields...',
  'Probing multi-verse resonance paths...',
  'Scanning temporal archives for epoch coordinates...',
  'Synchronizing chronal containment shields...',
  'Reconstructing ancient neural matrices...',
  'Extracting documented historical figures...',
  'Rendering historical event trajectories...',
  'Stabilizing sub-space time flux indices...',
  'Assembling visual memory records...',
  'Calibrating chronometer to timeline destination...'
];

export default function LoadingScreen({ targetYear }: LoadingScreenProps) {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % TELEMETRY_MESSAGES.length);
    }, 850);
    return () => clearInterval(interval);
  }, []);

  return (
    <div id="loading-screen" className="flex flex-col items-center justify-center min-h-[80vh] relative z-10 px-4 text-center">
      <div className="w-full max-w-lg bg-white border border-[#DDD3C5] p-8 sm:p-10 rounded-2xl relative shadow-museum-frame overflow-hidden">
        {/* Radar-like scanning circles */}
        <div className="relative w-36 h-36 mx-auto mb-8 flex items-center justify-center">
          {/* Animated pulsing scan ring */}
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-full border-2 border-[#8B6B3D]/30"
          ></motion.div>
          {/* Outer ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2 rounded-full border border-dashed border-[#8B6B3D]/50"
          ></motion.div>
          {/* Inner ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-6 rounded-full border border-[#8B6B3D]/20"
          ></motion.div>
          {/* Center nucleus */}
          <div className="w-16 h-16 bg-[#2C2C2C] border border-[#C9A45C] rounded-full flex items-center justify-center shadow-md">
            <Loader2 className="w-8 h-8 text-[#FAF8F3] animate-spin" />
          </div>
        </div>

        {/* Loading Header */}
        <h3 className="font-serif text-xl font-extrabold text-[#2C2C2C] tracking-wide mb-1">
          Opening Historical Archive
        </h3>
        <p className="text-[#6B6157] text-xs font-mono uppercase tracking-widest mb-6">
          Destination Era: <span className="text-[#8B6B3D] font-bold">{targetYear}</span>
        </p>

        {/* Dynamic Telemetry Log */}
        <div className="bg-[#FAF8F3] border border-[#DDD3C5] rounded-xl p-4 text-left font-mono text-xs text-[#2C2C2C] mb-6 relative overflow-hidden">
          <div className="absolute top-2 right-3 flex items-center gap-1.5">
            <span className="w-2 h-2 bg-[#8B6B3D] rounded-full animate-ping"></span>
            <span className="text-[10px] text-[#8B6B3D] font-bold uppercase">SEARCHING</span>
          </div>

          <div className="space-y-2 select-none">
            <p className="text-[#6B6157]">
              [ARCHIVE] {new Date().toISOString().substring(11, 19)} &gt; Accessing historical records...
            </p>
            <p className="text-[#6B6157]">
              [ARCHIVE] COORDINATES LOCKED: {targetYear}
            </p>
            <p className="text-[#8B6B3D] font-bold animate-pulse">
              [PROCESSING] {TELEMETRY_MESSAGES[msgIdx]}
            </p>
          </div>
        </div>

        {/* Shield reminder */}
        <div className="flex items-center gap-2 justify-center text-xs text-[#6B6157] font-sans">
          <Shield className="w-4 h-4 text-[#8B6B3D]" />
          <span>Synchronizing records with temporal knowledge base</span>
        </div>
      </div>
    </div>
  );
}
