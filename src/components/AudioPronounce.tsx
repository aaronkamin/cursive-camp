import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';

interface AudioPronounceProps {
  text: string;
  label?: string;
  compact?: boolean;
}

export const AudioPronounce: React.FC<AudioPronounceProps> = ({
  text,
  label = 'Listen',
  compact = false,
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  if (!supported) return null;

  const handleSpeak = () => {
    try {
      const localVoices = window.speechSynthesis.getVoices().filter((voice) =>
        voice.localService && voice.lang.startsWith('en'));
      const voice = localVoices.find((entry) => entry.lang === 'en-US') ?? localVoices[0];
      if (!voice) {
        setUnavailable(true);
        return;
      }
      setUnavailable(false);
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.88;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={`Pronounce "${text}"`}
      title={unavailable ? 'An offline English voice is unavailable' : `Pronounce "${text}"`}
      className={`inline-flex items-center gap-1.5 rounded-md border border-[#DFD8C8] bg-[#FAF8F2] text-[#1B2A4A] transition-colors hover:bg-[#EFE9DC] focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/30 ${
        compact ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm font-medium'
      } ${speaking ? 'border-[#1B2A4A] bg-[#E8E2D2]' : ''}`}
    >
      <Volume2 className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      {unavailable ? <span>No offline voice available</span> : !compact && <span>{speaking ? 'Speaking…' : label}</span>}
    </button>
  );
};
