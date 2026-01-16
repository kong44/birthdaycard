
import React, { useState, useEffect } from 'react';
import { BirthdayCardData } from '../types';
import { decodeAudio } from '../services/geminiService';

interface Props {
  data: BirthdayCardData;
}

const BirthdayCard: React.FC<Props> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);

  const playVoice = async () => {
    if (!data.voiceUrl || isPlaying) return;
    
    try {
      setIsPlaying(true);
      const audioBuffer = await decodeAudio(data.voiceUrl);
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.onended = () => setIsPlaying(false);
      source.start();
      setAudioSource(source);
    } catch (err) {
      console.error("Audio playback error:", err);
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      if (audioSource) audioSource.stop();
    };
  }, [audioSource]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
      <div 
        className={`relative w-full max-w-sm h-[500px] transition-all duration-1000 transform-gpu cursor-pointer preserve-3d group ${isOpen ? 'rotate-y-180' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        style={{ perspective: '2000px' }}
      >
        {/* Front Face */}
        <div className={`absolute inset-0 w-full h-full rounded-2xl shadow-2xl backface-hidden flex flex-col items-center justify-center p-6 card-gradient overflow-hidden border-4 border-white z-20 ${isOpen ? 'pointer-events-none' : ''}`}>
          <div className="absolute top-4 left-4 text-white opacity-40 text-4xl">🎉</div>
          <div className="absolute bottom-4 right-4 text-white opacity-40 text-4xl">🎂</div>
          
          <div className="relative z-10 text-center">
            <h1 className="text-4xl font-bold text-white mb-2 fancy-font drop-shadow-md">
              Happy Birthday, {data.recipientName}!
            </h1>
            <p className="text-white/90 text-xl font-medium mb-6">You're {data.age} today!</p>
            
            {data.generatedImageUrl && (
              <img 
                src={data.generatedImageUrl} 
                alt="Birthday Illustration" 
                className="w-48 h-48 mx-auto rounded-full border-4 border-white shadow-xl object-cover mb-4"
              />
            )}
            
            <p className="text-white font-bold animate-bounce mt-4">Tap to Open Magic ✨</p>
          </div>
        </div>

        {/* Back Face (Inside the card) */}
        <div className={`absolute inset-0 w-full h-full bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center justify-center text-center backface-hidden transform rotate-y-180 border-4 border-pink-50 overflow-y-auto ${!isOpen ? 'pointer-events-none' : ''}`}>
          <h2 className="text-2xl font-bold text-pink-600 mb-4 fancy-font">From the Heart</h2>
          <div className="w-16 h-1 bg-pink-100 mb-6 rounded-full"></div>
          
          <p className="text-gray-700 text-lg leading-relaxed italic mb-8">
            "{data.generatedMessage}"
          </p>

          {data.voiceUrl && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                playVoice();
              }}
              className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold text-white transition shadow-md ${isPlaying ? 'bg-pink-300' : 'bg-pink-500 hover:bg-pink-600'}`}
            >
              <i className={`fa-solid ${isPlaying ? 'fa-volume-high animate-pulse' : 'fa-play'}`}></i>
              {isPlaying ? 'Listening...' : 'Hear the Wish'}
            </button>
          )}

          <div className="mt-8 flex gap-3">
             <span className="text-2xl">🎁</span>
             <span className="text-2xl">💖</span>
             <span className="text-2xl">✨</span>
          </div>
        </div>
      </div>

      <style>{`
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

export default BirthdayCard;
