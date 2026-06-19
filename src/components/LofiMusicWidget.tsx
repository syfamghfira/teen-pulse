import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Disc, 
  Radio, 
  Clock, 
  Heart,
  ListCollapse,
  Music,
  Moon,
  Repeat
} from 'lucide-react';
import { playClickSound, playSparkleSound } from '../utils/audio';

interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  durationText: string;
  durationSeconds: number;
  audioUrl: string;
  coverUrl: string;
  tag: string;
  category: 'Study' | 'Chill' | 'Focus';
  previewUrl?: string;
}

const SPOTIFY_PLAYLIST: Track[] = [
  {
    id: 1,
    title: "Espresso ☕✨",
    artist: "Sabrina Carpenter",
    album: "Short n' Sweet",
    durationText: "3:20",
    durationSeconds: 200,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop&q=60",
    tag: "Trending #1",
    category: 'Chill'
  },
  {
    id: 2,
    title: "Birds of a Feather 🐦💚",
    artist: "Billie Eilish",
    album: "HIT ME HARD AND SOFT",
    durationText: "3:30",
    durationSeconds: 210,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150&auto=format&fit=crop&q=60",
    tag: "Viral Top Hits",
    category: 'Chill'
  },
  {
    id: 3,
    title: "Fortnight 🌌✍️",
    artist: "Taylor Swift ft. Post Malone",
    album: "THE TORTURED POETS DEPARTMENT",
    durationText: "3:48",
    durationSeconds: 228,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&auto=format&fit=crop&q=60",
    tag: "Aesthetic Study",
    category: 'Study'
  },
  {
    id: 4,
    title: "Die With A Smile 🎸❤️",
    artist: "Bruno Mars & Lady Gaga",
    album: "Single of the Year",
    durationText: "4:11",
    durationSeconds: 251,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=150&auto=format&fit=crop&q=60",
    tag: "Collab Legend",
    category: 'Chill'
  },
  {
    id: 5,
    title: "Cruel Summer ☀️🕶️",
    artist: "Taylor Swift",
    album: "Lover",
    durationText: "3:35",
    durationSeconds: 215,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    coverUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150&auto=format&fit=crop&q=60",
    tag: "Global Classic",
    category: 'Focus'
  },
  {
    id: 6,
    title: "Please Please Please 🥺💞",
    artist: "Sabrina Carpenter",
    album: "Short n' Sweet",
    durationText: "3:06",
    durationSeconds: 186,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    coverUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=150&auto=format&fit=crop&q=60",
    tag: "Late Night Loop",
    category: 'Study'
  },
  {
    id: 7,
    title: "Beautiful Things 🎸🌟",
    artist: "Benson Boone",
    album: "Fireworks & Rollerblades",
    durationText: "3:00",
    durationSeconds: 180,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    coverUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=150&auto=format&fit=crop&q=60",
    tag: "Epic Anthem",
    category: 'Focus'
  },
  {
    id: 8,
    title: "Lose Control 🌊💔",
    artist: "Teddy Swims",
    album: "I've Tried Everything",
    durationText: "3:30",
    durationSeconds: 210,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    coverUrl: "https://images.unsplash.com/photo-1446057032654-9d8885db76c6?w=150&auto=format&fit=crop&q=60",
    tag: "Soul Sensation",
    category: 'Focus'
  },
  {
    id: 9,
    title: "Too Sweet 🍷",
    artist: "Hozier",
    album: "Unreal Unearth",
    durationText: "4:11",
    durationSeconds: 251,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150&auto=format&fit=crop&q=60",
    tag: "Blues Rocker",
    category: 'Chill'
  },
  {
    id: 10,
    title: "As It Was 🎈",
    artist: "Harry Styles",
    album: "Harry's House",
    durationText: "2:47",
    durationSeconds: 167,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop&q=60",
    tag: "Retro-Indie Pop",
    category: 'Study'
  },
  {
    id: 11,
    title: "Good 4 U 💔",
    artist: "Olivia Rodrigo",
    album: "SOUR",
    durationText: "2:58",
    durationSeconds: 178,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&auto=format&fit=crop&q=60",
    tag: "Pop Punk",
    category: 'Focus'
  },
  {
    id: 12,
    title: "Stargazing 🌠",
    artist: "Myles Smith",
    album: "Acoustic Sessions",
    durationText: "2:52",
    durationSeconds: 172,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
    coverUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=150&auto=format&fit=crop&q=60",
    tag: "Folk Vibe",
    category: 'Chill'
  }
];

