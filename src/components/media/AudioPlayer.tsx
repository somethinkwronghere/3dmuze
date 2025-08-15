import React, { useState, useRef, useEffect } from 'react';
import './AudioPlayer.css';

interface AudioPlayerProps {
  audioUrl: string;
  language: 'tr' | 'en';
  title?: string;
  showTranscript?: boolean;
  transcript?: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ 
  audioUrl, 
  language, 
  title,
  showTranscript = false,
  transcript 
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [loadState, setLoadState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [isBuffering, setIsBuffering] = useState(false);
  const [showTranscriptPanel, setShowTranscriptPanel] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setLoadState('loaded');
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handleError = () => {
      setLoadState('error');
    };

    const handleWaiting = () => {
      setIsBuffering(true);
    };

    const handleCanPlay = () => {
      setIsBuffering(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, []);  const 
togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = parseFloat(e.target.value);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newVolume = parseFloat(e.target.value);
    audio.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isMuted) {
      audio.volume = volume > 0 ? volume : 0.5;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const skipTime = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return duration > 0 ? (currentTime / duration) * 100 : 0;
  };

  if (loadState === 'error') {
    return (
      <div className="audio-error">
        <div className="error-icon">🎵</div>
        <h4>{language === 'tr' ? 'Ses Dosyası Yüklenemedi' : 'Audio Failed to Load'}</h4>
        <p>
          {language === 'tr' 
            ? 'Ses dosyası yüklenirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.'
            : 'An error occurred while loading the audio. Please try again later.'
          }
        </p>
        <button 
          className="retry-button"
          onClick={() => {
            setLoadState('loading');
            if (audioRef.current) {
              audioRef.current.load();
            }
          }}
        >
          {language === 'tr' ? 'Tekrar Dene' : 'Retry'}
        </button>
      </div>
    );
  }

  return (
    <div className="audio-player">
      {title && <h4 className="audio-title">{title}</h4>}
      
      <audio ref={audioRef} src={audioUrl} preload="metadata" />

      <div className="audio-container">
        {loadState === 'loading' && (
          <div className="audio-loading">
            <div className="loading-spinner"></div>
            <span>{language === 'tr' ? 'Ses yükleniyor...' : 'Loading audio...'}</span>
          </div>
        )}

        {loadState === 'loaded' && (
          <>
            <div className="audio-controls">
              <div className="main-controls">
                <button 
                  className="control-button skip-button"
                  onClick={() => skipTime(-10)}
                  aria-label={language === 'tr' ? '10 saniye geri' : 'Skip back 10 seconds'}
                >
                  ⏪
                </button>

                <button 
                  className="control-button play-pause-button"
                  onClick={togglePlay}
                  disabled={isBuffering}
                  aria-label={isPlaying ? (language === 'tr' ? 'Duraklat' : 'Pause') : (language === 'tr' ? 'Oynat' : 'Play')}
                >
                  {isBuffering ? (
                    <div className="mini-spinner"></div>
                  ) : isPlaying ? '⏸️' : '▶️'}
                </button>

                <button 
                  className="control-button skip-button"
                  onClick={() => skipTime(10)}
                  aria-label={language === 'tr' ? '10 saniye ileri' : 'Skip forward 10 seconds'}
                >
                  ⏩
                </button>
              </div>

              <div className="progress-section">
                <div className="time-display">
                  <span className="current-time">{formatTime(currentTime)}</span>
                </div>
                
                <div className="progress-container">
                  <input
                    type="range"
                    className="progress-bar"
                    min="0"
                    max={duration || 0}
                    value={currentTime}
                    onChange={handleSeek}
                  />
                  <div 
                    className="progress-fill"
                    style={{ width: `${getProgressPercentage()}%` }}
                  />
                </div>

                <div className="time-display">
                  <span className="duration-time">{formatTime(duration)}</span>
                </div>
              </div>

              <div className="volume-section">
                <button 
                  className="control-button volume-button"
                  onClick={toggleMute}
                  aria-label={isMuted ? (language === 'tr' ? 'Sesi Aç' : 'Unmute') : (language === 'tr' ? 'Sessiz' : 'Mute')}
                >
                  {isMuted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
                </button>
                
                <input
                  type="range"
                  className="volume-slider"
                  min="0"
                  max="1"
                  step="0.1"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                />
              </div>

              {showTranscript && transcript && (
                <button 
                  className="control-button transcript-button"
                  onClick={() => setShowTranscriptPanel(!showTranscriptPanel)}
                  aria-label={language === 'tr' ? 'Metin göster/gizle' : 'Show/hide transcript'}
                >
                  📝
                </button>
              )}
            </div>

            {showTranscript && transcript && showTranscriptPanel && (
              <div className="transcript-panel">
                <div className="transcript-header">
                  <h5>{language === 'tr' ? 'Metin' : 'Transcript'}</h5>
                  <button 
                    className="close-transcript"
                    onClick={() => setShowTranscriptPanel(false)}
                    aria-label={language === 'tr' ? 'Kapat' : 'Close'}
                  >
                    ✕
                  </button>
                </div>
                <div className="transcript-content">
                  <p>{transcript}</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};