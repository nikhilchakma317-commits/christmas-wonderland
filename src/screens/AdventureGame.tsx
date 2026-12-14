import React, { useCallback, useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { playMusicBoxNote } from '../utils/audio';

interface AdventureGameProps {
  onBack: () => void;
}

interface RoomData {
  id: number;
  name: string;
  stars: [number, number][];
  gifts: [number, number][];
  trees: [number, number][];
  challengeTitle: string;
  challengePrompt: string;
  options: string[];
  answer: number;
  surprise: string;
}

const COLS = 7;
const ROWS = 5;

const ROOMS_DATA: RoomData[] = [
  {
    id: 0,
    name: 'Snowy Village Gate',
    stars: [
      [0, 5],
      [3, 2],
    ],
    gifts: [
      [1, 3],
      [4, 6],
    ],
    trees: [
      [1, 1],
      [2, 4],
      [3, 5],
    ],
    challengeTitle: 'Gatekeeper’s Winter Riddle',
    challengePrompt: 'What falls from the sky without ever getting hurt?',
    options: ['Snowflakes', 'Sleigh Bells', 'Pinecones'],
    answer: 0,
    surprise: 'Unlocked Room 2: Elf Toy Workshop +50 Bonus Points!',
  },
  {
    id: 1,
    name: 'Elf Toy Workshop',
    stars: [
      [0, 3],
      [4, 1],
    ],
    gifts: [
      [1, 5],
      [2, 2],
      [3, 6],
    ],
    trees: [
      [1, 2],
      [3, 3],
    ],
    challengeTitle: 'Missing Toy Gear',
    challengePrompt: 'Which treat keeps the workshop elves energized all night?',
    options: ['Gingerbread Cookies', 'Lemonade', 'Celery Sticks'],
    answer: 0,
    surprise: 'Unlocked Room 3: Reindeer Stables +50 Bonus Points!',
  },
  {
    id: 2,
    name: 'Reindeer Stables',
    stars: [
      [0, 6],
      [2, 1],
      [4, 4],
    ],
    gifts: [
      [1, 4],
      [3, 2],
    ],
    trees: [
      [2, 3],
      [2, 5],
    ],
    challengeTitle: 'Guide the Sleigh',
    challengePrompt: 'Which reindeer’s glowing red nose lights the foggy sky?',
    options: ['Dasher', 'Rudolph', 'Comet'],
    answer: 1,
    surprise: 'Unlocked Room 4: Sleigh Launchpad +50 Bonus Points!',
  },
  {
    id: 3,
    name: 'Sleigh Launchpad',
    stars: [
      [0, 4],
      [2, 6],
      [4, 2],
    ],
    gifts: [
      [1, 2],
      [3, 5],
    ],
    trees: [
      [1, 4],
      [3, 1],
    ],
    challengeTitle: 'Final Sleigh Ignition',
    challengePrompt: 'Ready for takeoff! What does Santa shout as the sleigh rises?',
    options: ['Ho Ho Ho! Merry Christmas!', 'Goodnight!', 'See you in July!'],
    answer: 0,
    surprise: 'You saved Christmas! Every gift is loaded and the sleigh is airborne!',
  },
];

const ACHIEVEMENTS = [
  { id: 'first-star', title: 'Star Catcher', desc: 'Collect your first magical star' },
  { id: 'gift-finder', title: 'Present Rescuer', desc: 'Collect 5 lost Christmas presents' },
  { id: 'riddle-master', title: 'North Pole Explorer', desc: 'Unlock all 4 village rooms' },
  { id: 'christmas-hero', title: 'Savior of Christmas', desc: 'Complete the Sleigh Launchpad finale' },
];

export const AdventureGame: React.FC<AdventureGameProps> = ({ onBack }) => {
  const [currentRoom, setCurrentRoom] = useState(0);
  const [unlockedRooms, setUnlockedRooms] = useState(1);
  const [score, setScore] = useState(0);
  const [totalGiftsCollected, setTotalGiftsCollected] = useState(0);
  const [player, setPlayer] = useState({ r: 2, c: 0 });
  const [collectedKeys, setCollectedKeys] = useState<string[]>([]);
  const [solvedRooms, setSolvedRooms] = useState<number[]>([]);
  const [unlockedAch, setUnlockedAch] = useState<string[]>([]);
  const [gameLog, setGameLog] = useState(
    'Use Arrow keys, WASD, or tap any adjacent snowy tile to move Santa!'
  );
  const [wrongAnswer, setWrongAnswer] = useState(false);

  const unlockAch = useCallback((id: string) => {
    setUnlockedAch((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const movePlayer = useCallback(
    (dr: number, dc: number) => {
      const nr = player.r + dr;
      const nc = player.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return;

      const room = ROOMS_DATA[currentRoom];
      if (room.trees.some(([tr, tc]) => tr === nr && tc === nc)) {
        setGameLog('A snow-covered pine tree blocks that path!');
        return;
      }

      setPlayer({ r: nr, c: nc });
      const key = `${currentRoom}-${nr}-${nc}`;
      if (!collectedKeys.includes(key)) {
        if (room.stars.some(([sr, sc]) => sr === nr && sc === nc)) {
          setCollectedKeys((prev) => [...prev, key]);
          setScore((prev) => prev + 25);
          unlockAch('first-star');
          playMusicBoxNote(783.99, 0.04);
          setGameLog('Collected a Magical Star! (+25 pts)');
        } else if (room.gifts.some(([gr, gc]) => gr === nr && gc === nc)) {
          setCollectedKeys((prev) => [...prev, key]);
          setScore((prev) => prev + 50);
          setTotalGiftsCollected((prev) => {
            const next = prev + 1;
            if (next >= 5) unlockAch('gift-finder');
            return next;
          });
          playMusicBoxNote(880, 0.05);
          setGameLog('Rescued a Lost Christmas Present! (+50 pts)');
        }
      }
    },
    [collectedKeys, currentRoom, player.c, player.r, unlockAch]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') movePlayer(-1, 0);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') movePlayer(1, 0);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') movePlayer(0, -1);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') movePlayer(0, 1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer]);

  const handleRestart = () => {
    setCurrentRoom(0);
    setUnlockedRooms(1);
    setScore(0);
    setTotalGiftsCollected(0);
    setPlayer({ r: 2, c: 0 });
    setCollectedKeys([]);
    setSolvedRooms([]);
    setUnlockedAch([]);
    setWrongAnswer(false);
    setGameLog('Use Arrow keys, WASD, or tap any adjacent snowy tile to move Santa!');
  };

  const handleAnswer = (optIdx: number) => {
    const room = ROOMS_DATA[currentRoom];
    if (solvedRooms.includes(currentRoom)) return;
    if (optIdx === room.answer) {
      setWrongAnswer(false);
      setSolvedRooms((prev) => [...prev, currentRoom]);
      setScore((prev) => prev + 50);
      playMusicBoxNote(1046.5, 0.05);
      if (currentRoom + 1 < ROOMS_DATA.length && unlockedRooms < currentRoom + 2) {
        const nextUnlocked = currentRoom + 2;
        setUnlockedRooms(nextUnlocked);
        if (nextUnlocked === ROOMS_DATA.length) unlockAch('riddle-master');
      }
      if (currentRoom === ROOMS_DATA.length - 1) {
        unlockAch('christmas-hero');
      }
    } else {
      setWrongAnswer(true);
    }
  };

  const room = ROOMS_DATA[currentRoom];
  const isSolved = solvedRooms.includes(currentRoom);

  let remainingItems = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${currentRoom}-${r}-${c}`;
      const isStar =
        !collectedKeys.includes(key) && room.stars.some(([sr, sc]) => sr === r && sc === c);
      const isGift =
        !collectedKeys.includes(key) && room.gifts.some(([gr, gc]) => gr === r && gc === c);
      if (isStar || isGift) remainingItems++;
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden bg-dark-surface pb-28">
      <header className="sticky top-0 z-40 w-full bg-dark-surface/85 backdrop-blur-md border-b border-accent/20">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-dark-outline-variant/60 text-dark-on-surface hover:border-accent hover:text-accent font-label text-label-sm transition-colors duration-state-change shrink-0 whitespace-nowrap"
            >
              <Icon name="arrow_back" className="w-4 h-4" />
              <span>Village Home</span>
            </button>
            <div className="flex items-center gap-gutter-sm">
              <Icon name="sports_esports" className="w-6 h-6 text-accent" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Christmas Arcade
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-lowest border border-accent/40 font-mono text-label-lg text-accent tabular-nums whitespace-nowrap">
              Score: <strong>{score}</strong>
            </span>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-dark-outline-variant/60 text-dark-on-surface hover:border-accent font-label text-label-sm transition-colors duration-state-change shrink-0 whitespace-nowrap"
            >
              <Icon name="restart_alt" className="w-4 h-4" />
              <span>Restart</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-sm uppercase tracking-wider text-accent">
              Interactive Quest · Desktop &amp; Mobile
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
              Help Santa Save Christmas!
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              Move Santa with Arrow keys, WASD, or the on-screen controls to collect lost presents
              and magical stars across four North Pole rooms.
            </p>
          </div>

          <div className="flex flex-wrap gap-gutter-xs">
            {ROOMS_DATA.map((rm, idx) => {
              const isUnlocked = idx < unlockedRooms;
              const isActive = idx === currentRoom;
              return (
                <button
                  key={rm.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (isUnlocked) {
                      setCurrentRoom(idx);
                      setPlayer({ r: 2, c: 0 });
                      setWrongAnswer(false);
                    }
                  }}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm border transition-colors duration-state-change whitespace-nowrap ${
                    isActive
                      ? 'bg-christmas-red text-snow-white border-accent/50'
                      : isUnlocked
                      ? 'bg-dark-surface-container-high text-dark-on-surface border-dark-outline-variant/60 hover:border-accent'
                      : 'bg-dark-surface-container-lowest text-dark-on-surface-variant/50 border-dark-outline-variant/30 cursor-not-allowed'
                  }`}
                >
                  {isUnlocked ? `${idx + 1}. ${rm.name}` : `Locked #${idx + 1}`}
                </button>
              );
            })}
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Playable Tile Grid */}
          <div className="lg:col-span-7 rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/30 p-gutter-lg shadow-2xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-snow-white">
                  Room {currentRoom + 1}: {room.name}
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  Collect all stars and presents, then solve the room challenge!
                </p>
              </div>
              <span className="font-label text-label-sm text-dark-tertiary shrink-0 tabular-nums">
                {remainingItems} Items Left
              </span>
            </div>

            <div className="grid grid-cols-7 gap-gutter-xs bg-dark-surface-container-lowest p-gutter-md rounded-lg border border-accent/25 select-none">
              {Array.from({ length: ROWS }).map((_, r) =>
                Array.from({ length: COLS }).map((__, c) => {
                  const key = `${currentRoom}-${r}-${c}`;
                  const isPlayer = player.r === r && player.c === c;
                  const isTree = room.trees.some(([tr, tc]) => tr === r && tc === c);
                  const isStar =
                    !collectedKeys.includes(key) &&
                    room.stars.some(([sr, sc]) => sr === r && sc === c);
                  const isGift =
                    !collectedKeys.includes(key) &&
                    room.gifts.some(([gr, gc]) => gr === r && gc === c);

                  let cellStyle = 'bg-dark-surface-container hover:border-accent/60';
                  if (isPlayer) cellStyle = 'bg-christmas-red border-accent';
                  else if (isTree) cellStyle = 'bg-dark-secondary-container/70 border-dark-secondary/30';

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => {
                        const dr = r - player.r;
                        const dc = c - player.c;
                        if (Math.abs(dr) + Math.abs(dc) === 1) {
                          movePlayer(dr, dc);
                        }
                      }}
                      aria-label={`Tile ${r + 1},${c + 1}`}
                      className={`aspect-square rounded-md border border-dark-outline-variant/40 flex items-center justify-center transition-colors duration-state-change ${cellStyle}`}
                    >
                      {isPlayer ? (
                        <Icon name="face" className="w-6 h-6 text-snow-white" />
                      ) : isTree ? (
                        <Icon name="park" className="w-6 h-6 text-dark-secondary" />
                      ) : isStar ? (
                        <Icon name="star" filled className="w-6 h-6 text-accent" />
                      ) : isGift ? (
                        <Icon name="redeem" className="w-6 h-6 text-christmas-red" />
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md pt-gutter-xs">
              <div className="grid grid-cols-3 gap-gutter-xs w-36" aria-label="Movement controls">
                <div />
                <button
                  type="button"
                  onClick={() => movePlayer(-1, 0)}
                  className="h-10 rounded-md bg-dark-surface-container-high border border-dark-outline-variant/60 text-snow-white hover:border-accent flex items-center justify-center"
                  aria-label="Move Up"
                >
                  <Icon name="keyboard_arrow_up" className="w-5 h-5" />
                </button>
                <div />
                <button
                  type="button"
                  onClick={() => movePlayer(0, -1)}
                  className="h-10 rounded-md bg-dark-surface-container-high border border-dark-outline-variant/60 text-snow-white hover:border-accent flex items-center justify-center"
                  aria-label="Move Left"
                >
                  <Icon name="keyboard_arrow_left" className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => movePlayer(1, 0)}
                  className="h-10 rounded-md bg-dark-surface-container-high border border-dark-outline-variant/60 text-snow-white hover:border-accent flex items-center justify-center"
                  aria-label="Move Down"
                >
                  <Icon name="keyboard_arrow_down" className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => movePlayer(0, 1)}
                  className="h-10 rounded-md bg-dark-surface-container-high border border-dark-outline-variant/60 text-snow-white hover:border-accent flex items-center justify-center"
                  aria-label="Move Right"
                >
                  <Icon name="keyboard_arrow_right" className="w-5 h-5" />
                </button>
              </div>

              <p className="font-body text-body-md text-dark-tertiary text-center sm:text-right" role="status">
                {gameLog}
              </p>
            </div>
          </div>

          {/* Right: Room Challenge & Achievements */}
          <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/35 p-gutter-xl shadow-xl flex flex-col gap-gutter-md">
              <span className="font-label text-label-sm uppercase tracking-wider text-accent">
                Room Challenge
              </span>
              <h3 className="font-headline text-headline-md text-snow-white">
                {room.challengeTitle}
              </h3>
              <p className="font-body text-body-md text-dark-on-surface">
                {room.challengePrompt}
              </p>
              <div className="flex flex-col gap-gutter-xs">
                {room.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={isSolved}
                    onClick={() => handleAnswer(idx)}
                    className={`text-left px-gutter-md py-gutter-sm rounded-md border font-body text-body-md transition-colors duration-state-change ${
                      isSolved && idx === room.answer
                        ? 'bg-dark-secondary-container border-dark-secondary text-dark-secondary'
                        : 'bg-dark-surface-container-lowest border-dark-outline-variant/60 text-snow-white hover:border-accent'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {isSolved && (
                <p className="font-body text-body-md text-dark-secondary" role="status">
                  {room.surprise}
                </p>
              )}
              {!isSolved && wrongAnswer && (
                <p className="font-body text-body-md text-dark-error" role="status">
                  Not quite! Try another festive answer.
                </p>
              )}
            </div>

            <div className="rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 p-gutter-xl shadow-xl flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-headline-md text-snow-white">Achievements</h3>
                <span className="font-label text-label-sm text-dark-tertiary tabular-nums">
                  {unlockedAch.length} / {ACHIEVEMENTS.length} Unlocked
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                {ACHIEVEMENTS.map((a) => {
                  const got = unlockedAch.includes(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`rounded-md p-gutter-sm border flex items-center gap-gutter-sm ${
                        got
                          ? 'bg-dark-secondary-container/40 border-accent/50'
                          : 'bg-dark-surface-container-lowest/70 border-dark-outline-variant/30'
                      }`}
                    >
                      <Icon
                        name="emoji_events"
                        className={`w-5 h-5 ${got ? 'text-accent' : 'text-dark-on-surface-variant'}`}
                      />
                      <div>
                        <p
                          className={`font-label text-label-sm ${
                            got ? 'text-snow-white' : 'text-dark-on-surface-variant'
                          }`}
                        >
                          {a.title}
                        </p>
                        <p className="font-body text-label-sm text-dark-on-surface-variant">
                          {a.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
};
