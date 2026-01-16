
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
  const [copied, setCopied] = useState(false);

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

  const handleShare = () => {
    // We only share the text content to keep the URL short
    const shareData = {
      recipientName: data.recipientName,
      age: data.age,
      relationship: data.relationship,
      interests: data.interests,
      vibe: data.vibe,
      generatedMessage: data.generatedMessage
    };
    
    const encoded = btoa(encodeURIComponent(JSON.stringify(shareData)));
    const shareUrl = `${window.location.origin}${window.location.pathname}?card=${encoded}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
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
            
            {data.generatedImageUrl ? (
              <img 
                src={data.generatedImageUrl} 
                alt="Birthday Illustration" 
                className="w-48 h-48 mx-auto rounded-full border-4 border-white shadow-xl object-cover mb-4"
              />
            ) : (
              <div className="w-48 h-48 mx-auto rounded-full border-4 border-white shadow-xl bg-white/20 flex items-center justify-center mb-4">
                 <i className="fa-solid fa-gift text-5xl text-white"></i>
              </div>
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

          <div className="flex flex-col gap-3 w-full">
            {data.voiceUrl && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playVoice();
                }}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition shadow-md ${isPlaying ? 'bg-pink-300' : 'bg-pink-500 hover:bg-pink-600'}`}
              >
                <i className={`fa-solid ${isPlaying ? 'fa-volume-high animate-pulse' : 'fa-play'}`}></i>
                {isPlaying ? 'Listening...' : 'Hear the Wish'}
              </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleShare();
              }}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-pink-600 border-2 border-pink-100 hover:bg-pink-50 transition shadow-sm ${copied ? 'bg-green-50 border-green-200 text-green-600' : ''}`}
            >
              <i className={`fa-solid ${copied ? 'fa-check' : 'fa-share-nodes'}`}></i>
              {copied ? 'Link Copied!' : 'Copy Magic Link'}
            </button>
          </div>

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
