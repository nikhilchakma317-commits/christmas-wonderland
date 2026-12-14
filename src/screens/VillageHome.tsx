import React, { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { STITCH_IMAGES } from '../data/assets';
import { ScreenId } from '../types';
import { getChristmasCountdown, safeGet, safeSet } from '../utils/storage';

interface VillageHomeProps {
  onNavigate: (screen: ScreenId) => void;
  radioPlaying: boolean;
  onStartRadio: () => void;
}

const SNOWMAN_JOKES = [
  'Barnaby says: "What do snowmen eat for breakfast? Frosted Flakes!"',
  'Barnaby says: "Why was the snowman looking through the carrots? He was picking his nose!"',
  'Barnaby says: "I tried to catch some fog earlier. I mist!"',
];

const SURPRISE_META = [
  { id: 'star', label: 'North Star Wish', hint: 'Tap the twinkling star in the top-right sky of the hero banner.' },
  { id: 'tree', label: 'Enchanted Village Tree', hint: 'Tap the Christmas tree in Village Square or press Sparkle Village Tree.' },
  { id: 'snowman', label: 'Barnaby the Snowman', hint: 'Tap Barnaby the Snowman in Village Square to hear a winter joke.' },
  { id: 'stray-gift', label: 'Stray Village Gift', hint: 'Tap "Spot the Stray Gift" near the Village Map heading.' },
];

export const VillageHome: React.FC<VillageHomeProps> = ({
  onNavigate,
  radioPlaying,
  onStartRadio,
}) => {
  const [countdown, setCountdown] = useState(() => getChristmasCountdown());
  const [discoveredEggs, setDiscoveredEggs] = useState<string[]>(() =>
    safeGet<string[]>('cw_eggs', [])
  );
  const [treeSparkling, setTreeSparkling] = useState(false);
  const [jokeIdx, setJokeIdx] = useState(0);
  const [toastText, setToastText] = useState(
    'Click the Christmas tree to toggle its enchanted lights, or tap Barnaby for a winter joke.'
  );
  const [cookies, setCookies] = useState<number>(() => safeGet<number>('cw_cookies', 0));
  const [activeModal, setActiveModal] = useState<'santas-house' | 'radio-station' | 'surprises' | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getChristmasCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const recordEgg = (id: string, message: string) => {
    setDiscoveredEggs((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      safeSet('cw_eggs', next);
      return next;
    });
    setToastText(message);
  };

  const handleToggleTree = () => {
    const next = !treeSparkling;
    setTreeSparkling(next);
    recordEgg(
      'tree',
      next
        ? 'The village tree lights are shimmering in golden harmony!'
        : 'You discovered the Enchanted Village Tree!'
    );
  };

  const handleSnowmanClick = () => {
    recordEgg('snowman', SNOWMAN_JOKES[jokeIdx % SNOWMAN_JOKES.length]);
    setJokeIdx((prev) => prev + 1);
  };

  const handleLeaveCookie = () => {
    setCookies((prev) => {
      const next = prev + 1;
      safeSet('cw_cookies', next);
      return next;
    });
  };

  const scrollToVillage = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById('village');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden bg-dark-surface pb-28">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 w-full bg-dark-surface/85 backdrop-blur-md border-b border-accent/20">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-gutter-sm group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full px-gutter-xs whitespace-nowrap shrink-0"
          >
            <Icon name="star" filled className="w-6 h-6 text-accent" />
            <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap shrink-0">
              Christmas Wonderland
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => onNavigate('countdown')}
              className="font-label text-label-lg text-dark-on-surface hover:text-accent hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Countdown
            </button>
            <a
              href="#village"
              onClick={scrollToVillage}
              className="font-label text-label-lg text-dark-on-surface hover:text-accent hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Village Map
            </a>
            <button
              type="button"
              onClick={() => onNavigate('gift-room')}
              className="font-label text-label-lg text-dark-on-surface hover:text-accent hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Gift Room
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wish-wall')}
              className="font-label text-label-lg text-dark-on-surface hover:text-accent hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Wish Wall
            </button>
            <button
              type="button"
              onClick={() => onNavigate('secret-messages')}
              className="font-label text-label-lg text-dark-on-surface hover:text-accent hover:underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Secret Notes
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => setActiveModal('surprises')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-accent/35 text-dark-tertiary font-label text-label-sm hover:border-accent transition-colors duration-state-change whitespace-nowrap shrink-0"
              title="Discover all 4 hidden village surprises"
            >
              <Icon name="auto_awesome" className="w-4 h-4 text-accent" />
              <span className="tabular-nums">{discoveredEggs.length} / 4 Surprises</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 flex flex-col">
        {/* Magical Hero Section */}
        <section className="relative w-full min-h-[680px] flex items-center py-section px-gutter-lg overflow-hidden border-b border-accent/20">
          <SafeImage
            src={STITCH_IMAGES.heroVillage}
            alt="Snowy Christmas village glowing with warm lantern light under a midnight starry sky"
            className="absolute inset-0 w-full h-full object-cover object-center"
            fallbackIcon="cottage"
          />
          {/* Midnight Gradient Scrim */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-dark-surface-container-lowest/95 via-dark-surface/90 to-dark-surface/55"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-dark-surface via-transparent to-dark-surface-container-lowest/60"
            aria-hidden="true"
          />

          {/* Flying Santa's Sleigh */}
          <div className="pointer-events-none absolute top-14 left-0 z-10 animate-sleigh" aria-hidden="true">
            <svg
              width="150"
              height="44"
              viewBox="0 0 150 44"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-accent opacity-90 drop-shadow"
            >
              <path
                d="M18 32C28 32 38 26 45 20L52 24C44 33 31 38 14 38H8C5 38 4 34 7 33C11 32 14 32 18 32Z"
                fill="currentColor"
              />
              <path d="M22 28H42L46 18H26L22 28Z" fill="#C41E3A" />
              <circle cx="34" cy="14" r="4" fill="#F8FAFC" />
              <path
                d="M48 22C68 20 92 18 118 16"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <path
                d="M95 16L101 10L104 14L109 11L106 18L111 22H97L95 16Z"
                fill="currentColor"
              />
              <path
                d="M120 14L126 8L129 12L134 9L131 16L136 20H122L120 14Z"
                fill="currentColor"
              />
              <circle cx="137" cy="15" r="2" fill="#C41E3A" />
            </svg>
          </div>

          {/* Clickable Magic North Star (Easter Egg #1) */}
          <button
            type="button"
            onClick={() =>
              recordEgg(
                'star',
                'You wished upon the North Star! May your holidays glow with warmth.'
              )
            }
            aria-label="Wish upon the North Star"
            className="absolute top-12 right-10 sm:right-16 z-20 p-gutter-sm rounded-full text-accent hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-transform duration-state-change animate-twinkle"
          >
            <Icon name="spark" filled className="w-8 h-8" />
          </button>

          <div className="relative z-20 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            {/* Left Hero Copy & Live Countdown */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-gutter-xs text-label-sm text-dark-tertiary">
                <Icon name="ac_unit" className="w-4 h-4 text-accent" />
                <span>North Pole Square · Season {countdown.targetYear}</span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-snow-white text-balance drop-shadow-lg">
                Christmas Wonderland
              </h1>

              <p className="font-body text-body-lg text-dark-on-surface max-w-prose text-pretty">
                Step beneath the lantern-lit archway into a snowy storybook village. Open wrapped
                surprises, mail a letter to Santa, shake the crystal snow globe, and capture festive
                memories with friends.
              </p>

              {/* Live Christmas Countdown */}
              <div className="rounded-lg bg-dark-surface-container/85 backdrop-blur-md border border-accent/30 p-gutter-lg max-w-xl shadow-2xl">
                <div className="flex items-center justify-between gap-gutter-sm mb-gutter-md">
                  <span className="font-label text-label-lg text-dark-tertiary flex items-center gap-gutter-xs">
                    <Icon name="hourglass_top" className="w-4 h-4" />
                    <span>
                      {countdown.isChristmasDay
                        ? 'Merry Christmas! Today is the Day!'
                        : 'Countdown to Christmas Day'}
                    </span>
                  </span>
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    Dec 25, {countdown.targetYear}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-gutter-sm md:gap-gutter-md text-center">
                  <div className="rounded-md bg-dark-surface-container-lowest/90 border border-dark-outline-variant/40 py-gutter-md px-gutter-xs">
                    <div className="font-mono text-headline-md md:text-mono-lg text-snow-white tabular-nums">
                      {countdown.days}
                    </div>
                    <div className="font-label text-label-sm text-dark-on-surface-variant">
                      Days
                    </div>
                  </div>
                  <div className="rounded-md bg-dark-surface-container-lowest/90 border border-dark-outline-variant/40 py-gutter-md px-gutter-xs">
                    <div className="font-mono text-headline-md md:text-mono-lg text-snow-white tabular-nums">
                      {countdown.hours}
                    </div>
                    <div className="font-label text-label-sm text-dark-on-surface-variant">
                      Hours
                    </div>
                  </div>
                  <div className="rounded-md bg-dark-surface-container-lowest/90 border border-dark-outline-variant/40 py-gutter-md px-gutter-xs">
                    <div className="font-mono text-headline-md md:text-mono-lg text-snow-white tabular-nums">
                      {countdown.minutes}
                    </div>
                    <div className="font-label text-label-sm text-dark-on-surface-variant">
                      Minutes
                    </div>
                  </div>
                  <div className="rounded-md bg-dark-surface-container-lowest/90 border border-dark-outline-variant/40 py-gutter-md px-gutter-xs">
                    <div className="font-mono text-headline-md md:text-mono-lg text-accent tabular-nums">
                      {countdown.seconds}
                    </div>
                    <div className="font-label text-label-sm text-dark-on-surface-variant">
                      Seconds
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <a
                  href="#village"
                  onClick={scrollToVillage}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/50 shadow-xl hover:bg-dark-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95 transition-transform duration-state-change whitespace-nowrap shrink-0"
                >
                  <Icon name="explore" className="w-5 h-5" />
                  <span>Enter Christmas Wonderland</span>
                </a>

                <button
                  type="button"
                  onClick={handleToggleTree}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-dark-surface-container-high/90 backdrop-blur-md text-dark-tertiary font-label text-label-lg border border-accent/45 hover:bg-dark-surface-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95 transition-transform duration-state-change whitespace-nowrap shrink-0"
                >
                  <Icon name="park" className="w-5 h-5" />
                  <span>Sparkle Village Tree</span>
                </button>
              </div>
            </div>

            {/* Right Interactive Tree & Snowman Stage */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="relative w-full max-w-md rounded-xl bg-dark-surface-container/75 backdrop-blur-md border border-accent/30 p-gutter-xl shadow-2xl flex flex-col items-center gap-gutter-md">
                <div className="flex items-center justify-between w-full">
                  <span className="font-label text-label-sm text-dark-tertiary uppercase tracking-wider">
                    Village Square
                  </span>
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    Tap tree or snowman
                  </span>
                </div>

                <div className="relative flex items-end justify-center gap-gutter-lg py-gutter-md">
                  {/* Interactive Christmas Tree (Easter Egg #2) */}
                  <button
                    type="button"
                    onClick={handleToggleTree}
                    aria-label="Sparkle the Christmas tree lights"
                    className="group relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg p-gutter-sm transition-transform duration-state-change hover:scale-105 active:scale-95"
                  >
                    <svg
                      width="168"
                      height="210"
                      viewBox="0 0 168 210"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M84 6L89.5 18.5L103 20L93 29.5L95.5 43L84 36.5L72.5 43L75 29.5L65 20L78.5 18.5L84 6Z"
                        fill="#E9C349"
                        className="transition-opacity duration-state-change"
                        style={{
                          filter: treeSparkling ? 'drop-shadow(0 0 10px #E9C349)' : 'none',
                        }}
                      />
                      <path d="M84 32L122 84H46L84 32Z" fill="#165B33" />
                      <path d="M84 66L138 128H30L84 66Z" fill="#165B33" />
                      <path d="M84 104L152 174H16L84 104Z" fill="#07522B" />
                      <rect x="72" y="174" width="24" height="28" rx="4" fill="#5B4040" />
                      {[
                        { cx: 84, cy: 64, r: 5, fill: '#C41E3A' },
                        { cx: 68, cy: 102, r: 5.5, fill: '#E9C349' },
                        { cx: 102, cy: 108, r: 5, fill: '#FFB3B4' },
                        { cx: 52, cy: 146, r: 6, fill: '#E9C349' },
                        { cx: 84, cy: 138, r: 6, fill: '#C41E3A' },
                        { cx: 116, cy: 150, r: 5.5, fill: '#92D6A3' },
                        { cx: 66, cy: 164, r: 5, fill: '#FFB3B4' },
                        { cx: 104, cy: 166, r: 5, fill: '#E9C349' },
                      ].map((light, idx) => (
                        <circle
                          key={idx}
                          cx={light.cx}
                          cy={light.cy}
                          r={light.r}
                          fill={light.fill}
                          style={{
                            transition: 'opacity 0.25s ease',
                            opacity: treeSparkling ? (idx % 2 === 0 ? 1 : 0.45) : 1,
                          }}
                        />
                      ))}
                    </svg>
                  </button>

                  {/* Interactive Snowman (Easter Egg #3) */}
                  <button
                    type="button"
                    onClick={handleSnowmanClick}
                    aria-label="Say hello to Barnaby the Snowman"
                    className="group relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg p-gutter-xs transition-transform duration-state-change hover:scale-105 active:scale-95"
                  >
                    <svg
                      width="86"
                      height="126"
                      viewBox="0 0 86 126"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect
                        x="27"
                        y="8"
                        width="32"
                        height="18"
                        rx="3"
                        fill="#131A33"
                        stroke="#D4AF37"
                        strokeWidth="1.5"
                      />
                      <rect x="20" y="24" width="46" height="5" rx="2.5" fill="#C41E3A" />
                      <circle cx="43" cy="43" r="16" fill="#F8FAFC" />
                      <circle cx="38" cy="40" r="2" fill="#131A33" />
                      <circle cx="48" cy="40" r="2" fill="#131A33" />
                      <path d="M43 44L54 46L43 49V44Z" fill="#D4AF37" />
                      <rect x="29" y="56" width="28" height="7" rx="3.5" fill="#C41E3A" />
                      <rect x="46" y="61" width="7" height="16" rx="3" fill="#C41E3A" />
                      <circle cx="43" cy="84" r="24" fill="#F8FAFC" />
                      <circle cx="43" cy="77" r="2.5" fill="#131A33" />
                      <circle cx="43" cy="87" r="2.5" fill="#131A33" />
                      <circle cx="43" cy="97" r="2.5" fill="#131A33" />
                    </svg>
                  </button>
                </div>

                <div
                  role="status"
                  className="w-full rounded-md bg-dark-surface-container-lowest/90 border border-accent/25 px-gutter-md py-gutter-sm text-center"
                >
                  <p className="font-body text-body-md text-dark-on-surface">{toastText}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Christmas Village Navigation Map */}
        <section
          id="village"
          className="max-w-7xl mx-auto w-full px-gutter-lg py-section flex flex-col gap-gutter-xl"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-sm uppercase tracking-wider text-accent">
                Interactive Village Map
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-snow-white text-balance">
                Explore the Landmarks of Christmas Wonderland
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                Every cottage, studio, and garden holds its own interactive holiday experience.
                Choose a destination below to step inside.
              </p>
            </div>
            {/* Hidden Gift Easter Egg (#4) */}
            <button
              type="button"
              onClick={() =>
                recordEgg(
                  'stray-gift',
                  'Found the Stray Gift! Inside is a golden ticket for hot cocoa at Santa’s House.'
                )
              }
              className="inline-flex items-center gap-gutter-xs self-start md:self-auto px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container border border-accent/30 text-dark-tertiary font-label text-label-sm hover:border-accent transition-colors duration-state-change animate-gift-bounce whitespace-nowrap shrink-0"
            >
              <Icon
                name="featured_seasonal_and_gifts"
                className="w-4 h-4 text-christmas-red"
              />
              <span>Spot the Stray Gift</span>
            </button>
          </div>

          {/* 9 Village Locations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {/* 1. Santa's House */}
            <button
              type="button"
              onClick={() => setActiveModal('santas-house')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 overflow-hidden shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col"
            >
              <SafeImage
                src={STITCH_IMAGES.santasHouse}
                alt="Warmly lit Santa's House cottage in the snow"
                className="w-full h-44 object-cover"
                fallbackIcon="cottage"
                fallbackLabel="Santa's House"
              />
              <div className="p-gutter-lg flex-1 w-full flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h3 className="font-headline text-headline-md text-snow-white">
                      Santa&apos;s House
                    </h3>
                    <Icon name="cottage" className="w-5 h-5 text-accent" />
                  </div>
                  <p className="font-body text-body-md text-dark-on-surface">
                    Step by the hearth, leave warm cookies for Santa, and read his personal North
                    Pole welcome note.
                  </p>
                </div>
                <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                  <span>Visit Parlor</span>
                  <Icon name="arrow_forward" className="w-4 h-4" />
                </span>
              </div>
            </button>

            {/* 2. Christmas Photo Studio */}
            <button
              type="button"
              onClick={() => onNavigate('photo-booth')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 overflow-hidden shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col"
            >
              <SafeImage
                src={STITCH_IMAGES.photoBooth}
                alt="Festive vintage Christmas Photo Studio booth"
                className="w-full h-44 object-cover"
                fallbackIcon="photo_camera"
                fallbackLabel="Christmas Photo Studio"
              />
              <div className="p-gutter-lg flex-1 w-full flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h3 className="font-headline text-headline-md text-snow-white">
                      Christmas Photo Studio
                    </h3>
                    <Icon name="photo_camera" className="w-5 h-5 text-accent" />
                  </div>
                  <p className="font-body text-body-md text-dark-on-surface">
                    Snap live camera portraits or 4-shot photo strips with Santa hats, frames, and
                    twinkling stickers.
                  </p>
                </div>
                <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                  <span>Open Photo Booth</span>
                  <Icon name="arrow_forward" className="w-4 h-4" />
                </span>
              </div>
            </button>

            {/* 3. Snow Globe Garden */}
            <button
              type="button"
              onClick={() => onNavigate('snow-globe')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 overflow-hidden shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col"
            >
              <SafeImage
                src={STITCH_IMAGES.snowGlobe}
                alt="Crystal snow globe with miniature village inside"
                className="w-full h-44 object-cover"
                fallbackIcon="snowing"
                fallbackLabel="Snow Globe Garden"
              />
              <div className="p-gutter-lg flex-1 w-full flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h3 className="font-headline text-headline-md text-snow-white">
                      Snow Globe Garden
                    </h3>
                    <Icon name="snowing" className="w-5 h-5 text-accent" />
                  </div>
                  <p className="font-body text-body-md text-dark-on-surface">
                    Shake the crystal snow globe to swirl shimmering flurries around the miniature
                    winter village.
                  </p>
                </div>
                <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                  <span>Shake Snow Globe</span>
                  <Icon name="arrow_forward" className="w-4 h-4" />
                </span>
              </div>
            </button>

            {/* 4. Gift Room */}
            <button
              type="button"
              onClick={() => onNavigate('gift-room')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 p-gutter-lg shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-headline text-headline-md text-snow-white">Gift Room</h3>
                  <Icon name="redeem" className="w-6 h-6 text-christmas-red" />
                </div>
                <p className="font-body text-body-md text-dark-on-surface">
                  Unwrap ribboned Christmas presents to uncover heartwarming quotes, rare golden
                  keepsakes, and funny notes.
                </p>
              </div>
              <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                <span>Unwrap Gifts</span>
                <Icon name="arrow_forward" className="w-4 h-4" />
              </span>
            </button>

            {/* 5. Letter Post Office */}
            <button
              type="button"
              onClick={() => onNavigate('letters-to-santa')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 p-gutter-lg shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-headline text-headline-md text-snow-white">
                    Letter Post Office
                  </h3>
                  <Icon name="mail" className="w-6 h-6 text-accent" />
                </div>
                <p className="font-body text-body-md text-dark-on-surface">
                  Write a letter to Santa, seal it in a wax-stamped envelope, and choose to share it
                  or keep it private.
                </p>
              </div>
              <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                <span>Write to Santa</span>
                <Icon name="arrow_forward" className="w-4 h-4" />
              </span>
            </button>

            {/* 6. Memory House */}
            <button
              type="button"
              onClick={() => onNavigate('memory-lane')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 p-gutter-lg shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-headline text-headline-md text-snow-white">Memory House</h3>
                  <Icon name="photo_library" className="w-6 h-6 text-dark-secondary" />
                </div>
                <p className="font-body text-body-md text-dark-on-surface">
                  Browse Polaroid-style holiday keepsakes and pin your own cherished Christmas memory
                  to the scrapbook.
                </p>
              </div>
              <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                <span>Open Scrapbook</span>
                <Icon name="arrow_forward" className="w-4 h-4" />
              </span>
            </button>

            {/* 7. Christmas Game Arcade */}
            <button
              type="button"
              onClick={() => onNavigate('adventure-game')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 p-gutter-lg shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-headline text-headline-md text-snow-white">
                    Christmas Game Arcade
                  </h3>
                  <Icon name="sports_esports" className="w-6 h-6 text-accent" />
                </div>
                <p className="font-body text-body-md text-dark-on-surface">
                  Play &ldquo;Help Santa Save Christmas!&rdquo;—gather falling stars and lost
                  presents to unlock festive achievements.
                </p>
              </div>
              <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                <span>Play Mini-Game</span>
                <Icon name="arrow_forward" className="w-4 h-4" />
              </span>
            </button>

            {/* 8. Christmas Radio Station */}
            <button
              type="button"
              onClick={() => setActiveModal('radio-station')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 p-gutter-lg shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-headline text-headline-md text-snow-white">
                    Christmas Radio Station
                  </h3>
                  <Icon name="radio" className="w-6 h-6 text-christmas-red" />
                </div>
                <p className="font-body text-body-md text-dark-on-surface">
                  Tune into music-box carols, cozy fireplace crackles, and winter wind ambience
                  while you explore.
                </p>
              </div>
              <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                <span>Tune Radio</span>
                <Icon name="arrow_forward" className="w-4 h-4" />
              </span>
            </button>

            {/* 9. Christmas Wish Wall */}
            <button
              type="button"
              onClick={() => onNavigate('wish-wall')}
              className="text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border border-accent/25 p-gutter-lg shadow-lg hover:bg-dark-surface-container-high hover:border-accent/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-headline text-headline-md text-snow-white">
                    Christmas Wish Wall
                  </h3>
                  <Icon name="nights_stay" className="w-6 h-6 text-accent" />
                </div>
                <p className="font-body text-body-md text-dark-on-surface">
                  Hang your glowing holiday wish on the village lantern wall and send warmth to
                  wishes from others.
                </p>
              </div>
              <span className="font-label text-label-lg text-dark-tertiary inline-flex items-center gap-gutter-xs">
                <span>View Wish Wall</span>
                <Icon name="arrow_forward" className="w-4 h-4" />
              </span>
            </button>
          </div>

          {/* Quick-access Banner for Countdown Universe & Secret Christmas Messages */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <button
              type="button"
              onClick={() => onNavigate('countdown')}
              className="text-left rounded-lg bg-dark-surface-container/90 border border-accent/25 p-gutter-lg hover:bg-dark-surface-container-high hover:border-accent/70 transition-all duration-state-change flex items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-md">
                <Icon name="hourglass_top" className="w-7 h-7 text-accent shrink-0" />
                <div>
                  <h3 className="font-headline text-title-lg text-snow-white">
                    Countdown Universe &amp; 25-Day Advent Calendar
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    Open December doors for daily quotes, activities, and golden ornaments.
                  </p>
                </div>
              </div>
              <Icon name="arrow_forward" className="w-5 h-5 text-dark-tertiary shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('secret-messages')}
              className="text-left rounded-lg bg-dark-surface-container/90 border border-accent/25 p-gutter-lg hover:bg-dark-surface-container-high hover:border-accent/70 transition-all duration-state-change flex items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-md">
                <Icon name="mark_email_unread" className="w-7 h-7 text-christmas-red shrink-0" />
                <div>
                  <h3 className="font-headline text-title-lg text-snow-white">
                    Secret Christmas Messages
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    Seal personalized holiday notes across five moods or break a wax seal.
                  </p>
                </div>
              </div>
              <Icon name="arrow_forward" className="w-5 h-5 text-dark-tertiary shrink-0" />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-accent/20 bg-dark-surface-container-lowest py-gutter-xl px-gutter-lg mt-gutter-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-gutter-md pb-16 md:pb-0">
          <div className="flex items-center gap-gutter-sm">
            <Icon name="star" filled className="w-5 h-5 text-accent" />
            <span className="font-headline text-title-lg text-snow-white">
              Christmas Wonderland
            </span>
          </div>
          <p className="font-body text-body-md text-dark-on-surface-variant text-center">
            Created with love by Nikhil
          </p>
        </div>
      </footer>

      {/* Interactive Modals */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-dark-surface-container-lowest/80 backdrop-blur-md"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-dark-surface-container-high border border-accent/40 p-gutter-xl shadow-2xl flex flex-col gap-gutter-lg">
            <div className="flex items-start justify-between gap-gutter-md border-b border-dark-outline-variant/50 pb-gutter-md">
              <div>
                <span className="font-label text-label-sm text-accent uppercase tracking-wider">
                  {activeModal === 'santas-house'
                    ? 'North Pole Square'
                    : activeModal === 'radio-station'
                    ? 'North Pole Broadcast'
                    : 'Village Easter Eggs'}
                </span>
                <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-snow-white">
                  {activeModal === 'santas-house'
                    ? "Santa's House"
                    : activeModal === 'radio-station'
                    ? 'Christmas Radio Station'
                    : 'Hidden Village Surprises'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant/60 hover:border-accent transition-colors duration-state-change shrink-0"
              >
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>

            {activeModal === 'santas-house' && (
              <div className="flex flex-col gap-gutter-md">
                <SafeImage
                  src={STITCH_IMAGES.santasHouse}
                  alt="Warmly lit Santa's House hearth"
                  className="w-full h-48 object-cover rounded-md border border-accent/25"
                  fallbackIcon="cottage"
                />
                <p className="font-body text-body-md text-dark-on-surface">
                  Welcome inside! The fireplace is crackling and Santa is checking the sleigh route
                  before midnight takeoff.
                </p>
                <div className="rounded-lg bg-dark-surface-container p-gutter-lg border border-accent/25 flex items-center justify-between gap-gutter-md">
                  <div>
                    <p className="font-label text-label-lg text-snow-white">
                      Cookies Left for Santa
                    </p>
                    <p className="font-mono text-headline-md text-accent tabular-nums">{cookies}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLeaveCookie}
                    className="px-gutter-lg py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg hover:bg-dark-primary-container transition-colors whitespace-nowrap shrink-0"
                  >
                    Leave a Cookie
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'radio-station' && (
              <div className="flex flex-col gap-gutter-md">
                <p className="font-body text-body-md text-dark-on-surface">
                  Use the floating Christmas Radio player in the bottom-right corner anytime while
                  exploring the village, or start the music-box stream right here.
                </p>
                <div className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={onStartRadio}
                    className="inline-flex items-center gap-gutter-xs px-gutter-xl py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg hover:bg-dark-primary-container transition-colors"
                  >
                    <Icon name={radioPlaying ? 'pause' : 'play_arrow'} className="w-5 h-5" filled />
                    <span>{radioPlaying ? 'Pause Music Box Stream' : 'Start Music Box Stream'}</span>
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'surprises' && (
              <div className="flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  Discover all four hidden surprises scattered across the village home page:
                </p>
                {SURPRISE_META.map((item) => {
                  const found = discoveredEggs.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-md p-gutter-md border flex items-center justify-between gap-gutter-md ${
                        found
                          ? 'bg-dark-secondary-container/40 border-accent/50'
                          : 'bg-dark-surface-container border-dark-outline-variant/40'
                      }`}
                    >
                      <div>
                        <p className="font-label text-label-lg text-snow-white">{item.label}</p>
                        <p className="font-body text-body-md text-dark-on-surface-variant">
                          {item.hint}
                        </p>
                      </div>
                      <span
                        className={`font-label text-label-sm shrink-0 ${
                          found ? 'text-dark-secondary' : 'text-dark-on-surface-variant'
                        }`}
                      >
                        {found ? 'Found' : 'Hidden'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
