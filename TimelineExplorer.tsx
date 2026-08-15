import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Hourglass, 
  Home, 
  Compass, 
  Sparkles, 
  Bookmark, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight,
  Search,
  User,
  X
} from 'lucide-react';
import { getPreGeneratedImageConfig } from '../data/preGeneratedImages';

export interface FeaturedEra {
  id: string;
  year: string;
  eraLabel: string;
  title: string;
  imageUrl: string;
  description: string;
}

export const FEATURED_ERAS: FeaturedEra[] = [
  {
    id: 'ancient-civilizations',
    year: '2560 BC',
    eraLabel: 'Ancient Civilizations',
    title: 'Great Pyramid of Giza Completed',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.22.38_AM_hwlxdl',
    description: 'The monumental construction of the Great Pyramid of Giza stood as the world\'s tallest man-made structure for over 3,800 years.'
  },
  {
    id: 'ancient-egypt',
    year: '1332 BC',
    eraLabel: 'Ancient Egypt',
    title: "Tutankhamun's Reign",
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.45.13_AM_rsd3op',
    description: 'The young Pharaoh Tutankhamun restored traditional worship during Egypt\'s New Kingdom, leaving behind iconic golden royal treasures.'
  },
  {
    id: 'classical-age',
    year: '300 BC',
    eraLabel: 'Classical Age',
    title: 'Hellenistic Era & Library of Alexandria',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.49.32_AM_tejxaf',
    description: 'A vibrant era of Mediterranean philosophy, science, and trade centered around the legendary Library of Alexandria.'
  },
  {
    id: 'roman-empire',
    year: '79 AD',
    eraLabel: 'Roman Empire',
    title: 'Eruption of Mount Vesuvius',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.55.43_AM_seda5e',
    description: 'The catastrophic eruption of Mount Vesuvius encased the bustling Roman cities of Pompeii and Herculaneum in volcanic ash.'
  },
  {
    id: 'age-of-exploration',
    year: '1492',
    eraLabel: 'Age of Exploration',
    title: 'Voyage of Columbus',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_10.59.31_AM_u1ikne',
    description: 'Transoceanic maritime expeditions connected the Afro-Eurasian and American continents, initiating global trade routes.'
  },
  {
    id: 'revolution-era',
    year: '1776',
    eraLabel: 'Revolution Era',
    title: 'American Declaration of Independence',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.03.35_AM_uzf36r',
    description: 'The adoption of the Declaration of Independence in Philadelphia established a modern constitutional republic.'
  },
  {
    id: 'industrial-age',
    year: '1869',
    eraLabel: 'Industrial Age',
    title: 'Opening of the Suez Canal, Egypt',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.08.35_AM_zduq67',
    description: 'Connecting the Mediterranean and Red Seas through Egypt, the opening of the Suez Canal transformed global maritime trade.'
  },
  {
    id: 'modern-discovery',
    year: '1922',
    eraLabel: 'Modern Discovery',
    title: "Discovery of Tutankhamun's Tomb",
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.24.02_AM_oipyoq',
    description: 'Howard Carter\'s excavation in Egypt\'s Valley of the Kings uncovered the intact royal tomb of Tutankhamun.'
  },
  {
    id: 'indias-independence',
    year: '1947',
    eraLabel: '20th Century',
    title: "India's Independence",
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.12.29_AM_i71xsq',
    description: 'India achieved independence from British rule on 15th August 1947, ushering in modern democratic self-governance.'
  },
  {
    id: 'space-age',
    year: '1969',
    eraLabel: 'Space Age',
    title: 'Moon Landing',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.15.01_AM_oxszns',
    description: 'Humanity achieved its first extraterrestrial footsteps as Apollo 11 landed on the lunar surface in the Sea of Tranquility.'
  },
  {
    id: 'modern-era',
    year: '2025',
    eraLabel: 'Modern Era',
    title: 'Present Day',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.24.01_AM_dszxqp',
    description: 'The contemporary digital era characterized by global interconnectivity, artificial intelligence, and technological innovation.'
  },
  {
    id: 'future-world',
    year: '2100',
    eraLabel: 'Speculative Future',
    title: 'Future World',
    imageUrl: 'https://res.cloudinary.com/q6ode89a/image/upload/f_auto,q_auto/WhatsApp_Image_2026-07-23_at_11.28.17_AM_u0rlvr',
    description: 'A 22nd-century skyline featuring bio-inspired architecture, atmospheric energy harvesters, and levitation networks.'
  }
];

