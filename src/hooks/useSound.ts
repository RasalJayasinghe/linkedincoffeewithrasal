import { useState, useEffect, useCallback, useRef } from "react";

interface UseSoundOptions {
  volume?: number;
  loop?: boolean;
}

interface UseSoundReturn {
  play: () => void;
  stop: () => void;
  isPlaying: boolean;
}

export const useSound = (
  src: string,
  options: UseSoundOptions = {}
): UseSoundReturn => {
  const { volume = 1, loop = false } = options;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(src);
    audio.volume = volume;
    audio.loop = loop;
    audio.preload = "auto";
    
    audio.addEventListener("ended", () => setIsPlaying(false));
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener("ended", () => setIsPlaying(false));
    };
  }, [src, volume, loop]);

  const play = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {
        // Handle autoplay restrictions
      });
      setIsPlaying(true);
    }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }, []);

  return { play, stop, isPlaying };
};

// Hook to manage global mute state with localStorage
export const useSoundPreference = () => {
  const [isMuted, setIsMuted] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("coffee-sound-muted");
      return stored === "true";
    }
    return false;
  });

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const newValue = !prev;
      localStorage.setItem("coffee-sound-muted", String(newValue));
      return newValue;
    });
  }, []);

  return { isMuted, toggleMute };
};
