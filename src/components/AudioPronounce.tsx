import React, { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';

interface AudioPronounceProps {
  text: string;
  label?: string;
  compact?: boolean;
}

// Apple WebKit can hide the voice list for privacy. Its language-only path
// uses AVSpeechSynthesizer on device. Desktop-mode iPads identify as Macs.
function canUseAppleDefault(voices: SpeechSynthesisVoice[]) {
  return navigator.vendor === 'Apple Computer, Inc.' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) &&
    voices.every((voice) => voice.localService);
}

// All buttons share one synthesis queue. Only its current owner can cancel it.
let stopPlayback: (() => void) | undefined;

export const AudioPronounce: React.FC<AudioPronounceProps> = ({
  text,
  label = 'Listen',
  compact = false,
}) => {
  const [status, setStatus] = useState<'idle' | 'speaking' | 'unavailable'>('idle');
  const stopOwnPlayback = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    setStatus('idle');
    return () => stopOwnPlayback.current?.();
  }, [text]);

  if (typeof window === 'undefined' || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return null;

  const handleSpeak = () => {
    const synth = window.speechSynthesis;
    try {
      const voices = synth.getVoices();
      const english = voices.filter((voice) => voice.localService && /^en(?:[-_]|$)/i.test(voice.lang));
      const voice = english.find((entry) => /^en[-_]US$/i.test(entry.lang)) ?? english[0];
      if (!voice && !canUseAppleDefault(voices)) {
        setStatus('unavailable');
        return;
      }

      // Keep speak() in the original tap, even when voices haven't loaded.
      stopPlayback?.();
      if (synth.paused) synth.resume();
      const utterance = new SpeechSynthesisUtterance(text);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang ?? 'en-US';
      utterance.rate = 0.88;
      const finish = (reason: 'end' | 'error' | 'stop' | 'timeout') => {
        if (stopPlayback !== stop) return;
        stopPlayback = undefined;
        stopOwnPlayback.current = undefined;
        clearTimeout(timeout);
        setStatus(reason === 'error' || reason === 'timeout' ? 'unavailable' : 'idle');
        if (reason === 'stop' || reason === 'timeout') synth.cancel();
      };
      const stop = () => finish('stop');
      const timeout = window.setTimeout(() => finish('timeout'), 5000);
      stopPlayback = stop;
      stopOwnPlayback.current = stop;
      utterance.onend = () => finish('end');
      utterance.onerror = ({ error }) => finish(error === 'canceled' || error === 'interrupted' ? 'end' : 'error');
      setStatus('speaking');
      synth.speak(utterance);
    } catch {
      stopOwnPlayback.current?.();
      setStatus('unavailable');
    }
  };

  const unavailable = status === 'unavailable';
  const speaking = status === 'speaking';
  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={unavailable ? `Offline voice unavailable. Retry "${text}"` : `Pronounce "${text}"`}
      title={unavailable ? 'An offline English voice is unavailable' : `Pronounce "${text}"`}
      className={`inline-flex items-center gap-1.5 rounded-md border border-[#DFD8C8] bg-[#FAF8F2] text-[#1B2A4A] transition-colors hover:bg-[#EFE9DC] focus:outline-none focus:ring-2 focus:ring-[#1B2A4A]/30 ${
        compact ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm font-medium'
      } ${speaking ? 'border-[#1B2A4A] bg-[#E8E2D2]' : ''}`}
    >
      <Volume2 className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      {unavailable ? <span>Offline voice unavailable. Retry</span> : !compact && <span>{speaking ? 'Speaking…' : label}</span>}
    </button>
  );
};