export default function LofiMusicWidget() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Study' | 'Chill' | 'Focus'>('All');
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [previousVolume, setPreviousVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);

  const [isExtendedMode, setIsExtendedMode] = useState<boolean>(false);
  const [isRepeatEnabled, setIsRepeatEnabled] = useState<boolean>(false);

  // Dynamic Spotify playlist state (initially fallbacks, auto-resolves original audio via iTunes CDN)
  const [playlist, setPlaylist] = useState<Track[]>(SPOTIFY_PLAYLIST);

  // Sleep Timer States
  const [sleepTimeSelected, setSleepTimeSelected] = useState<number | null>(null);
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number | null>(null);

  // Track liked tracks by unique ID instead of index position
  const [likedTrackIds, setLikedTrackIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('teenpulse_liked_tracks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Asynchronously resolve stable, high-fidelity iTunes preview audio for original artist vocal tracks
  useEffect(() => {
    let active = true;
    const fetchPreviews = async () => {
      try {
        const promises = SPOTIFY_PLAYLIST.map(async (track) => {
          try {
            // Clean title to ensure high accuracy search matching
            const cleanTitle = track.title.replace(/[^\w\s]/g, '').trim();
            const query = encodeURIComponent(`${track.artist} ${cleanTitle}`);
            const res = await fetch(`https://itunes.apple.com/search?term=${query}&limit=1&media=music&entity=song`);
            if (res.ok) {
              const data = await res.json();
              if (data.results && data.results.length > 0) {
                const item = data.results[0];
                return {
                  ...track,
                  previewUrl: item.previewUrl || undefined,
                  coverUrl: item.artworkUrl100?.replace('100x100bb', '300x300bb') || track.coverUrl,
                  album: item.collectionName || track.album,
                };
              }
            }
          } catch (err) {
            console.error("Error fetching preview for", track.title, err);
          }
          return track;
        });

        const resolved = await Promise.all(promises);
        if (active) {
          setPlaylist(resolved);
        }
      } catch (err) {
        console.error("iTunes Original Audio Preview Resolver Failed:", err);
      }
    };

    fetchPreviews();
    return () => {
      active = false;
    };
  }, []);

  // Compute filtered tracks based on selected category using active playlist state
  const filteredTracks = selectedCategory === 'All' 
    ? playlist 
    : playlist.filter(track => track.category === selectedCategory);

  // Ensure trackIndex is bound safely inside current subset array lists
  const activeIndex = trackIndex < filteredTracks.length ? trackIndex : 0;
  const currentTrack = filteredTracks[activeIndex] || playlist[0];

  // Pick audio stream path based on Mode Selection
  // If isExtendedMode is true, we play the extremely long full track (SoundHelix)
  // If false, we play the original vocal snippet (obtained from iTunes previewUrl)
  const activeAudioUrl = isExtendedMode 
    ? currentTrack.audioUrl 
    : (currentTrack.previewUrl || currentTrack.audioUrl);

  const [duration, setDuration] = useState(currentTrack.durationSeconds);
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Persist liked tracks
  const saveLikedTracks = (ids: number[]) => {
    setLikedTrackIds(ids);
    localStorage.setItem('teenpulse_liked_tracks', JSON.stringify(ids));
  };

  const handleSetSleepTimer = (minutes: number | null) => {
    playClickSound();
    if (minutes === null) {
      setSleepTimeSelected(null);
      setSleepSecondsLeft(null);
    } else {
      setSleepTimeSelected(minutes);
      setSleepSecondsLeft(minutes * 60);
    }
  };

  const formatSleepTime = (totalSeconds: number | null) => {
    if (totalSeconds === null) return '';
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Sleep Timer Countdown Effect
  useEffect(() => {
    if (sleepSecondsLeft === null) return;

    if (sleepSecondsLeft <= 0) {
      setIsPlaying(false);
      setSleepSecondsLeft(null);
      setSleepTimeSelected(null);
      return;
    }

    // Only countdown if music is playing
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      setSleepSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : null));
    }, 1000);

    return () => clearTimeout(timer);
  }, [sleepSecondsLeft, isPlaying]);

  // Sync the duration when track or mode changes
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && audio.duration && !isNaN(audio.duration)) {
      setDuration(Math.floor(audio.duration));
    } else {
      setDuration(isExtendedMode ? currentTrack.durationSeconds : 30);
    }
  }, [currentTrack.id, isExtendedMode]);

  // Sync / instascan player logic
  useEffect(() => {
    const audioPath = activeAudioUrl;
    
    // Lazy initialize node audio object
    if (!audioRef.current) {
      audioRef.current = new Audio(audioPath);
    } else {
      audioRef.current.src = audioPath;
    }

    const audio = audioRef.current;
    audio.volume = isMuted ? 0 : volume;

    // Listeners state callback
    const onTimeUpdate = () => {
      setCurrentTime(Math.floor(audio.currentTime));
    };

    const onLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(Math.floor(audio.duration));
      }
    };

    const onEnded = () => {
      if (isRepeatEnabled) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        handleNextTrack();
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    // Autoresume playback if transitioned between active states
    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    }

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, [activeAudioUrl, isExtendedMode, isRepeatEnabled]);

  // Handle Playback toggling safely
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  // Volume synchronization
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Component cleanup
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayPause = () => {
    playClickSound();
    setIsPlaying(!isPlaying);
  };

  const handleNextTrack = () => {
    playClickSound();
    setCurrentTime(0);
    setTrackIndex((prev) => {
      const nextIdx = prev + 1;
      return nextIdx < filteredTracks.length ? nextIdx : 0;
    });
  };

  const handlePrevTrack = () => {
    playClickSound();
    setCurrentTime(0);
    setTrackIndex((prev) => {
      const prevIdx = prev - 1;
      return prevIdx >= 0 ? prevIdx : filteredTracks.length - 1;
    });
  };

  // Direct track selection from Spotify Playlist List
  const handleSelectTrack = (index: number) => {
    playSparkleSound();
    setCurrentTime(0);
    setTrackIndex(index);
    setIsPlaying(true);
  };

  // Seeker action
  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const targetSeconds = parseFloat(e.target.value);
    audio.currentTime = targetSeconds;
    setCurrentTime(Math.floor(targetSeconds));
  };

  // Toggle Mute / Unmute
  const handleToggleMute = () => {
    playClickSound();
    if (isMuted) {
      setVolume(previousVolume > 0 ? previousVolume : 0.4);
      setIsMuted(false);
    } else {
      setPreviousVolume(volume);
      setIsMuted(true);
    }
  };

  // Toggle Like on specific song ID
  const handleToggleLike = (trackId: number) => {
    playSparkleSound();
    if (likedTrackIds.includes(trackId)) {
      saveLikedTracks(likedTrackIds.filter(id => id !== trackId));
    } else {
      saveLikedTracks([...likedTrackIds, trackId]);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="rounded-3xl bg-neutral-900 border border-neutral-850 p-6 flex flex-col justify-between shadow-xl relative overflow-hidden group h-full">
      {/* Decorative Neon Background Circle */}
      <div className="absolute top-0 right-0 w-36 h-36 rounded-full bg-purple-500/5 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 rounded-full bg-pink-500/5 blur-[80px] pointer-events-none" />

      {/* Header bar */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400">Teen Spotify Playlist</h3>
            <p className="text-[10px] text-neutral-500 font-medium">Bento Chill & Glow Up Station</p>
          </div>
        </div>

        <span className="text-[9px] font-bold text-neutral-400 bg-neutral-800 border border-neutral-700 px-2.5 py-1 rounded-full flex items-center gap-1">
          <ListCollapse className="w-3 h-3 text-pink-400" />
          <span>{filteredTracks.length} / {SPOTIFY_PLAYLIST.length} Tracks</span>
        </span>
      </div>

      {/* Category Tabs Filter */}
      <div className="grid grid-cols-4 gap-1.5 mb-4 p-1 bg-neutral-950/70 rounded-2xl border border-neutral-850/80 relative z-10">
        {(['All', 'Study', 'Chill', 'Focus'] as const).map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                playClickSound();
                setSelectedCategory(cat);
                setTrackIndex(0);
                setCurrentTime(0);
              }}
              className={`text-[10px] font-bold py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 ${
                isActive
                  ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/35 text-purple-300 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              {cat === 'All' && <span>🌟 All</span>}
              {cat === 'Study' && <span>📖 Study</span>}
              {cat === 'Chill' && <span>☕ Chill</span>}
              {cat === 'Focus' && <span>🧠 Focus</span>}
            </button>
          );
        })}
      </div>

      {/* Sleep Timer Bar */}
      <div className="mb-4 bg-neutral-950/40 border border-neutral-850 p-2.5 rounded-2xl flex items-center justify-between gap-3 relative z-10 transition-all duration-300">
        <div className="flex items-center gap-2">
          <Moon className={`w-3.5 h-3.5 ${sleepSecondsLeft ? 'text-indigo-400 animate-pulse' : 'text-neutral-500'}`} />
          <div>
            <p className="text-[10px] font-bold text-neutral-300">Sleep Timer</p>
            <p className="text-[9px] text-neutral-500 font-medium">Auto-close playback</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {sleepSecondsLeft !== null && (
            <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/15 animate-pulse mr-0.5 relative top-[-0.5px]">
              ⏳ {formatSleepTime(sleepSecondsLeft)}
            </span>
          )}

          {([null, 15, 30, 60] as const).map((minutes) => {
            const isSelected = sleepTimeSelected === minutes;
            return (
              <button
                key={minutes === null ? 'off' : minutes}
                onClick={() => handleSetSleepTimer(minutes)}
                className={`text-[9px] font-bold font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                    : 'bg-neutral-900/60 border-neutral-850 text-neutral-400 hover:text-white hover:border-neutral-700'
                }`}
                title={minutes === null ? "Nonaktifkan Timer" : `Matikan musik dalam ${minutes} menit`}
              >
                {minutes === null ? 'Off' : `${minutes}m`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Audio Duration & Mode Selection Bar */}
      <div className="mb-4 bg-neutral-950/40 border border-neutral-850 p-2.5 rounded-2xl flex items-center justify-between gap-3 relative z-10 transition-all duration-300">
        <div className="flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
          <div>
            <p className="text-[10px] font-bold text-neutral-300">Playback Mode</p>
            <p className="text-[9px] text-neutral-500 font-medium">
              🎙️ Original Vocal (Seamless Full Loop 🔄)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          <span className="text-[9.5px] font-bold px-2.5 py-1 rounded-lg border bg-pink-500/15 border-pink-500/30 text-pink-300 font-extrabold shadow-sm shadow-pink-500/10 select-none">
            Vocal Original (Lama)
          </span>
        </div>
      </div>

      {/* Spotify Visual Main Album Spotlight */}
      <div className="bg-gradient-to-br from-neutral-950 via-neutral-900/40 to-neutral-950 p-4 rounded-2.5xl border border-neutral-850 flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden mb-5">
        
        {/* Album Cover Art / Spinning disk when active */}
        <div className="relative shrink-0 select-none">
          <img 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title}
            className={`w-20 h-20 rounded-2xl object-cover border border-neutral-800 shadow-md shadow-neutral-950/40 transition-all duration-700 ${
              isPlaying ? 'scale-105 shadow-purple-500/15 ring-2 ring-purple-500/10' : ''
            }`}
          />
          {/* Real Audio status badge inside the disk spotlight */}
          <div className="absolute -bottom-1 -right-1 bg-emerald-500 p-1.5 rounded-full border-2 border-neutral-900 flex items-center justify-center">
            <Disc className={`w-3.5 h-3.5 text-neutral-950 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
          </div>
        </div>

        {/* Current Active Track Details */}
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-1">
            <span className="text-[9px] tracking-widest font-bold uppercase text-purple-400 font-mono bg-purple-500/10 px-2.5 py-0.5 rounded-md">
              {currentTrack.tag}
            </span>
            <span className="text-[9px] text-neutral-500 font-mono font-bold">NOW SPINNING 💿</span>
          </div>

          <h3 className="text-sm font-extrabold text-white mt-1.5 truncate tracking-tight">
            {currentTrack.title}
          </h3>
          
          <p className="text-xs text-neutral-400 truncate mt-0.5 font-medium">
            {currentTrack.artist} <span className="text-neutral-550 font-mono">• {currentTrack.album}</span>
          </p>

          <p className="text-[10px] text-neutral-450 italic mt-1 font-medium text-pink-300">
            {isPlaying ? "🎵 Vibe active. Sentuhan musik penunjang produktivitas..." : "🔇 Dipause. Nyalakan musik demi mood terbaik!"}
          </p>
        </div>
      </div>

      {/* INTERACTIVE TRACKLIST (SPOTIFY STYLE) */}
      <div className="mb-5 bg-neutral-950/70 rounded-2xl border border-neutral-850 p-2 max-h-[160px] overflow-y-auto custom-scrollbar relative z-10">
        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-2 pb-2 block border-b border-neutral-850/60 font-mono">
          {selectedCategory} Songs List
        </span>

        <div className="divide-y divide-neutral-900/60 mt-1">
          {filteredTracks.map((track, idx) => {
            const isSelfActive = activeIndex === idx;
            const isLiked = likedTrackIds.includes(track.id);
            return (
              <div 
                key={track.id}
                onClick={() => handleSelectTrack(idx)}
                className={`flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer group/row ${
                  isSelfActive 
                    ? 'bg-purple-500/10 border border-purple-500/15 text-purple-200' 
                    : 'text-neutral-400 hover:bg-neutral-900/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Dynamic tracking number or play icon on hover */}
                  <div className="w-5 text-center shrink-0">
                    {isSelfActive && isPlaying ? (
                      <div className="flex items-center justify-center gap-0.5 h-3 select-none">
                        <span className="w-1 bg-emerald-400 h-2.5 animate-pulse rounded-full" />
                        <span className="w-1 bg-emerald-400 h-1.5 animate-pulse rounded-full" style={{ animationDelay: '0.1s' }} />
                        <span className="w-1 bg-emerald-400 h-3 animate-pulse rounded-full" style={{ animationDelay: '0.2s' }} />
                      </div>
                    ) : (
                      <span className="text-[11px] font-bold font-mono text-neutral-500 group-hover/row:hidden">
                        {idx + 1}
                      </span>
                    )}

                    {/* Hidden play overlay trigger on hover */}
                    <span className="hidden group-hover/row:inline-block">
                      <Play className="w-3.5 h-3.5 text-pink-400 fill-current" />
                    </span>
                  </div>

                  {/* Little track cover */}
                  <img src={track.coverUrl} alt="Cover Preview" className="w-7 h-7 rounded-lg object-cover border border-neutral-800 shrink-0" />

                  {/* Track Details */}
                  <div className="truncate text-left">
                    <p className={`text-xs font-bold truncate ${isSelfActive ? 'text-purple-300' : 'text-neutral-250'}`}>
                      {track.title}
                    </p>
                    <p className="text-[10px] text-neutral-500 truncate mt-0.5 leading-none">
                      {track.artist}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-2">
                  <span className="text-[9px] font-mono font-bold text-neutral-500 bg-neutral-900/70 px-1.5 py-0.5 rounded border border-neutral-800">
                    {track.category}
                  </span>
                  
                  <span className="text-[10px] font-mono font-bold text-neutral-500">
                    {track.durationText}
                  </span>
                  
                  {/* Heart Like checklist to toggle */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleLike(track.id);
                    }}
                    className={`p-1.5 rounded-lg hover:bg-neutral-800 transition-all ${
                      isLiked ? 'text-pink-500 hover:text-pink-400' : 'text-neutral-500 hover:text-neutral-300'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PROGRESS TRACKER BAR with REAL draggable seek slider */}
      <div className="my-3 relative z-10">
        <input
          type="range"
          min="0"
          max={duration}
          value={currentTime}
          onChange={handleSeekChange}
          className="w-full h-1.5 bg-neutral-950 rounded-lg appearance-none cursor-pointer accent-purple-500 focus:outline-none hover:h-2 transition-all"
          title="Geser slider untuk memajukan musik (Seek Audio)"
        />

        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 mt-2">
          <span className="font-bold text-neutral-400 flex items-center gap-1">
            <Clock className="w-3 h-3 text-neutral-500" />
            <span>{formatTime(currentTime)}</span>
          </span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* AUDIO REAL PLAY CONTROL SYSTEM & VOLUME CONTROL IN ONE */}
      <div className="flex flex-col sm:flex-row items-center gap-4 relative z-10 pt-2 border-t border-neutral-850/50">
        
        {/* Playback Buttons Control Center */}
        <div className="flex items-center justify-center gap-2.5 mx-auto sm:mx-0">
          {/* Previous Track Button */}
          <button
            id="btn_spotify_prev"
            onClick={handlePrevTrack}
            className="p-3 bg-neutral-950 border border-neutral-800 rounded-2xl text-neutral-400 hover:text-white hover:border-neutral-700 transition-all active:scale-[0.93] cursor-pointer"
            title="Lagu Sebelumnya"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>

          {/* Core Master Play/Pause Button */}
          <button
            id="btn_spotify_play_pause"
            onClick={handlePlayPause}
            className={`p-4 rounded-2.5xl transition-all flex items-center justify-center cursor-pointer shadow-lg active:scale-95 ${
              isPlaying
                ? 'bg-neutral-950 text-emerald-400 hover:text-white border-2 border-emerald-500/20 shadow-emerald-500/5'
                : 'bg-emerald-500 text-neutral-950 hover:bg-emerald-400 hover:scale-[1.03] shadow-emerald-500/10'
            }`}
            title={isPlaying ? 'Pause' : 'Play Lofi Track'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-neutral-950 ml-0.5" />
            )}
          </button>

          {/* Next Track Button */}
          <button
            id="btn_spotify_next"
            onClick={handleNextTrack}
            className="p-3 bg-neutral-950 border border-neutral-800 rounded-2xl text-neutral-400 hover:text-white hover:border-neutral-700 transition-all active:scale-[0.93] cursor-pointer"
            title="Lagu Berikutnya"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>

          {/* Repeat/Loop One Track Button */}
          <button
            onClick={() => {
              playClickSound();
              setIsRepeatEnabled(!isRepeatEnabled);
            }}
            className={`p-3 border rounded-2xl transition-all active:scale-[0.93] cursor-pointer ${
              isRepeatEnabled
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 shadow-sm'
                : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:text-neutral-300'
            }`}
            title={isRepeatEnabled ? "Mode Ulangi Aktif (Klik untuk mematikan)" : "Ulangi Lagu Ini Secara Terus Menerus"}
          >
            <Repeat className={`w-4 h-4 ${isRepeatEnabled ? 'animate-spin' : ''}`} style={isRepeatEnabled ? { animationDuration: '8s' } : undefined} />
          </button>
        </div>

        {/* Real-working Volume Control slider slider */}
        <div className="flex items-center gap-2.5 bg-neutral-950 px-3.5 py-2.5 rounded-2xl border border-neutral-850 w-full sm:w-auto sm:flex-1">
          <button 
            id="btn_spotify_toggle_mute"
            onClick={handleToggleMute}
            className="p-1 rounded-lg text-neutral-400 hover:text-purple-400 transition-colors"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-purple-400" />
            )}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              if (isMuted) setIsMuted(false);
              setVolume(parseFloat(e.target.value));
            }}
            className="flex-1 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-purple-500 focus:outline-none"
            title="Geser untuk mengatur volume (Volume Slider)"
          />

          <span className="text-[10px] font-mono text-neutral-500 font-bold shrink-0 min-w-[28px] text-right">
            {isMuted ? 0 : Math.round(volume * 100)}%
          </span>
        </div>

      </div>

      {/* Bottom copyright visual tag */}
      <p className="text-[9px] text-neutral-500 font-mono mt-4 text-center select-none font-bold">
        🌿 <span>Soundhelix Stream Live • Zero Buffer • Pure Aesthetic</span>
      </p>

    </div>
  );
}
