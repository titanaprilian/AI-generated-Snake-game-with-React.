import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Disc3 } from 'lucide-react';
import { TRACKS } from '../constants';

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [duration, setDuration] = useState('00:00');
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '00:00';
    const m = Math.floor(timeInSeconds / 60).toString().padStart(2, '0');
    const s = Math.floor(timeInSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(console.error);
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(isNaN(p) ? 0 : p);
      setCurrentTime(formatTime(audioRef.current.currentTime));
      setDuration(formatTime(audioRef.current.duration));
    }
  };

  const handleAudioEnded = () => {
    handleNext();
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = (Number(e.target.value) / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress(Number(e.target.value));
    }
  };

  return (
    <div className="flex w-full items-center justify-between gap-4">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleAudioEnded}
      />
      
      {/* Left: Track Info */}
      <div className="w-1/3 md:w-72 flex items-center gap-3">
        <div className={`w-12 h-12 border-2 border-[#00ffff] bg-black shadow-[0_0_10px_#00ffff] flex-shrink-0 flex items-center justify-center ${isPlaying ? 'animate-pulse' : ''}`}>
          <Disc3 className={`text-[#ff00ff] w-6 h-6 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '2s' }} />
        </div>
        <div className="overflow-hidden hidden sm:block">
          <div className="text-sm font-medium truncate text-white uppercase glitch-text" data-text={currentTrack.title}>{currentTrack.title}</div>
          <div className="text-xs text-[#00ffff] truncate tracking-widest uppercase">{currentTrack.artist}</div>
        </div>
      </div>

      {/* Center: Controls & Progress */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-md w-full gap-2">
        <div className="flex items-center gap-8">
          <button onClick={handlePrev} className="text-[#00ffff] hover:text-white transition-colors">
            <SkipBack className="w-6 h-6" fill="currentColor" />
          </button>
          <button 
            onClick={handlePlayPause} 
            className="w-14 h-14 bg-black text-[#ff00ff] border-2 border-[#ff00ff] flex items-center justify-center shadow-[0_0_15px_#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-colors"
          >
            {isPlaying ? <Pause className="w-8 h-8" fill="currentColor" /> : <Play className="w-8 h-8 ml-1" fill="currentColor" />}
          </button>
          <button onClick={handleNext} className="text-[#00ffff] hover:text-white transition-colors">
            <SkipForward className="w-6 h-6" fill="currentColor" />
          </button>
        </div>
        <div className="w-full flex items-center gap-4 hidden md:flex">
          <div className="text-xs text-[#ff00ff] w-10 text-right">{currentTime}</div>
          <div className="flex-1 h-2 bg-black border border-[#00ffff] relative group">
            <div className="absolute left-0 top-0 bottom-0 bg-[#00ffff] shadow-[0_0_10px_#00ffff]" style={{ width: `${progress}%` }}></div>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={handleProgressChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <div className="text-xs text-[#00ffff] w-10">{duration}</div>
        </div>
      </div>

      {/* Right: Volume */}
      <div className="w-1/3 md:w-72 flex justify-end items-center gap-4 shrink-0">
        <Volume2 className="w-5 h-5 text-[#ff00ff]" />
        <div className="w-24 h-2 bg-black border border-[#ff00ff] relative hidden sm:block">
          <div className="h-full bg-[#ff00ff] shadow-[0_0_10px_#ff00ff] pointer-events-none" style={{ width: `${volume * 100}%` }}></div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
