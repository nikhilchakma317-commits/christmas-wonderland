import { useCallback, useEffect, useRef, useState } from 'react';
import { RadioPlayer } from './components/RadioPlayer';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { AdventureGame } from './screens/AdventureGame';
import { CountdownUniverse } from './screens/CountdownUniverse';
import { GiftRoom } from './screens/GiftRoom';
import { LettersToSanta } from './screens/LettersToSanta';
import { MemoryLane } from './screens/MemoryLane';
import { PhotoBooth } from './screens/PhotoBooth';
import { SecretMessages } from './screens/SecretMessages';
import { SnowGlobe } from './screens/SnowGlobe';
import { VillageHome } from './screens/VillageHome';
import { WishWall } from './screens/WishWall';
import { ScreenId } from './types';
import { getAudioContext, playMusicBoxNote, RADIO_TRACKS } from './utils/audio';

const VALID_SCREENS: ScreenId[] = [
  'home',
  'countdown',
  'photo-booth',
  'snow-globe',
  'gift-room',
  'letters-to-santa',
  'memory-lane',
  'adventure-game',
  'wish-wall',
  'secret-messages',
];

function getInitialScreen(): ScreenId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace('#', '') as ScreenId;
  return VALID_SCREENS.includes(raw) ? raw : 'home';
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>(getInitialScreen);
  const [radioPlaying, setRadioPlaying] = useState(false);
  const [radioMuted, setRadioMuted] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolume] = useState(55);
  const noteStepRef = useRef(0);

  const navigate = useCallback((next: ScreenId) => {
    setScreen(next);
    if (typeof window !== 'undefined') {
      if (window.location.hash !== `#${next}`) {
        window.history.pushState(null, '', `#${next}`);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const raw = window.location.hash.replace('#', '') as ScreenId;
      setScreen(VALID_SCREENS.includes(raw) ? raw : 'home');
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!radioPlaying) return;
    getAudioContext();
    const timer = setInterval(() => {
      if (radioMuted) return;
      const notes = RADIO_TRACKS[trackIndex]?.notes || RADIO_TRACKS[0].notes;
      const volScale = (volume / 100) * 0.08;
      playMusicBoxNote(notes[noteStepRef.current % notes.length], volScale);
      noteStepRef.current += 1;
    }, 620);
    return () => clearInterval(timer);
  }, [radioPlaying, radioMuted, trackIndex, volume]);

  const handleToggleRadio = () => {
    getAudioContext();
    setRadioPlaying((prev) => !prev);
  };

  const handleBackHome = () => navigate('home');

  return (
    <>
      <SnowfallCanvas />

      {screen === 'home' && (
        <VillageHome
          onNavigate={navigate}
          radioPlaying={radioPlaying}
          onStartRadio={handleToggleRadio}
        />
      )}
      {screen === 'countdown' && (
        <CountdownUniverse onBack={handleBackHome} onNavigate={navigate} />
      )}
      {screen === 'photo-booth' && <PhotoBooth onBack={handleBackHome} />}
      {screen === 'snow-globe' && <SnowGlobe onBack={handleBackHome} />}
      {screen === 'gift-room' && <GiftRoom onBack={handleBackHome} />}
      {screen === 'letters-to-santa' && <LettersToSanta onBack={handleBackHome} />}
      {screen === 'memory-lane' && <MemoryLane onBack={handleBackHome} />}
      {screen === 'adventure-game' && <AdventureGame onBack={handleBackHome} />}
      {screen === 'wish-wall' && <WishWall onBack={handleBackHome} />}
      {screen === 'secret-messages' && <SecretMessages onBack={handleBackHome} />}

      {(screen === 'home' || radioPlaying) && (
        <RadioPlayer
          isPlaying={radioPlaying}
          isMuted={radioMuted}
          trackIndex={trackIndex}
          volume={volume}
          onTogglePlay={handleToggleRadio}
          onPrevTrack={() => {
            noteStepRef.current = 0;
            setTrackIndex((prev) => (prev - 1 + RADIO_TRACKS.length) % RADIO_TRACKS.length);
          }}
          onNextTrack={() => {
            noteStepRef.current = 0;
            setTrackIndex((prev) => (prev + 1) % RADIO_TRACKS.length);
          }}
          onToggleMute={() => setRadioMuted((prev) => !prev)}
          onVolumeChange={setVolume}
        />
      )}
    </>
  );
}
