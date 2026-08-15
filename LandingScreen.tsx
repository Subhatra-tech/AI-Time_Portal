import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface LandingScreenProps {
  onEnter: () => void;
}

export default function LandingScreen({ onEnter }: LandingScreenProps) {
  return (
    <div id="landing-screen" className="flex flex-col items-center justify-center min-h-[75vh] relative z-10 px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-3xl flex flex-col items-center text-center space-y-8"
      >
        {/* Centered glowing circular "portal" graphic */}
        <div className="relative w-48 h-48 flex items-center justify-center">
          {/* Soft blue/pink bloom backing */}
          <div className="absolute w-40 h-40 bg-gradient-to-tr from-cyan-500/20 via-purple-500/20 to-pink-500/20 rounded-full blur-3xl opacity-80 animate-pulse"></div>
          
          {/* Outer thin cyan ring */}
          <div className="absolute inset-0 border border-cyan-400/40 rounded-full shadow-[0_0_30px_rgba(34,211,238,0.25)] flex items-center justify-center">
            
            {/* Dashed inner ring */}
            <div className="w-36 h-36 border border-dashed border-purple-400/50 rounded-full flex items-center justify-center animate-[spin_15s_linear_infinite]">
              <div className="w-28 h-28 border border-dotted border-pink-400/30 rounded-full"></div>
            </div>
          </div>

          {/* Bright animated 4-point star/sparkle glow at the center */}
          <motion.div 
            animate={{ 
              scale: [1, 1.15, 1],
              opacity: [0.9, 1, 0.9],
              rotate: [0, 90, 180, 270, 360]
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute z-10 text-white drop-shadow-[0_0_12px_rgba(244,63,94,0.85)]"
          >
            <svg className="w-12 h-12 text-cyan-200 fill-current" viewBox="0 0 24 24">
              <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            </svg>
          </motion.div>
          
          {/* Extra 4-point helper star for dimensional depth */}
          <motion.div 
            animate={{ 
              scale: [1, 0.8, 1],
              opacity: [0.5, 0.8, 0.5],
              rotate: [360, 270, 180, 90, 0]
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute z-10 text-pink-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
          >
            <svg className="w-6 h-6 fill-current opacity-70" viewBox="0 0 24 24">
              <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            </svg>
          </motion.div>
        </div>

        {/* Small pill-shaped badge */}
        <div className="px-4 py-1.5 bg-gradient-to-r from-cyan-950/40 to-purple-950/40 border border-cyan-500/30 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.1)] text-[10px] uppercase font-mono tracking-[0.2em] text-cyan-300">
          TEMPORAL ENGINE V2.0
        </div>

        {/* Large bold gradient title text */}
        <h1 className="font-display text-5xl md:text-7xl font-extrabold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 filter drop-shadow-[0_0_20px_rgba(168,85,247,0.2)]">
          AI TIME PORTAL
        </h1>

        {/* Short centered description line */}
        <p className="text-gray-400 max-w-xl text-sm md:text-base leading-relaxed font-sans">
          Breach the event horizon. Scan chronological coordinates, reconstruct historical snapshots, and establish neural channels with figures across human history.
        </p>

        {/* Gradient pill button (cyan-to-pink) primary CTA */}
        <div className="pt-4">
          <motion.button
            id="enter-portal-btn"
            onClick={onEnter}
            whileHover={{ scale: 1.04, boxShadow: '0 0 25px rgba(244,63,94,0.35)' }}
            whileTap={{ scale: 0.98 }}
            className="group relative px-8 py-3.5 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 text-white font-display text-xs font-bold uppercase tracking-widest rounded-full shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all duration-300 cursor-pointer flex items-center gap-2"
          >
            <span>INITIATE WARP SEQUENCE</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

