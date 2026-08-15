import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TemporalCoordinate, HistoricalFigure } from '../types';
import { MapPin, ArrowLeft, Calendar } from 'lucide-react';
import { getFigureGradient, getInitials } from '../utils/avatar';
import { getPreGeneratedImageConfig } from '../data/preGeneratedImages';

interface DashboardScreenProps {
  data: TemporalCoordinate;
  sceneImage: string | null;
  sceneImageLoading: boolean;
  avatarImages: Record<string, string>;
  avatarImagesLoading: Record<string, boolean>;
  onReset: () => void;
  onSelectFigure: (figure: HistoricalFigure) => void;
}

export default function DashboardScreen({
  data,
  sceneImage,
  sceneImageLoading,
  onReset,
  onSelectFigure
}: DashboardScreenProps) {
  
  // Reconstruct the descriptive prompt just like App.tsx does
  const scenePrompt = `a cinematic, painterly historical illustration of ${data.title}, set in ${data.location} during ${data.era} (${data.year}), realistic lighting, no text, no watermarks, no captions`;

  const [currentImageSrc, setCurrentImageSrc] = useState<string | null>(sceneImage);

  useEffect(() => {
    setCurrentImageSrc(sceneImage);
  }, [sceneImage]);

  const handleImageError = () => {
    const config = getPreGeneratedImageConfig(data.year);
    if (config && currentImageSrc !== config.defaultFallbackUrl) {
      setCurrentImageSrc(config.defaultFallbackUrl);
    } else {
      setCurrentImageSrc('https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=800&q=80');
    }
  };

  return (
    <div id="dashboard-screen" className="w-full max-w-7xl mx-auto px-4 py-6 relative z-10 flex flex-col gap-6 min-h-[90vh]">
      
      {/* 1. Control Buttons & Status Pills Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Left Side Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-[#F5EFE6] border border-[#DDD3C5] text-xs font-medium text-[#2C2C2C] rounded-full transition-all shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#8B6B3D]" />
            <span>&larr; Choose Another Year</span>
          </button>
          
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#E8DFD2]/60 border border-[#DDD3C5] rounded-full text-[11px] font-medium text-[#8B6B3D]">
            <span className="w-2 h-2 bg-[#8B6B3D] rounded-full animate-ping"></span>
            <span>CHRONO ARCHIVE ACTIVE</span>
          </div>
        </div>

        {/* Right Side Controls */}
        <div>
          <span className="px-4 py-2 bg-white border border-[#DDD3C5] rounded-full font-mono text-xs text-[#6B6157] shadow-xs">
            Coordinates Loaded: <span className="text-[#2C2C2C] font-bold">{data.year}</span>
          </span>
        </div>
      </div>

      {/* 2. Coordinate Active & Main Heading */}
      <div className="bg-white border border-[#DDD3C5] rounded-2xl p-6 sm:p-8 shadow-museum-frame space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 bg-[#E8DFD2] text-[#8B6B3D] rounded-full text-[10px] font-mono font-bold uppercase tracking-widest border border-[#DDD3C5]">
            TEMPORAL ENTRY POINT
          </span>
          <span className="text-[#6B6157] text-xs font-mono uppercase tracking-wider">
            {data.location} • {data.era}
          </span>
        </div>
        <h1 className="text-3xl md:text-5xl font-serif font-extrabold text-[#2C2C2C] tracking-tight leading-tight">
          {data.year}: {data.title}
        </h1>
        <div className="flex items-center gap-2 text-[#6B6157] text-sm font-sans pt-1">
          <MapPin className="w-4 h-4 text-[#8B6B3D] flex-shrink-0" />
          <span>Historical Horizon: {data.location}</span>
        </div>
      </div>

      {/* 3. Main Content Split (Left Wider, Right Narrower) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT Column (wider) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Visual Reconstruction Image Container */}
          <div className="space-y-3">
            <div className="bg-white border border-[#DDD3C5] rounded-2xl overflow-hidden relative shadow-museum-frame">
              {/* Visor Label */}
              <div className="absolute top-3 left-3 z-20 bg-[#2C2C2C]/90 backdrop-blur-md border border-[#C9A45C]/30 px-3 py-1 font-serif text-[10px] text-[#FAF8F3] uppercase tracking-widest rounded-md shadow-md">
                Historical Visual Reconstruction
              </div>

              {sceneImageLoading ? (
                <div className="w-full h-[400px] flex flex-col items-center justify-center bg-[#F7F3EA] gap-3">
                  <div className="w-8 h-8 border-3 border-[#8B6B3D]/20 border-t-[#8B6B3D] rounded-full animate-spin"></div>
                  <span className="font-serif text-xs text-[#8B6B3D] animate-pulse uppercase tracking-widest">
                    Generating Visual Record...
                  </span>
                </div>
              ) : (currentImageSrc || sceneImage) ? (
                <img
                  src={currentImageSrc || sceneImage || ''}
                  alt={data.title}
                  referrerPolicy="no-referrer"
                  onError={handleImageError}
                  className="w-full h-[400px] object-cover"
                />
              ) : (
                <div className="w-full h-[400px] flex flex-col items-center justify-center bg-[#FAF8F3] gap-2">
                  <div className="w-10 h-10 border border-dashed border-[#8B6B3D]/40 rounded-full flex items-center justify-center">
                    <span className="w-2.5 h-2.5 bg-[#8B6B3D] rounded-full animate-ping"></span>
                  </div>
                  <span className="font-serif text-xs text-[#8B6B3D] uppercase tracking-widest">
                    Historical Record Synchronized
                  </span>
                </div>
              )}
            </div>

            {/* Prompt Caption Text */}
            <div className="text-xs font-sans text-[#6B6157] italic px-2 leading-relaxed">
              Scene Concept: "{scenePrompt}"
            </div>
          </div>

          {/* Timeline Overview Card */}
          <div className="bg-white border border-[#DDD3C5] p-6 rounded-2xl space-y-3 shadow-museum-frame">
            <div className="font-serif text-xs font-bold text-[#8B6B3D] uppercase tracking-widest">
              Historical Overview
            </div>
            <p className="text-[#2C2C2C] font-sans text-base leading-relaxed italic border-l-3 border-[#8B6B3D] pl-4">
              "{data.description}"
            </p>
          </div>

        </div>

        {/* RIGHT Column (narrower sidebar) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Historical Avatars Panel */}
          <div className="bg-white border border-[#DDD3C5] p-6 rounded-2xl space-y-4 shadow-museum-frame">
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-lg text-[#2C2C2C]">
                Historical Figures
              </h3>
              <p className="text-[#6B6157] text-xs leading-relaxed font-sans">
                Speak directly with key historical personalities from this era via neural voice link.
              </p>
            </div>

            <div className="space-y-3">
              {data.historicalFigures.map((figure) => (
                <div
                  key={figure.name}
                  onClick={() => onSelectFigure(figure)}
                  className="flex items-center justify-between p-3.5 bg-[#FAF8F3] hover:bg-[#F5EFE6] rounded-xl border border-[#DDD3C5] hover:border-[#8B6B3D] cursor-pointer transition-all duration-200 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Circle initials badge avatar with antique gold gradient */}
                    <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-[#2C2C2C] text-[#FAF8F3] border border-[#C9A45C] shadow-sm">
                      <span className="font-serif font-bold text-xs tracking-wider">
                        {getInitials(figure.name)}
                      </span>
                    </div>
                    
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-[#2C2C2C] group-hover:text-[#8B6B3D] transition-colors truncate">
                        {figure.name}
                      </span>
                      <span className="text-[11px] text-[#6B6157] italic truncate">
                        {figure.role}
                      </span>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="w-2 h-2 rounded-full bg-[#8B6B3D]"></span>
                    <span className="text-[10px] font-mono text-[#8B6B3D] font-bold uppercase tracking-wider hidden sm:inline">ONLINE</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[11px] font-sans text-[#6B6157] text-center border-t border-[#DDD3C5] pt-3">
              Tap any figure above to initiate direct dialogue
            </div>
          </div>

        </div>

      </div>

      {/* 4. Historical Milestones Timeline section */}
      <div className="space-y-6 pt-6 border-t border-[#DDD3C5] my-4">
        <h3 className="font-serif text-lg font-bold text-[#2C2C2C] tracking-wide">
          Key Milestones of this Era
        </h3>

        <div className="relative pl-8 border-l-2 border-[#8B6B3D]/30 space-y-6 ml-3">
          {data.timelineEvents.map((event, index) => (
            <div key={event.id || index} className="relative">
              
              {/* Connected numbered nodes (gold circular badges) */}
              <div className="absolute -left-[45px] top-1 w-7 h-7 rounded-full bg-[#2C2C2C] text-[#FAF8F3] border border-[#C9A45C] flex items-center justify-center font-serif text-xs font-bold shadow-sm z-10">
                {index + 1}
              </div>

              {/* White Milestone Card */}
              <div className="bg-white border border-[#DDD3C5] p-5 rounded-xl hover:border-[#8B6B3D] transition-all shadow-vintage-soft">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 border-b border-[#DDD3C5]/60 pb-2">
                  <span className="font-mono text-xs text-[#8B6B3D] font-bold uppercase tracking-wider">
                    {event.timeLabel}
                  </span>
                  <span className="font-serif font-bold text-[#2C2C2C] text-sm tracking-wide">
                    {event.title}
                  </span>
                </div>
                <p className="text-[#6B6157] text-sm font-sans leading-relaxed">
                  {event.description}
                </p>
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
