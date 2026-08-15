import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HistoricalFigure, TemporalCoordinate, ChatMessage } from '../types';
import { X, Send, Radio, Volume2, VolumeX, Mic, MicOff } from 'lucide-react';
import { getFigureGradient, getInitials } from '../utils/avatar';

// Web Speech Recognition API detection
const SpeechRecognitionAPI =
  typeof window !== 'undefined'
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : null;

// Pre-selected diverse, high-quality Microsoft Edge neural voices split by gender
const MALE_VOICES = [
  'en-US-GuyNeural',
  'en-GB-RyanNeural',
  'en-US-DavisNeural',
  'en-US-AndrewNeural',
  'en-US-BrianNeural',
  'en-AU-WilliamNeural'
];

const FEMALE_VOICES = [
  'en-US-JennyNeural',
  'en-GB-SoniaNeural',
  'en-US-AriaNeural',
  'en-US-AnaNeural',
  'en-AU-NatashaNeural',
  'en-GB-LibbyNeural'
];

const ALL_VOICES = [...MALE_VOICES, ...FEMALE_VOICES];

// Deterministically assign a voice index based on gender and name hash
const getDeterministicVoiceId = (
  figureName: string,
  figureGender?: 'male' | 'female' | 'unknown',
  figureRole?: string
): string => {
  const nameStr = figureName || 'HistoricalFigure';
  let hash = 0;
  for (let i = 0; i < nameStr.length; i++) {
    hash = nameStr.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Infer gender if missing or unknown
  let gender = figureGender;
  if (!gender || gender === 'unknown') {
    const nameLower = nameStr.toLowerCase();
    const roleLower = (figureRole || '').toLowerCase();
    const femaleKw = [
      'queen', 'empress', 'lady', 'mrs', 'miss', 'ms', 'princess', 'duchess', 
      'heroine', 'woman', 'actress', 'spinster', 'mother', 'daughter', 'sister',
      'cleopatra', 'marie', 'tubman', 'hamilton', 'curie', 'roosevelt', 'hypatia',
      'joan', 'isabella', 'wollstonecraft', 'lovelace', 'hopper', 'anthony', 'nightingale', 'keller'
    ];
    const maleKw = [
      'king', 'emperor', 'lord', 'mr', 'prince', 'duke', 'sir', 'father', 'son', 
      'brother', 'pharaoh', 'general', 'commander', 'president', 'statesman',
      'caesar', 'brutus', 'antony', 'lincoln', 'grant', 'lee', 'armstrong',
      'aldrin', 'nixon', 'churchill', 'truman', 'einstein', 'columbus', 'da vinci',
      'torquemada', 'socrates', 'plato', 'cicero', 'charlemagne', 'newton', 'galileo',
      'shakespeare', 'edison', 'tesla', 'darwin', 'turing', 'jobs', 'gates', 'musk'
    ];
    if (femaleKw.some(kw => nameLower.includes(kw) || roleLower.includes(kw))) {
      gender = 'female';
    } else if (maleKw.some(kw => nameLower.includes(kw) || roleLower.includes(kw))) {
      gender = 'male';
    }
  }

  let voiceList = ALL_VOICES;
  if (gender === 'female') {
    voiceList = FEMALE_VOICES;
  } else if (gender === 'male') {
    voiceList = MALE_VOICES;
  }

  const index = Math.abs(hash) % voiceList.length;
  const selectedVoice = voiceList[index];

  // Guaranteed safeguard: Never return undefined or empty string
  return selectedVoice || MALE_VOICES[0];
};

interface ChatModalProps {
  figure: HistoricalFigure | null;
  context: TemporalCoordinate;
  avatarUrl: string;
  onClose: () => void;
}

function getWarmInitialGreeting(figureName: string, figureRole: string, year: string): string {
  const name = figureName.trim();
  const role = figureRole.trim();
  const yr = year.trim();

  const lowerName = name.toLowerCase();
  
  if (lowerName.includes('tutankhamun') || lowerName.includes('pharaoh')) {
    return `Greetings. I am ${name}, Pharaoh of Egypt in the year ${yr}. Welcome to my court—what brings you to speak with me today?`;
  }
  if (lowerName.includes('cleopatra')) {
    return `Welcome. I am ${name}, Queen of Egypt in ${yr}. What brings you before me today?`;
  }
  if (lowerName.includes('gandhi')) {
    return `Greetings, my friend. I am ${name}, working alongside my fellow citizens in ${yr}. What thoughts bring us together today?`;
  }
  if (lowerName.includes('armstrong') || lowerName.includes('astronaut')) {
    return `Hello there! I'm ${name}, serving as ${role} here in ${yr}. What questions do you have about our journey?`;
  }
  if (lowerName.includes('washington') || lowerName.includes('jefferson') || lowerName.includes('franklin')) {
    return `Greetings. I am ${name}, serving as ${role} in ${yr}. What brings you to confer with me today?`;
  }
  if (lowerName.includes('hypatia') || lowerName.includes('ptolemy') || lowerName.includes('euclid')) {
    return `Welcome to Alexandria! I am ${name}, ${role} in the year ${yr}. What inquiries do you bring to our halls of learning?`;
  }

  // Deterministic variety based on figure name string
  const charSum = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const variantIndex = charSum % 4;

  switch (variantIndex) {
    case 0:
      return `Greetings, traveler. I am ${name} — ${role} in the year ${yr}. It is a pleasure to meet you; what brings you to speak with me today?`;
    case 1:
      return `Welcome! I am ${name}, serving as ${role} here in ${yr}. What thoughts or questions bring you to seek my perspective?`;
    case 2:
      return `Hello, my friend. I am ${name}, ${role} in ${yr}. I am glad to share this moment with you—what would you like to discuss?`;
    case 3:
    default:
      return `Greetings. I am ${name} — ${role} in the year ${yr}. What brings your journey to me today?`;
  }
}

export default function ChatModal({ figure, context, onClose }: ChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messageEndRef = useRef<HTMLDivElement>(null);
  const lastSpokenMessageIdRef = useRef<string | null>(null);

  // Microsoft Edge Text-to-Speech & HTML5 Audio States
  const hasSpeechSupport = true; // Universally supported via HTML5 Audio API
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  const [isMuted, setIsMuted] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('chat_auto_speak_muted');
      return saved === 'true'; // Default is false (unmuted)
    }
    return false;
  });

  // Voice Input (Speech-to-Text) States
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const toggleListening = () => {
    if (!SpeechRecognitionAPI) {
      setMicError('Speech recognition is not supported in this browser.');
      setTimeout(() => setMicError(null), 4000);
      return;
    }

    if (isListening) {
      stopListening();
    } else {
      try {
        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
          setMicError(null);
        };

        recognition.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          if (transcript) {
            setInputValue(transcript);
          }
        };

        recognition.onerror = (event: any) => {
          console.error('[SpeechRecognition Error]', event.error);
          setIsListening(false);
          if (event.error === 'not-allowed' || event.error === 'permission-denied') {
            setMicError('Microphone access denied');
          } else if (event.error !== 'no-speech') {
            setMicError(`Speech input error: ${event.error}`);
          }
          setTimeout(() => setMicError(null), 4000);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err: any) {
        console.error('Failed to start speech recognition:', err);
        setIsListening(false);
        setMicError('Microphone access error');
        setTimeout(() => setMicError(null), 4000);
      }
    }
  };

  // Stop active speech / playback and clean up audio instances
  const stopActiveSpeech = () => {
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.src = '';
      } catch (err) {
        console.warn('Error pausing active audio:', err);
      }
      activeAudioRef.current = null;
    }
    setIsSpeaking(false);
    setIsTtsLoading(false);
    setSpeakingMessageId(null);
  };

  // Clean up speech and listening on unmount
  useEffect(() => {
    return () => {
      stopActiveSpeech();
      stopListening();
    };
  }, []);

  // Initialize dialogue with greeting
  useEffect(() => {
    if (!figure) return;
    
    // Dynamic intro greeting line
    setMessages([
      {
        id: 'initial',
        sender: 'figure',
        text: getWarmInitialGreeting(figure.name, figure.role, context.year),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [figure, context]);

  // Scroll to bottom when messages list changes or typing state changes
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Clean up asterisks (*) from text for cleaner spoken audio
  const cleanTextForSpeech = (text: string) => {
    return text.replace(/\*/g, '').trim();
  };

  // Automatically speak incoming messages from the historical figure using Microsoft Edge TTS proxy on the server
  useEffect(() => {
    if (!figure || messages.length === 0 || isMuted) return;

    const lastMsg = messages[messages.length - 1];
    if (lastMsg.sender === 'figure' && lastMsg.id !== lastSpokenMessageIdRef.current) {
      lastSpokenMessageIdRef.current = lastMsg.id;

      // Stop any active speech before starting a new one
      stopActiveSpeech();

      const cleanedText = cleanTextForSpeech(lastMsg.text);
      const voiceId = getDeterministicVoiceId(figure.name, figure.gender, figure.role);

      const fetchAndPlaySpeech = async () => {
        setIsTtsLoading(true);
        setSpeakingMessageId(lastMsg.id);

        try {
          console.log(`[TTS Client] Requesting speech for figure "${figure.name}" (${figure.gender || 'unspecified'}) using Voice ID: "${voiceId}". Snippet: "${cleanedText.substring(0, 40)}..."`);
          
          let response: Response | null = null;
          let attempts = 0;
          let lastErr: any = null;

          while (attempts < 2) {
            attempts++;
            try {
              if (attempts > 1) {
                console.warn(`[TTS Client Retry] Retrying TTS request for "${figure.name}" (attempt ${attempts}/2)...`);
              }
              response = await fetch('/api/text-to-speech', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: cleanedText, voiceId })
              });

              if (response.ok) {
                break;
              } else {
                let errBody = '';
                try { errBody = await response.text(); } catch (_) {}
                console.error(`[TTS Client Error] Attempt ${attempts} failed with status ${response.status} (${response.statusText}). Body details:`, errBody);
                lastErr = new Error(`TTS server endpoint failed with status ${response.status}. Details: ${errBody}`);
              }
            } catch (fetchErr) {
              console.error(`[TTS Client Error] Attempt ${attempts} network/fetch exception:`, fetchErr);
              lastErr = fetchErr;
            }
          }

          if (!response || !response.ok) {
            throw lastErr || new Error('TTS request failed after retry.');
          }

          const contentType = response.headers.get('Content-Type');
          console.log(`[TTS Client] HTTP response status: ${response.status}. Content-Type header: "${contentType}"`);

          const blob = await response.blob();
          console.log(`[TTS Client] Received speech audio blob. Size: ${blob.size} bytes. MIME Type: "${blob.type}"`);

          if (blob.size === 0) {
            console.error('[TTS Client Error] Received empty audio blob (0 bytes) from server.');
            throw new Error('Received an empty 0-byte audio stream from server.');
          }

          const audioUrl = URL.createObjectURL(blob);

          // If the user muted or sent a new message while fetching, cancel immediately
          if (isMuted || lastSpokenMessageIdRef.current !== lastMsg.id) {
            console.log('[TTS Client] Audio generation finished but discarded (muted or new message active).');
            URL.revokeObjectURL(audioUrl);
            return;
          }

          const audio = new Audio(audioUrl);
          activeAudioRef.current = audio;

          audio.onplay = () => {
            console.log('[TTS Client] Audio play event fired successfully. Media is playing.');
            setIsSpeaking(true);
            setIsTtsLoading(false);
          };

          audio.onended = () => {
            console.log('[TTS Client] Audio playback finished.');
            setIsSpeaking(false);
            setSpeakingMessageId(null);
            URL.revokeObjectURL(audioUrl);
            activeAudioRef.current = null;
          };

          audio.onerror = (e) => {
            const errObj = audio.error;
            console.error('[TTS Player Error] HTML5 Audio element failed to play:', e, {
              code: errObj?.code,
              message: errObj?.message,
              src: audio.src
            });
            setIsSpeaking(false);
            setSpeakingMessageId(null);
            setIsTtsLoading(false);
            URL.revokeObjectURL(audioUrl);
            activeAudioRef.current = null;
          };

          try {
            console.log('[TTS Client] Initiating audio.play()...');
            await audio.play();
          } catch (playErr: any) {
            console.error('[TTS Player Error] audio.play() Promise rejected! This is likely a browser Autoplay Restriction.', playErr, {
              name: playErr?.name,
              message: playErr?.message,
              code: playErr?.code
            });
            setIsSpeaking(false);
            setSpeakingMessageId(null);
            setIsTtsLoading(false);
            URL.revokeObjectURL(audioUrl);
            activeAudioRef.current = null;
          }
        } catch (err) {
          console.error('[TTS Client Error] Comprehensive Microsoft Edge TTS speech generation/playback failed for figure:', figure.name, err);
          setIsSpeaking(false);
          setSpeakingMessageId(null);
          setIsTtsLoading(false);
        }
      };

      fetchAndPlaySpeech();
    }
  }, [messages, isMuted, figure]);

  if (!figure) return null;

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      localStorage.setItem('chat_auto_speak_muted', String(next));
      if (next) {
        stopActiveSpeech();
      }
      return next;
    });
  };

  const handleClose = () => {
    stopActiveSpeech();
    stopListening();
    onClose();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    // Immediately stop active speech and listening when user sends a new message
    stopActiveSpeech();
    stopListening();

    const userText = inputValue.trim();
    setInputValue('');

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          figure,
          context,
          messages: [...messages, newMsg]
        })
      });

      if (!response.ok) {
        throw new Error('Chronal transmission failed');
      }

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'figure',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      console.error('Error during chat submission:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'figure',
          text: `*The tachyon signal distorts. ${figure.name}'s visage flickers and is drowned in cosmic static.* "Static... I cannot... hear your query... the chronal link is unstable!"`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // 3 Smart suggested question starters contextualized by Figure & Year context
  const inquiryStarters = [
    `What is the greatest challenge you face in ${context.year}?`,
    `How does your role as ${figure.role} influence your decisions?`,
    `What is the general mood of the people around you right now?`
  ];

  return (
    <div id="chat-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-[#2C2C2C]/60 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-4xl h-[85vh] flex flex-col bg-white border border-[#DDD3C5] rounded-2xl overflow-hidden shadow-museum-frame"
      >
        {/* Header section with figure info and status */}
        <div className="flex items-center justify-between p-4 bg-[#FAF8F3] border-b border-[#DDD3C5] relative">
          <div className="flex items-center gap-3">
            {/* Initials avatar circle with gradient */}
            <div className={`relative w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center border transition-all duration-300 bg-[#2C2C2C] text-[#FAF8F3] ${
              isSpeaking 
                ? 'border-[#8B6B3D] ring-2 ring-[#8B6B3D]/30 shadow-md' 
                : isTtsLoading
                ? 'border-[#8B6B3D]/50 animate-pulse ring-2 ring-[#8B6B3D]/10'
                : 'border-[#C9A45C]'
            }`}>
              <span className="font-serif font-bold text-sm tracking-wider">
                {getInitials(figure.name)}
              </span>
              <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${figure.status === 'online' ? 'bg-[#8B6B3D]' : 'bg-[#6B6157]'}`}></span>
              
              {/* Dynamic waveform or spinner visualizer overlay inside avatar */}
              {isTtsLoading && (
                <div className="absolute inset-0 bg-[#2C2C2C]/80 rounded-full backdrop-blur-[0.5px] flex items-center justify-center">
                  <span className="w-5 h-5 border-2 border-[#FAF8F3] border-t-transparent rounded-full animate-spin"></span>
                </div>
              )}
              {isSpeaking && !isTtsLoading && (
                <div className="absolute inset-0 bg-[#2C2C2C]/70 rounded-full backdrop-blur-[0.5px] flex items-center justify-center gap-[2px]">
                  <span className="w-1 h-3 bg-[#FAF8F3] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 h-5 bg-[#C9A45C] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1 h-3 bg-[#FAF8F3] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              )}
            </div>
            
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-extrabold text-base text-[#2C2C2C] truncate">{figure.name}</h3>
                <span className="px-2.5 py-0.5 bg-[#E8DFD2] border border-[#DDD3C5] rounded-full text-[10px] font-mono text-[#8B6B3D] font-bold">
                  {context.year}
                </span>
              </div>
              <p className="text-xs text-[#6B6157] truncate font-sans italic">{figure.role}</p>
            </div>
          </div>

          {/* Connection Status & voice controls */}
          <div className="flex items-center gap-3 font-mono text-xs">
            {hasSpeechSupport && (
              <button
                id="voice-mute-toggle"
                onClick={toggleMute}
                title={isMuted ? "Unmute auto-speak" : "Mute auto-speak"}
                className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider ${
                  isMuted 
                    ? 'text-[#6B6157] hover:text-[#2C2C2C] bg-white border-[#DDD3C5]' 
                    : 'text-[#8B6B3D] bg-[#E8DFD2]/60 border-[#8B6B3D]/30'
                }`}
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-[#6B6157]" />
                    <span className="hidden sm:inline">VOICE OFF</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-[#8B6B3D]" />
                    <span className="hidden sm:inline text-[#8B6B3D]">VOICE ON</span>
                  </>
                )}
              </button>
            )}

            {/* Connection Status Label */}
            <div className="hidden md:flex items-center gap-1.5 text-[#8B6B3D] border border-[#DDD3C5] px-2.5 py-1 bg-white rounded-lg text-[10px] font-mono font-bold">
              <Radio className="w-3.5 h-3.5 animate-pulse text-[#8B6B3D]" />
              <span>LINK ACTIVE</span>
            </div>
            
            <button
              id="close-chat-btn"
              onClick={handleClose}
              className="p-1.5 hover:bg-[#E8DFD2] rounded-lg text-[#6B6157] hover:text-[#2C2C2C] transition-colors cursor-pointer border border-transparent"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Message Log Thread (scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F5EFE6] scrollbar-thin">
          <AnimatePresence initial={false}>
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed relative ${
                      isUser
                        ? 'bg-[#2C2C2C] text-[#FAF8F3] rounded-tr-none shadow-sm'
                        : 'bg-white text-[#2C2C2C] rounded-tl-none border border-[#DDD3C5] shadow-xs'
                    }`}
                  >
                    {!isUser && speakingMessageId === m.id && (
                      <div className="absolute -top-2.5 -right-2 bg-[#2C2C2C] border border-[#C9A45C] px-2 py-0.5 rounded-md text-[9px] text-[#FAF8F3] font-mono flex items-center gap-1.5 shadow-xs animate-pulse">
                        {isTtsLoading ? (
                          <>
                            <span className="w-1.5 h-1.5 bg-[#C9A45C] rounded-full animate-ping"></span>
                            <span>AUDIO LOADING...</span>
                          </>
                        ) : (
                          <>
                            <span className="flex gap-[1.5px] items-center h-2">
                              <span className="w-[1.5px] h-1.5 bg-[#C9A45C] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                              <span className="w-[1.5px] h-2.5 bg-[#C9A45C] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                              <span className="w-[1.5px] h-1.5 bg-[#C9A45C] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </span>
                            <span>SPEAKING</span>
                          </>
                        )}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    <span className={`block text-[9px] font-mono mt-1 text-right ${isUser ? 'text-[#DDD3C5]' : 'text-[#6B6157]'}`}>
                      {m.timestamp}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Typing simulation feedback */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-white text-[#6B6157] rounded-2xl rounded-tl-none px-4 py-3 border border-[#DDD3C5] flex items-center space-x-1.5 text-xs font-sans">
                <span className="font-serif italic text-[#8B6B3D]">Formulating response...</span>
                <span className="w-1.5 h-1.5 bg-[#8B6B3D] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-[#8B6B3D] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-[#8B6B3D] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </motion.div>
          )}

          <div ref={messageEndRef} />
        </div>

        {/* Suggestion Starter Chips Panel */}
        <div className="p-3 border-t border-[#DDD3C5] bg-[#FAF8F3] space-y-1.5">
          <div className="text-[10px] font-mono text-[#8B6B3D] font-bold uppercase tracking-wider">
            SUGGESTED INQUIRIES
          </div>
          <div className="flex flex-wrap gap-2">
            {inquiryStarters.map((starter, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setInputValue(starter)}
                className="text-xs text-[#2C2C2C] bg-white hover:bg-[#E8DFD2] border border-[#DDD3C5] hover:border-[#8B6B3D] px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer text-left font-sans shadow-xs"
              >
                {starter}
              </button>
            ))}
          </div>
        </div>

        {/* Input area at the bottom */}
        <div className="p-4 bg-white border-t border-[#DDD3C5]">
          {micError && (
            <div className="mb-2.5 px-3 py-1.5 bg-[#FAF8F3] border border-[#8B6B3D]/40 rounded-lg text-xs text-[#2C2C2C] font-sans flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#8B6B3D]"></span>
                <span>{micError}</span>
              </div>
              <button 
                type="button"
                onClick={() => setMicError(null)}
                className="text-[#8B6B3D] hover:text-[#2C2C2C] text-[10px] uppercase font-bold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
          {isListening && !micError && (
            <div className="mb-2.5 px-3 py-1.5 bg-[#E8DFD2] border border-[#8B6B3D] rounded-lg text-xs text-[#2C2C2C] font-sans flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#8B6B3D] animate-ping"></span>
                <span className="font-medium">Listening... Speak clearly</span>
              </div>
              <span className="text-[10px] text-[#6B6157] uppercase font-mono">Tap mic to finish</span>
            </div>
          )}

          <form onSubmit={handleSendMessage} className="flex gap-2.5 items-center">
            <input
              id="chat-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isListening ? "Listening..." : `Ask ${figure.name} anything...`}
              disabled={isTyping}
              className="flex-1 bg-[#FAF8F3] border border-[#DDD3C5] focus:border-[#8B6B3D] rounded-xl px-4 py-3 text-sm text-[#2C2C2C] placeholder-[#6B6157]/60 focus:outline-none transition-colors disabled:opacity-50"
            />

            {SpeechRecognitionAPI && (
              <button
                id="mic-input-btn"
                type="button"
                onClick={toggleListening}
                disabled={isTyping}
                title={isListening ? "Stop listening" : "Speak message (Voice Input)"}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer flex-shrink-0 border ${
                  isListening
                    ? 'bg-[#E8DFD2] text-[#8B6B3D] border-[#8B6B3D] animate-pulse'
                    : 'bg-[#FAF8F3] hover:bg-[#E8DFD2] text-[#2C2C2C] border-[#DDD3C5]'
                } disabled:opacity-40`}
              >
                {isListening ? (
                  <div className="relative flex items-center justify-center">
                    <Mic className="w-5 h-5 text-[#8B6B3D]" />
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#8B6B3D] animate-ping" />
                  </div>
                ) : (
                  <Mic className="w-5 h-5 text-[#2C2C2C]" />
                )}
              </button>
            )}

            <button
              id="send-message-btn"
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="w-11 h-11 rounded-full bg-[#2C2C2C] hover:bg-[#8B6B3D] text-[#FAF8F3] flex items-center justify-center transition-all disabled:opacity-40 cursor-pointer shadow-sm flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-2 text-[10px] font-sans text-[#6B6157] text-center">
            Historical dialog session synchronized with authenticated archival records.
          </div>
        </div>
      </motion.div>
    </div>
  );
}
