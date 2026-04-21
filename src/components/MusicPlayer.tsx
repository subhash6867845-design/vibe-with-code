import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Activity } from 'lucide-react';
import { MUSIC_TRACKS } from '../constants';

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = MUSIC_TRACKS[currentTrackIndex];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch(e => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrackIndex]);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = isMuted;
  }, [isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % MUSIC_TRACKS.length);
  };
  
  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
  };
  
  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (audio && audio.duration) {
      setProgress((audio.currentTime / audio.duration) * 100);
    }
  };
  
  const handleEnded = () => {
    handleNext();
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-6 w-full relative z-10">
      <audio 
        ref={audioRef} 
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      {/* Playlist / Neural Audio Feed */}
      <div className="space-y-4">
        <h2 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Neural Audio Feed</h2>
        <div className="space-y-2">
           {MUSIC_TRACKS.map((track, i) => (
             <div 
               key={track.id}
               onClick={() => setCurrentTrackIndex(i)}
               className={`p-3 border-l-2 flex flex-col gap-1 cursor-pointer transition-colors ${
                 i === currentTrackIndex 
                   ? 'bg-cyan-500/10 border-cyan-400' 
                   : 'border-transparent hover:bg-slate-900 group'
               }`}
             >
                <div className="flex justify-between items-center">
                   <span className={`text-sm font-semibold ${
                     i === currentTrackIndex ? 'text-cyan-300' : 'text-slate-300 group-hover:text-cyan-400'
                   }`}>
                      0{i + 1}. {track.title}
                   </span>
                   {i === currentTrackIndex && isPlaying && (
                      <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                   )}
                </div>
                <span className={`text-[10px] font-mono ${
                  i === currentTrackIndex ? 'text-slate-400' : 'text-slate-500'
                }`}>
                   AI GEN // {track.artist.toUpperCase()}
                </span>
             </div>
           ))}
        </div>
      </div>

      {/* Mini Player Controls */}
      <div className="mt-auto p-4 border border-dashed border-cyan-500/30 rounded-lg flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-bold uppercase tracking-tighter text-slate-400">Current Oscilloscope</span>
          <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'}`}></div>
        </div>

        <div className="flex items-center gap-4">
           {/* Controls */}
           <div className="flex items-center gap-3">
             <button onClick={handlePrev} className="text-slate-500 hover:text-white cursor-pointer transition-colors">
                <SkipBack className="w-4 h-4" />
             </button>
             <button 
               onClick={togglePlay}
               className="w-10 h-10 rounded bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-500/50 transition-all cursor-pointer"
             >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-1" />}
             </button>
             <button onClick={handleNext} className="text-slate-500 hover:text-white cursor-pointer transition-colors">
                <SkipForward className="w-4 h-4" />
             </button>
           </div>
           
           <div className="flex-1 flex flex-col gap-1">
             <div className="flex justify-between text-[10px] font-mono text-slate-500 w-full">
                <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
                <span>{formatTime(audioRef.current?.duration || 0)}</span>
             </div>
             {/* Progress Bar */}
             <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden relative cursor-pointer group">
               <div 
                 className="h-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] transition-all duration-300 ease-linear" 
                 style={{ width: `${progress}%` }}
               />
               {/* Decorative bars showing playback if playing */}
               {isPlaying && (
                 <div className="absolute inset-0 flex items-end opacity-20 pointer-events-none mix-blend-screen">
                    <div className="flex-1 h-full bg-[linear-gradient(90deg,transparent_2px,rgba(34,211,238,0.5)_2px)] bg-[size:4px_100%]"></div>
                 </div>
               )}
             </div>
           </div>

           <button 
             onClick={() => setIsMuted(!isMuted)}
             className="text-slate-500 hover:text-cyan-400 transition-colors p-1 cursor-pointer"
           >
             {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
           </button>
        </div>
      </div>
    </div>
  );
}
