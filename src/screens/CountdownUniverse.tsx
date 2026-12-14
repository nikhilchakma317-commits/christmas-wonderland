import React, { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { ScreenId } from '../types';
import { getChristmasCountdown, safeGet, safeSet } from '../utils/storage';

interface CountdownUniverseProps {
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
}

interface AdventSurprise {
  type: string;
  title: string;
  text: string;
  linkScreen?: ScreenId;
  linkLabel?: string;
}

const ADVENT_SURPRISES: AdventSurprise[] = [
  { type: 'Quote', title: 'First Frost', text: 'Winter is not a season, it is a celebration.' },
  { type: 'Mini Activity', title: 'Warm Mug Ritual', text: 'Brew hot cocoa or spiced tea and watch 5 minutes of snowfall.' },
  { type: 'Gift', title: 'Golden Starlight', text: 'You unlocked a virtual golden ornament for your village tree!' },
  { type: 'Quote', title: 'Kindness Spark', text: 'A single kind word can warm three winter months.' },
  { type: 'Mini Activity', title: 'Carol Pick', text: 'Hum or play your favorite childhood Christmas song today.' },
  { type: 'Gift', title: 'Candy Cane Pass', text: 'Sweet peppermint cheer from the North Pole Bakery.' },
  { type: 'Quote', title: 'Lantern Glow', text: 'May your days be merry and your nights calm and bright.' },
  { type: 'Mini Activity', title: 'Photo Memory', text: 'Visit Christmas Memory Lane and pin a favorite winter photo.', linkScreen: 'memory-lane', linkLabel: 'Open Memory Lane' },
  { type: 'Gift', title: 'Elf Sticker', text: 'Official North Pole Scout badge unlocked!' },
  { type: 'Quote', title: 'Quiet Wonder', text: 'Peace on earth begins in a thankful heart.' },
  { type: 'Mini Activity', title: 'Text a Friend', text: 'Send a quick "thinking of you" note to someone you miss.' },
  { type: 'Gift', title: 'Cinnamon Cookie', text: 'Fresh out of Mrs. Claus’s oven—warm and spiced.' },
  { type: 'Quote', title: 'Starry Night', text: 'Look up tonight; even the smallest star shines in the dark.' },
  { type: 'Mini Activity', title: 'Snow Globe Shake', text: 'Head to the Snow Globe Garden and swirl a winter flurry.', linkScreen: 'snow-globe', linkLabel: 'Open Snow Globe' },
  { type: 'Gift', title: 'Velvet Ribbon', text: 'A crimson ribbon keepsake for your digital collection.' },
  { type: 'Quote', title: 'Cozy Hearth', text: 'Home is wherever the people you love gather.' },
  { type: 'Mini Activity', title: 'Write to Santa', text: 'Drop a wax-sealed wish at the Letter Post Office.', linkScreen: 'letters-to-santa', linkLabel: 'Open Post Office' },
  { type: 'Gift', title: 'Silver Sleigh Bell', text: 'Ring it once for good luck all winter long.' },
  { type: 'Quote', title: 'Storybook Magic', text: 'Belief is the key that opens every winter door.' },
  { type: 'Mini Activity', title: 'Photo Booth Pose', text: 'Snap a 4-shot photo strip with festive reindeer antlers.', linkScreen: 'photo-booth', linkLabel: 'Open Photo Booth' },
  { type: 'Gift', title: 'Pinecone Wreath', text: 'Evergreen scent and golden candlelight for your home.' },
  { type: 'Quote', title: 'Almost There', text: 'The anticipation of Christmas Eve is half the magic.' },
  { type: 'Mini Activity', title: 'Wish Wall Lantern', text: 'Hang a glowing wish on the Christmas Wish Wall.', linkScreen: 'wish-wall', linkLabel: 'Open Wish Wall' },
  { type: 'Gift', title: 'Christmas Eve Key', text: 'Everything is ready—leave a cookie for Santa tonight!' },
  { type: 'Grand Finale', title: 'Merry Christmas!', text: 'May today wrap you in love, laughter, and unforgettable memories.' },
];

export const CountdownUniverse: React.FC<CountdownUniverseProps> = ({ onBack, onNavigate }) => {
  const [countdown, setCountdown] = useState(() => getChristmasCountdown());
  const [openedDoors, setOpenedDoors] = useState<number[]>(() =>
    safeGet<number[]>('cw_advent_opened', [])
  );
  const [previewAll, setPreviewAll] = useState(false);
  const [activeDay, setActiveDay] = useState<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getChristmasCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const now = new Date();
  const maxUnlockedDay = now.getMonth() === 11 ? now.getDate() : 25;

  const handleOpenDoor = (day: number) => {
    const unlocked = previewAll || day <= maxUnlockedDay;
    if (!unlocked) return;
    setOpenedDoors((prev) => {
      const next = prev.includes(day) ? prev : [...prev, day];
      safeSet('cw_advent_opened', next);
      return next;
    });
    setActiveDay(day);
  };

  const activeSurprise = activeDay ? ADVENT_SURPRISES[activeDay - 1] : null;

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
              <Icon name="hourglass_top" className="w-6 h-6 text-accent" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Countdown Universe
              </span>
            </div>
          </div>

          <label className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-accent/35 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={previewAll}
              onChange={(e) => setPreviewAll(e.target.checked)}
              className="rounded text-christmas-red focus:ring-accent bg-dark-surface-container-lowest border-dark-outline-variant"
            />
            <span className="font-label text-label-sm text-dark-tertiary whitespace-nowrap">
              Preview All 25 Doors
            </span>
          </label>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Live Countdown Hero Panel */}
        <section className="rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/35 p-gutter-xl shadow-2xl flex flex-col items-center text-center gap-gutter-lg">
          <span className="font-label text-label-sm uppercase tracking-wider text-accent">
            North Pole Observatory · Live Clock
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
            {countdown.isChristmasDay ? 'Merry Christmas Day!' : 'Countdown to Christmas'}
          </h1>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md w-full max-w-2xl">
            <div className="rounded-lg bg-dark-surface-container-lowest border border-accent/30 p-gutter-lg">
              <div className="font-mono text-display-md-mobile md:text-display-md text-snow-white tabular-nums">
                {countdown.days}
              </div>
              <div className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider mt-1">
                Days
              </div>
            </div>
            <div className="rounded-lg bg-dark-surface-container-lowest border border-accent/30 p-gutter-lg">
              <div className="font-mono text-display-md-mobile md:text-display-md text-snow-white tabular-nums">
                {countdown.hours}
              </div>
              <div className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider mt-1">
                Hours
              </div>
            </div>
            <div className="rounded-lg bg-dark-surface-container-lowest border border-accent/30 p-gutter-lg">
              <div className="font-mono text-display-md-mobile md:text-display-md text-snow-white tabular-nums">
                {countdown.minutes}
              </div>
              <div className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider mt-1">
                Minutes
              </div>
            </div>
            <div className="rounded-lg bg-dark-surface-container-lowest border border-accent/30 p-gutter-lg">
              <div className="font-mono text-display-md-mobile md:text-display-md text-accent tabular-nums">
                {countdown.seconds}
              </div>
              <div className="font-label text-label-sm text-dark-on-surface-variant uppercase tracking-wider mt-1">
                Seconds
              </div>
            </div>
          </div>
        </section>

        {/* Active Door Reveal Banner */}
        {activeDay !== null && activeSurprise && (
          <section className="rounded-xl bg-dark-surface-container-high/95 backdrop-blur-md border border-accent/55 p-gutter-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg animate-reveal">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span className="font-label text-label-sm text-accent uppercase tracking-wider">
                December {activeDay} · {activeSurprise.type}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-snow-white">
                {activeSurprise.title}
              </h2>
              <p className="font-body text-body-lg text-dark-on-surface text-pretty">
                {activeSurprise.text}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              {activeSurprise.linkScreen && activeSurprise.linkLabel && (
                <button
                  type="button"
                  onClick={() => onNavigate(activeSurprise.linkScreen!)}
                  className="px-gutter-lg py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-sm border border-accent/40 hover:bg-dark-primary-container transition-colors whitespace-nowrap"
                >
                  {activeSurprise.linkLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveDay(null)}
                className="px-gutter-lg py-gutter-sm rounded-full bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant font-label text-label-sm hover:border-accent whitespace-nowrap"
              >
                Close Door Note
              </button>
            </div>
          </section>
        )}

        {/* 25-Day Advent Calendar Grid */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-snow-white">
                25-Day Advent Calendar
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Open each December door up to today&apos;s date, or toggle Preview All 25 Doors above.
              </p>
            </div>
            <span className="font-label text-label-lg text-dark-tertiary tabular-nums">
              {openedDoors.length} / 25 Opened
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-md items-stretch">
            {ADVENT_SURPRISES.map((s, idx) => {
              const day = idx + 1;
              const unlocked = previewAll || day <= maxUnlockedDay;
              const isOpen = openedDoors.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleOpenDoor(day)}
                  aria-disabled={!unlocked}
                  className={`rounded-lg p-gutter-lg border ${
                    isOpen
                      ? 'bg-dark-surface-container-high border-accent/70'
                      : unlocked
                      ? 'bg-dark-surface-container border-accent/30 hover:border-accent hover:-translate-y-1'
                      : 'bg-dark-surface-container-lowest/70 border-dark-outline-variant/30 opacity-65 cursor-not-allowed'
                  } transition-all duration-state-change flex flex-col items-center justify-center gap-gutter-xs text-center min-h-[120px]`}
                >
                  <span
                    className={`font-mono text-headline-md tabular-nums ${
                      isOpen ? 'text-accent' : 'text-snow-white'
                    }`}
                  >
                    {day}
                  </span>
                  <span
                    className={`font-label text-label-sm ${
                      isOpen
                        ? 'text-dark-secondary'
                        : unlocked
                        ? 'text-dark-tertiary'
                        : 'text-dark-on-surface-variant'
                    }`}
                  >
                    {isOpen ? s.type : unlocked ? 'Open Door' : `Dec ${day}`}
                  </span>
                  <Icon
                    name={isOpen ? 'auto_awesome' : unlocked ? 'door_front' : 'lock'}
                    className={`w-4 h-4 ${isOpen ? 'text-accent' : 'text-dark-on-surface-variant'}`}
                  />
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