interface TimelineExplorerProps {
  onEnterEra: (yearStr: string) => void;
}

export default function TimelineExplorer({ onEnterEra }: TimelineExplorerProps) {
  const [activeNav, setActiveNav] = useState<'home' | 'timeline' | 'guide' | 'saved'>('timeline');
  const [selectedIndex, setSelectedIndex] = useState<number>(8); // Default to 1947 India's Independence
  const [customYearInput, setCustomYearInput] = useState<string>('');
  const [savedEras, setSavedEras] = useState<string[]>(['1947', '1969']);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [showSavedModal, setShowSavedModal] = useState<boolean>(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const selectedEra = FEATURED_ERAS[selectedIndex];

  // Auto-scroll selected card into view in horizontal carousel
  React.useEffect(() => {
    if (carouselRef.current && carouselRef.current.children[selectedIndex]) {
      const activeEl = carouselRef.current.children[selectedIndex] as HTMLElement;
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [selectedIndex]);

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : FEATURED_ERAS.length - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev < FEATURED_ERAS.length - 1 ? prev + 1 : 0));
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customYearInput.trim()) {
      onEnterEra(customYearInput.trim());
    }
  };

  const toggleSaveCurrentEra = () => {
    if (savedEras.includes(selectedEra.year)) {
      setSavedEras(savedEras.filter((y) => y !== selectedEra.year));
    } else {
      setSavedEras([...savedEras, selectedEra.year]);
    }
  };

  return (
    <div className="min-h-screen py-8 sm:py-12 px-3 sm:px-6 flex items-center justify-center selection:bg-[#C9A45C]/30 selection:text-[#2B2420]">
      
      {/* Soft outer drop shadow page frame floating on a dark surface */}
      <div className="w-full max-w-[1100px] paper-texture bg-[#F7F3EA] rounded-[20px] sm:rounded-[24px] shadow-page-frame border border-[#E3DAC9] p-6 sm:p-10 flex flex-col justify-between">
        
        {/* ================= TOP NAVIGATION BAR ================= */}
        <header className="w-full border-b border-[#C9A45C] pb-5 mb-8">
          <div className="flex items-center justify-between gap-4 flex-wrap sm:flex-nowrap">
            
            {/* Left: Hourglass icon (dark charcoal) + "AI TIME PORTAL" wordmark in bold serif caps */}
            <div 
              onClick={() => setActiveNav('timeline')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-full bg-[#EAE2D2] border border-[#D5C9B3] flex items-center justify-center text-[#2B2420] group-hover:bg-[#C9A45C] group-hover:text-white transition-all shadow-sm">
                <Hourglass className="w-4.5 h-4.5 text-[#2B2420]" />
              </div>
              <span className="font-serif font-bold text-base sm:text-lg tracking-[0.15em] text-[#2B2420] uppercase">
                AI TIME PORTAL
              </span>
            </div>

            {/* Center-Right: Nav Links (Home, Timeline, AI Guide, Saved) */}
            <div className="flex items-center gap-2 sm:gap-6 font-sans text-xs sm:text-sm font-medium text-[#6B6157]">
              
              {/* Home */}
              <button
                onClick={() => setActiveNav('home')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeNav === 'home'
                    ? 'text-[#2B2420] font-semibold'
                    : 'text-[#6B6157] hover:text-[#2B2420]'
                }`}
              >
                <Home className="w-4 h-4 text-[#6B6157]" />
                <span className="hidden sm:inline">Home</span>
              </button>

              {/* Timeline (active / underlined in gold #C9A45C) */}
              <button
                onClick={() => setActiveNav('timeline')}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 transition-all cursor-pointer ${
                  activeNav === 'timeline'
                    ? 'text-[#2B2420] font-bold'
                    : 'text-[#6B6157] hover:text-[#2B2420]'
                }`}
              >
                <Compass className="w-4 h-4 text-[#6B6157]" />
                <span>Timeline</span>
                {activeNav === 'timeline' && (
                  <span className="absolute -bottom-[21px] left-0 right-0 h-[2.5px] bg-[#C9A45C]" />
                )}
              </button>

              {/* AI Guide */}
              <button
                onClick={() => {
                  setActiveNav('guide');
                  setShowGuideModal(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeNav === 'guide'
                    ? 'text-[#2B2420] font-semibold'
                    : 'text-[#6B6157] hover:text-[#2B2420]'
                }`}
              >
                <Sparkles className="w-4 h-4 text-[#6B6157]" />
                <span className="hidden sm:inline">AI Guide</span>
              </button>

              {/* Saved */}
              <button
                onClick={() => {
                  setActiveNav('saved');
                  setShowSavedModal(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeNav === 'saved'
                    ? 'text-[#2B2420] font-semibold'
                    : 'text-[#6B6157] hover:text-[#2B2420]'
                }`}
              >
                <Bookmark className="w-4 h-4 text-[#6B6157]" />
                <span className="hidden sm:inline">Saved</span>
                {savedEras.length > 0 && (
                  <span className="bg-[#C9A45C] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {savedEras.length}
                  </span>
                )}
              </button>
            </div>

            {/* Far Right: Circular Profile Photo Avatar */}
            <div className="flex items-center gap-2">
              <div 
                title="Archivist Profile"
                className="w-10 h-10 rounded-full bg-[#2B2420] text-[#F7F3EA] border-2 border-[#C9A45C] flex items-center justify-center font-serif text-xs font-bold shadow-sm cursor-pointer hover:scale-105 transition-all overflow-hidden"
              >
                <User className="w-5 h-5 text-[#F7F3EA]" />
              </div>
            </div>

          </div>
        </header>


        {/* ================= HERO HEADING ================= */}
        <section className="text-center my-6 space-y-3">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2B2420] tracking-tight leading-tight">
            Choose a Year to Begin Your Journey
          </h1>

          {/* Small decorative gold flourish/ornament divider */}
          <div className="flex items-center justify-center gap-3 py-2">
            <span className="h-[1px] w-16 bg-[#C9A45C]/60" />
            <div className="w-2.5 h-2.5 rotate-45 bg-[#C9A45C]" />
            <span className="h-[1px] w-16 bg-[#C9A45C]/60" />
          </div>

          {/* Custom Year Search Input bar */}
          <form 
            onSubmit={handleCustomSubmit} 
            className="pt-2 max-w-md mx-auto flex items-center gap-2 bg-[#F1ECE1] border border-[#E3DAC9] focus-within:border-[#2B2420] rounded-full p-1.5 pl-4 shadow-xs transition-all"
          >
            <Search className="w-4 h-4 text-[#6B6157] flex-shrink-0" />
            <input
              type="text"
              value={customYearInput}
              onChange={(e) => setCustomYearInput(e.target.value)}
              placeholder="Or enter any custom year (e.g. 1776, 300 BC)..."
              className="w-full bg-transparent text-xs text-[#2B2420] placeholder-[#8A8175] focus:outline-none font-sans"
            />
            <button
              type="submit"
              disabled={!customYearInput.trim()}
              className="bg-[#2B2420] hover:bg-[#3D3530] disabled:opacity-40 text-[#F7F3EA] text-xs font-medium px-4 py-2 rounded-full transition-all cursor-pointer flex-shrink-0"
            >
              Search
            </button>
          </form>
        </section>


        {/* ================= YEAR SELECTOR CAROUSEL ================= */}
        <section className="relative my-8 px-2 sm:px-12">
          
          {/* Left Circular Nav Arrow Button */}
          <button
            onClick={handlePrev}
            aria-label="Previous era"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#F7F3EA] hover:bg-[#EFEAE0] text-[#2B2420] flex items-center justify-center shadow-md transition-all hover:scale-105 cursor-pointer border border-[#E3DAC9]"
          >
            <ChevronLeft className="w-5 h-5 text-[#2B2420]" />
          </button>

          {/* Right Circular Nav Arrow Button */}
          <button
            onClick={handleNext}
            aria-label="Next era"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#F7F3EA] hover:bg-[#EFEAE0] text-[#2B2420] flex items-center justify-center shadow-md transition-all hover:scale-105 cursor-pointer border border-[#E3DAC9]"
          >
            <ChevronRight className="w-5 h-5 text-[#2B2420]" />
          </button>

          {/* Carousel Cards Track */}
          <div 
            ref={carouselRef}
            className="flex gap-3 sm:gap-4 items-end py-6 no-scrollbar overflow-x-auto min-h-[300px] scroll-smooth px-1"
          >
            {FEATURED_ERAS.map((era, index) => {
              const isActive = index === selectedIndex;

              return (
                <motion.div
                  key={era.id}
                  onClick={() => setSelectedIndex(index)}
                  layout
                  animate={{
                    scale: isActive ? 1.05 : 0.96,
                    y: isActive ? -10 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                  className={`group relative flex flex-col flex-shrink-0 w-[140px] sm:w-[165px] rounded-[16px] cursor-pointer transition-all duration-300 ${
                    isActive ? 'z-10' : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  {/* Card Container */}
                  <div 
                    className={`relative w-full h-[210px] sm:h-[230px] rounded-[16px] overflow-hidden transition-all duration-300 ${
                      isActive
                        ? 'border-4 border-[#2B2420] shadow-vintage-active ring-2 ring-[#C9A45C]/40'
                        : 'border border-[#E3DAC9] shadow-vintage-soft hover:border-[#C9A45C]'
                    }`}
                  >
                    {/* Full-bleed themed image */}
                    {(() => {
                      const config = getPreGeneratedImageConfig(era.year);
                      const primaryPath = config ? config.path : era.imageUrl;
                      const fallbackUrl = config ? config.defaultFallbackUrl : era.imageUrl;
                      return (
                        <img
                          src={primaryPath}
                          alt={era.eraLabel}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = fallbackUrl;
                          }}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      );
                    })()}

                    {/* Gradient overlay on image */}
                    <div className={`absolute inset-0 ${
                      isActive 
                        ? 'bg-gradient-to-t from-[#2B2420]/95 via-[#2B2420]/40 to-transparent' 
                        : 'bg-gradient-to-t from-black/40 via-transparent to-transparent'
                    }`} />

                    {/* Active card details displayed DIRECTLY over image */}
                    {isActive && (
                      <div className="absolute inset-x-0 bottom-0 p-3 text-center text-white flex flex-col justify-end items-center">
                        <span className="font-serif font-extrabold text-2xl sm:text-3xl text-white drop-shadow-md tracking-tight leading-none mb-1">
                          {era.year}
                        </span>
                        <span className="font-sans text-[11px] font-medium text-[#F7F3EA]/90 leading-tight">
                          {era.eraLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Below inactive image cards: Bold year in dark charcoal & era label in muted brown-gray */}
                  {!isActive && (
                    <div className="mt-2.5 text-center px-1">
                      <div className="font-sans font-bold text-xs sm:text-sm text-[#2B2420] tracking-tight">
                        {era.year}
                      </div>
                      <div className="text-[11px] text-[#6B6157] leading-tight line-clamp-1 mt-0.5">
                        {era.eraLabel}
                      </div>
                    </div>
                  )}

                  {/* Active Card spacer alignment block so height stays rhythmic */}
                  {isActive && (
                    <div className="mt-2.5 text-center px-1 opacity-0 pointer-events-none select-none">
                      <div className="font-sans font-bold text-xs">{era.year}</div>
                      <div className="text-[11px]">{era.eraLabel}</div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Carousel Navigation Indicator Dots */}
          <div className="flex items-center justify-center gap-1.5 mt-1">
            {FEATURED_ERAS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedIndex(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === selectedIndex ? 'w-6 bg-[#2B2420]' : 'w-1.5 bg-[#D8CEBC] hover:bg-[#C9A45C]'
                }`}
              />
            ))}
          </div>
        </section>


        {/* ================= INFO PANEL (BOTTOM SECTION) ================= */}
        <section className="my-6">
          <div className="bg-[#FBF8F2] border border-[#EBE5D8] p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-vintage-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all">
            
            {/* Left Side: "About this era" heading in dark charcoal serif, 2-3 lines description in muted warm brown-gray */}
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-[#EAE2D2] text-[#2B2420] text-[10px] font-mono font-bold uppercase rounded-full border border-[#C9A45C]/30">
                  {selectedEra.year} • {selectedEra.eraLabel}
                </span>
                <button 
                  onClick={toggleSaveCurrentEra}
                  className="text-xs text-[#6B6157] hover:text-[#2B2420] flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${savedEras.includes(selectedEra.year) ? 'fill-current text-[#C9A45C]' : ''}`} />
                  <span>{savedEras.includes(selectedEra.year) ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B2420]">
                About this era
              </h2>

              <p className="text-[#6B6157] text-sm sm:text-base leading-relaxed font-sans">
                {selectedEra.description}
              </p>
            </div>

            {/* Right Side: Solid dark charcoal/near-black pill button (#2B2420) "Enter This Era" in cream/white text */}
            <div className="w-full md:w-auto flex-shrink-0">
              <motion.button
                id="enter-this-era-btn"
                onClick={() => onEnterEra(selectedEra.year)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="w-full md:w-auto px-8 py-3.5 bg-[#2B2420] hover:bg-[#3D3530] text-[#F7F3EA] font-sans font-medium text-sm rounded-full shadow-md flex items-center justify-center gap-2.5 transition-all cursor-pointer group"
              >
                <span>Enter This Era</span>
                <ArrowRight className="w-4 h-4 text-[#F7F3EA] transition-transform group-hover:translate-x-1" />
              </motion.button>
            </div>

          </div>
        </section>


        {/* ================= AI GUIDE MODAL ================= */}
        <AnimatePresence>
          {showGuideModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#F7F3EA] border border-[#E3DAC9] p-6 sm:p-8 rounded-3xl max-w-lg w-full shadow-2xl relative text-[#2B2420]"
              >
                <button
                  onClick={() => setShowGuideModal(false)}
                  className="absolute top-4 right-4 text-[#6B6157] hover:text-[#2B2420] p-1 rounded-full cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-[#2B2420] text-[#C9A45C] flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl text-[#2B2420]">AI Temporal Guide</h3>
                    <p className="text-xs text-[#6B6157]">Sub-Space Neural Alignment System</p>
                  </div>
                </div>

                <div className="space-y-3 text-sm text-[#6B6157] leading-relaxed">
                  <p>
                    Welcome to the <strong>AI Time Portal</strong>. When you enter any year in history or the future:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#2B2420]">
                    <li><strong>AI Visual Reconstructions:</strong> Generates authentic historical visual scenes representing that exact era.</li>
                    <li><strong>Historical Figure Sub-Space Neural Links:</strong> Speak directly with historical leaders, thinkers, and scientists from that period.</li>
                    <li><strong>Neural Voice Engine:</strong> Realistic speech for immersive responses.</li>
                    <li><strong>Speech-to-Text Input:</strong> Speak your queries directly via the microphone.</li>
                  </ul>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setShowGuideModal(false)}
                    className="px-5 py-2.5 bg-[#2B2420] text-[#F7F3EA] text-xs font-medium rounded-full cursor-pointer"
                  >
                    Understood
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>


        {/* ================= SAVED ERAS MODAL ================= */}
        <AnimatePresence>
          {showSavedModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#F7F3EA] border border-[#E3DAC9] p-6 sm:p-8 rounded-3xl max-w-md w-full shadow-2xl relative text-[#2B2420]"
              >
                <button
                  onClick={() => setShowSavedModal(false)}
                  className="absolute top-4 right-4 text-[#6B6157] hover:text-[#2B2420] p-1 rounded-full cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-[#2B2420] text-[#C9A45C] flex items-center justify-center">
                    <Bookmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl text-[#2B2420]">Saved Eras</h3>
                    <p className="text-xs text-[#6B6157]">Bookmarked temporal coordinates</p>
                  </div>
                </div>

                {savedEras.length === 0 ? (
                  <p className="text-xs text-[#6B6157] italic py-4 text-center">
                    No saved eras yet. Click "Save" on any era to bookmark it.
                  </p>
                ) : (
                  <div className="space-y-2 py-2">
                    {savedEras.map((year) => {
                      const matchedEra = FEATURED_ERAS.find((e) => e.year === year);
                      return (
                        <div
                          key={year}
                          className="p-3 bg-[#FBF8F2] border border-[#EBE5D8] rounded-2xl flex items-center justify-between"
                        >
                          <div>
                            <div className="font-serif font-bold text-sm text-[#2B2420]">{year}</div>
                            <div className="text-xs text-[#6B6157]">{matchedEra ? matchedEra.eraLabel : 'Custom Coordinates'}</div>
                          </div>

                          <button
                            onClick={() => {
                              setShowSavedModal(false);
                              onEnterEra(year);
                            }}
                            className="px-3 py-1.5 bg-[#2B2420] text-[#F7F3EA] text-xs rounded-full cursor-pointer flex items-center gap-1"
                          >
                            <span>Enter</span>
                            <ArrowRight className="w-3 h-3 text-[#F7F3EA]" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setShowSavedModal(false)}
                    className="px-4 py-2 bg-[#EAE2D2] text-[#2B2420] text-xs font-medium rounded-full cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Footer copyright */}
        <footer className="w-full mt-6 pt-4 text-center text-[11px] text-[#8A8175] border-t border-[#E3DAC9]">
          AI TIME PORTAL © {new Date().getFullYear()} • Curated Historical & Futuristic Chrono-Explorer
        </footer>

      </div>
    </div>
  );
}

