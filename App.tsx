import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { TemporalCoordinate, HistoricalFigure } from './types';
import TimelineExplorer from './components/TimelineExplorer';
import LoadingScreen from './components/LoadingScreen';
import DashboardScreen from './components/DashboardScreen';
import ChatModal from './components/ChatModal';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { getPreGeneratedImage } from './data/preGeneratedImages';

type ScreenType = 'explorer' | 'loading' | 'dashboard';

interface CacheEntry {
  data: TemporalCoordinate;
  sceneImage: string | null;
  avatarImages: Record<string, string>;
}

const temporalCache: Record<string, CacheEntry> = {};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('explorer');
  const [targetYear, setTargetYear] = useState('');
  const [timelineData, setTimelineData] = useState<TemporalCoordinate | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Parallel Image Generation State
  const [sceneImage, setSceneImage] = useState<string | null>(null);
  const [sceneImageLoading, setSceneImageLoading] = useState(false);
  const [avatarImages, setAvatarImages] = useState<Record<string, string>>({});
  const [avatarImagesLoading, setAvatarImagesLoading] = useState<Record<string, boolean>>({});

  // Active Chat Session Figure
  const [activeFigure, setActiveFigure] = useState<HistoricalFigure | null>(null);

  // Main Chrono-Scan Pipeline
  const handleSearchYear = async (yearStr: string) => {
    const cleanYear = yearStr.trim().toLowerCase();

    // Check cache first
    if (temporalCache[cleanYear]) {
      const cached = temporalCache[cleanYear];
      setTargetYear(yearStr);
      setTimelineData({
        ...cached.data,
        isCached: true
      });
      setSceneImage(cached.sceneImage);
      setAvatarImages(cached.avatarImages);
      setErrorMsg(null);
      setCurrentScreen('dashboard');
      return;
    }

    setTargetYear(yearStr);
    setCurrentScreen('loading');
    setErrorMsg(null);
    setTimelineData(null);
    setSceneImage(null);
    setAvatarImages({});

    const startTime = Date.now();

    try {
      // Step A: Fetch historical facts and snapshot via server API
      const response = await fetch('/api/time-travel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year: yearStr })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'The timeline remains locked — verify your coordinate settings.');
      }

      const data: TemporalCoordinate = await response.json();
      setTimelineData(data);

      // Initialize the cache entry for this year
      temporalCache[cleanYear] = {
        data,
        sceneImage: null,
        avatarImages: {}
      };

      // Ensure loading animation stays visible for at least 1.8 seconds for smooth transition
      const elapsed = Date.now() - startTime;
      const minDuration = 1800;
      if (elapsed < minDuration) {
        await new Promise((resolve) => setTimeout(resolve, minDuration - elapsed));
      }

      // Transition to Dashboard Screen
      setCurrentScreen('dashboard');

      // Step C: Launch Parallel Image Generation
      triggerParallelImageGeneration(data, cleanYear);

    } catch (err: any) {
      console.error('Temporal drive error:', err);
      const elapsed = Date.now() - startTime;
      if (elapsed < 1500) {
        await new Promise((resolve) => setTimeout(resolve, 1500 - elapsed));
      }
      setErrorMsg(err.message || 'Chronal synchronization error.');
      setCurrentScreen('explorer');
    }
  };

  // Helper: Trigger visual resolution for scene (or use pre-generated static image)
  const triggerParallelImageGeneration = async (data: TemporalCoordinate, cleanYear: string) => {
    // Check if searched year matches a pre-generated local image
    const preGenPath = getPreGeneratedImage(data.year) || getPreGeneratedImage(cleanYear);
    if (preGenPath) {
      setSceneImage(preGenPath);
      setSceneImageLoading(false);
      if (temporalCache[cleanYear]) {
        temporalCache[cleanYear].sceneImage = preGenPath;
      }
      return;
    }

    setSceneImageLoading(true);
    const scenePrompt = `a cinematic, painterly historical illustration of ${data.title}, set in ${data.location} during ${data.era} (${data.year}), realistic lighting, no text, no watermarks, no captions`;

    const scenePromise = fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        prompt: scenePrompt, 
        isAvatar: false,
        fallbackPrompt: `a beautiful painterly illustration of historical architecture and scenery of ${data.location} during ${data.era}, classic landscape oil painting, beautiful lighting, no text`
      })
    })
      .then((res) => res.json())
      .then((resData) => {
        setSceneImage(resData.url);
        setSceneImageLoading(false);
        if (temporalCache[cleanYear]) {
          temporalCache[cleanYear].sceneImage = resData.url;
        }
      })
      .catch((err) => {
        console.error('Scene image failed:', err);
        setSceneImageLoading(false);
      });

    await scenePromise;
  };

  // Return to timeline explorer
  const handleReset = () => {
    setCurrentScreen('explorer');
    setTimelineData(null);
    setTargetYear('');
    setErrorMsg(null);
    setSceneImage(null);
    setAvatarImages({});
  };

  return (
    <div className="relative min-h-screen">
      {/* Primary Container */}
      <main className="relative z-10 w-full min-h-screen flex flex-col justify-between">
        
        {/* Render Error Banner if present */}
        {errorMsg && (
          <div className="w-full max-w-2xl mx-auto px-4 pt-6">
            <div className="bg-white border border-[#DDD3C5] rounded-2xl p-5 flex items-start gap-4 shadow-museum-frame text-[#2C2C2C]">
              <ShieldAlert className="w-6 h-6 text-[#8B6B3D] flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-serif text-sm font-bold text-[#8B6B3D] uppercase tracking-wider mb-1">
                  Temporal Record Alignment Issue
                </h4>
                <p className="text-[#6B6157] text-xs leading-normal">
                  {errorMsg}
                </p>
                <button
                  onClick={() => handleSearchYear(targetYear)}
                  className="mt-3 flex items-center gap-1.5 text-xs font-mono text-[#8B6B3D] hover:text-[#2C2C2C] transition-colors uppercase border border-[#DDD3C5] px-3 py-1.5 rounded-lg hover:bg-[#E8DFD2] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Coordinate Lock</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Screen transition layer */}
        <div className="flex-1 w-full">
          {currentScreen === 'explorer' && (
            <TimelineExplorer onEnterEra={handleSearchYear} />
          )}

          {currentScreen === 'loading' && (
            <LoadingScreen targetYear={targetYear} />
          )}

          {currentScreen === 'dashboard' && timelineData && (
            <DashboardScreen
              data={timelineData}
              sceneImage={sceneImage}
              sceneImageLoading={sceneImageLoading}
              avatarImages={avatarImages}
              avatarImagesLoading={avatarImagesLoading}
              onReset={handleReset}
              onSelectFigure={(fig) => setActiveFigure(fig)}
            />
          )}
        </div>

        {/* Slide-out/Overlay Chat Modal Dialog */}
        <AnimatePresence>
          {activeFigure && timelineData && (
            <ChatModal
              figure={activeFigure}
              context={timelineData}
              avatarUrl={avatarImages[activeFigure.name]}
              onClose={() => setActiveFigure(null)}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

