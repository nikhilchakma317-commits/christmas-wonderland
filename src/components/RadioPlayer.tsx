import React from 'react';
import { Icon } from './Icon';
import { RADIO_TRACKS } from '../utils/audio';

interface RadioPlayerProps {
  isPlaying: boolean;
  isMuted: boolean;
  trackIndex: number;
  volume: number;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
}

export const RadioPlayer: React.FC<RadioPlayerProps> = ({
  isPlaying,
  isMuted,
  trackIndex,
  volume,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onToggleMute,
  onVolumeChange,
}) => {
  const track = RADIO_TRACKS[trackIndex] || RADIO_TRACKS[0];

  return (
    <aside
      aria-label="Christmas Radio Player"
      className="fixed bottom-4 right-4 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-lg bg-dark-surface-container-high/95 backdrop-blur-md border border-accent/40 p-gutter-md shadow-2xl flex flex-col gap-gutter-sm"
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <Icon
            name="radio"
            className={`w-4 h-4 shrink-0 ${isPlaying ? 'text-accent' : 'text-dark-on-surface-variant'}`}
          />
          <div className="min-w-0">
            <p className="font-label text-label-sm text-accent uppercase tracking-wider">
              Christmas Radio · {isPlaying ? 'Playing' : 'Paused'}
            </p>
            <p className="font-body text-body-md text-snow-white truncate">{track.name}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute radio' : 'Mute radio'}
          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-surface-container text-dark-on-surface hover:text-accent transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent shrink-0"
        >
          <Icon name={isMuted ? 'volume_off' : 'volume_up'} className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onPrevTrack}
            aria-label="Previous track"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-surface-container text-dark-on-surface hover:text-accent transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Icon name="skip_previous" className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause Christmas music' : 'Play Christmas music'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-christmas-red text-snow-white border border-accent/40 hover:bg-dark-primary-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Icon name={isPlaying ? 'pause' : 'play_arrow'} className="w-5 h-5" filled />
          </button>
          <button
            type="button"
            onClick={onNextTrack}
            aria-label="Next track"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-surface-container text-dark-on-surface hover:text-accent transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Icon name="skip_next" className="w-4 h-4" />
          </button>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label="Radio volume"
          className="w-28 accent-accent cursor-pointer"
        />
      </div>
    </aside>
  );
};
