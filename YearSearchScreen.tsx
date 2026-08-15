import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, ArrowRight, ArrowLeft } from 'lucide-react';

interface RecommendedEra {
  year: string;
  desc: string;
}

const RECOMMENDED_ERAS: RecommendedEra[] = [
  { year: '1947', desc: 'Indian Independence & Division' },
  { year: '79 AD', desc: 'Vesuvius volcano eruption' },
  { year: '300 BC', desc: 'Rise of the Library of Alexandria' },
  { year: '2100', desc: 'Early 22nd century future projection' }
];

interface YearSearchScreenProps {
  onSearch: (year: string) => void;
  onBack: () => void;
}

export default function YearSearchScreen({ onSearch, onBack }: YearSearchScreenProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSearch(inputValue.trim());
    }
  };

  return (
    <div id="year-search-screen" className="w-full max-w-3xl mx-auto px-4 py-8 relative z-10 flex flex-col justify-center space-y-10">
      {/* Back Button */}
      <div className="self-start">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[10px] font-mono text-cyan-400 hover:text-cyan-300 transition-colors uppercase cursor-pointer tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Abort Sequence</span>
        </button>
      </div>

      {/* Centered Heading */}
      <div className="text-center space-y-3">
        <h2 className="font-display text-2xl md:text-4xl font-extrabold uppercase tracking-widest text-white">
          Establish Temporal Coordinates
        </h2>
        <p className="text-gray-400 text-sm max-w-xl mx-auto font-sans leading-relaxed">
          Enter any year in past, present, or future to warp space-time and open a gate.
        </p>
      </div>

      {/* TEMPORAL COORDINATE LOCK Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass border border-cyan-500/30 p-6 rounded-2xl relative overflow-hidden shadow-[0_0_25px_rgba(6,182,212,0.1)]"
      >
        {/* Card Header Label */}
        <div className="absolute top-0 left-0 bg-cyan-500/10 border-r border-b border-cyan-500/30 px-3 py-1 font-mono text-[9px] text-cyan-400 uppercase tracking-widest rounded-br-lg">
          TEMPORAL COORDINATE LOCK
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {/* Input field with Calendar icon */}
          <div className="relative flex-1">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400">
              <Calendar className="w-5 h-5 opacity-80" />
            </div>
            <input
              id="year-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="e.g. 1947, 79 AD..."
              className="w-full bg-slate-950/70 border border-cyan-500/25 rounded-xl py-3.5 pl-12 pr-4 text-white font-mono placeholder-gray-500 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all text-sm"
            />
          </div>

          {/* Gradient Jump Button */}
          <button
            id="initiate-scan-btn"
            type="submit"
            disabled={!inputValue.trim()}
            className="px-6 py-3.5 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 disabled:from-gray-800 disabled:to-gray-900 disabled:opacity-40 text-white font-display text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(168,85,247,0.2)] disabled:shadow-none cursor-pointer flex items-center justify-center gap-2 flex-shrink-0"
          >
            <span>INITIATE PORTAL JUMP</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>

      {/* RECOMMENDED ERAS Section */}
      <div className="space-y-4">
        <h3 className="font-mono text-[10px] text-purple-400 uppercase tracking-[0.2em] text-center sm:text-left">
          RECOMMENDED ERAS
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {RECOMMENDED_ERAS.map((era, index) => (
            <motion.div
              key={era.year}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              onClick={() => onSearch(era.year)}
              className="group relative glass border border-purple-500/15 hover:border-purple-500/40 p-4 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-[0_0_15px_rgba(168,85,247,0.1)] flex flex-col justify-between min-h-[90px]"
            >
              <div className="absolute top-3 right-3 text-purple-400 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>

              <div className="space-y-1">
                <span className="font-display font-black text-sm text-white group-hover:text-cyan-300 transition-colors">
                  {era.year}
                </span>
                <p className="text-gray-400 group-hover:text-gray-300 text-[11px] leading-relaxed transition-colors font-sans">
                  {era.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

