
import React, { useState, useEffect } from 'react';
import { AppState, BirthdayCardData, Memory } from './types';
import BirthdayForm from './components/BirthdayForm';
import BirthdayCard from './components/BirthdayCard';
import MemoryGallery from './components/MemoryGallery';
import { generateBirthdayMessage, generateBirthdayImage, generateBirthdayTTS } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('birthday_memories');
    return {
      view: 'setup',
      cardData: null,
      memories: saved ? JSON.parse(saved) : [],
      isGenerating: false,
    };
  });

  // Check for shared card in URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cardParam = params.get('card');
    if (cardParam) {
      try {
        const decoded = JSON.parse(decodeURIComponent(atob(cardParam)));
        setState(prev => ({
          ...prev,
          view: 'card',
          cardData: decoded
        }));
        
        // Optionally trigger asset regeneration if they were missing
        if (!decoded.voiceUrl || !decoded.generatedImageUrl) {
           handleRegenerateAssets(decoded);
        }
      } catch (err) {
        console.error("Failed to decode shared card:", err);
      }
    }
  }, []);

  const handleRegenerateAssets = async (data: BirthdayCardData) => {
    try {
      // Regenerate image and audio in the background for a better experience
      const imageUrl = await generateBirthdayImage(data.recipientName, data.interests);
      const ttsData = await generateBirthdayTTS(data.generatedMessage || "Happy Birthday!");
      
      setState(prev => ({
        ...prev,
        cardData: prev.cardData ? {
          ...prev.cardData,
          generatedImageUrl: imageUrl || undefined,
          voiceUrl: ttsData
        } : null
      }));
    } catch (err) {
      console.warn("Could not regenerate background assets for shared card", err);
    }
  };

  useEffect(() => {
    localStorage.setItem('birthday_memories', JSON.stringify(state.memories));
  }, [state.memories]);

  const handleGenerate = async (data: BirthdayCardData) => {
    setState(prev => ({ ...prev, isGenerating: true }));
    try {
      const message = await generateBirthdayMessage(
        data.recipientName,
        data.age,
        data.relationship,
        data.interests,
        data.vibe
      );
      
      const imageUrl = await generateBirthdayImage(data.recipientName, data.interests);
      const ttsData = await generateBirthdayTTS(message || "Happy Birthday!");

      setState(prev => ({
        ...prev,
        view: 'card',
        cardData: {
          ...data,
          generatedMessage: message,
          generatedImageUrl: imageUrl || undefined,
          voiceUrl: ttsData
        },
        isGenerating: false
      }));
    } catch (err) {
      console.error("Error generating card:", err);
      alert("Oops! The magic failed. Please try again.");
      setState(prev => ({ ...prev, isGenerating: false }));
    }
  };

  const addMemory = (memory: Memory) => {
    setState(prev => ({
      ...prev,
      memories: [memory, ...prev.memories]
    }));
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-lg border border-white/40 shadow-2xl rounded-full px-6 py-3 flex items-center gap-8 z-50">
        <button 
          onClick={() => setState(prev => ({ ...prev, view: 'setup' }))}
          className={`flex flex-col items-center gap-1 transition-all ${state.view === 'setup' ? 'text-pink-600 scale-110' : 'text-gray-400 hover:text-pink-400'}`}
        >
          <i className="fa-solid fa-wand-sparkles text-xl"></i>
          <span className="text-[10px] font-bold">Create</span>
        </button>
        <button 
          onClick={() => state.cardData && setState(prev => ({ ...prev, view: 'card' }))}
          disabled={!state.cardData}
          className={`flex flex-col items-center gap-1 transition-all ${!state.cardData ? 'opacity-30' : ''} ${state.view === 'card' ? 'text-pink-600 scale-110' : 'text-gray-400 hover:text-pink-400'}`}
        >
          <i className="fa-solid fa-cake-candles text-xl"></i>
          <span className="text-[10px] font-bold">Card</span>
        </button>
        <button 
          onClick={() => setState(prev => ({ ...prev, view: 'memories' }))}
          className={`flex flex-col items-center gap-1 transition-all ${state.view === 'memories' ? 'text-pink-600 scale-110' : 'text-gray-400 hover:text-pink-400'}`}
        >
          <i className="fa-solid fa-heart text-xl"></i>
          <span className="text-[10px] font-bold">Memories</span>
        </button>
      </nav>

      {/* Header */}
      <header className="p-8 text-center pt-12">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-400 fancy-font mb-2">
          Magic & Memories
        </h1>
        <p className="text-gray-500 text-sm">Where every birthday becomes legendary.</p>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 max-w-5xl">
        {state.view === 'setup' && (
          <div className="animate-fade-in">
            <BirthdayForm onGenerate={handleGenerate} isLoading={state.isGenerating} />
          </div>
        )}

        {state.view === 'card' && state.cardData && (
          <div className="animate-fade-in">
            <div className="flex justify-center mb-6">
              <span className="bg-pink-100 text-pink-600 px-4 py-1 rounded-full text-xs font-bold shadow-sm">
                Generated Just for You
              </span>
            </div>
            <BirthdayCard data={state.cardData} />
          </div>
        )}

        {state.view === 'memories' && (
          <div className="animate-fade-in">
            <MemoryGallery memories={state.memories} onAdd={addMemory} />
          </div>
        )}
      </main>

      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none opacity-20">
        <div className="absolute top-[10%] left-[10%] w-64 h-64 bg-pink-300 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[20%] right-[10%] w-80 h-80 bg-rose-200 rounded-full blur-[120px] animate-pulse delay-700"></div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
