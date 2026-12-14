import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { playGiftChime } from '../utils/audio';
import { safeGet, safeSet } from '../utils/storage';

interface GiftRoomProps {
  onBack: () => void;
}

interface GiftData {
  id: string;
  name: string;
  subtitle: string;
  boxColor: string;
  ribbonColor: string;
  rarity: string;
  title: string;
  message: string;
}

const GIFTS: GiftData[] = [
  {
    id: 'crimson-velvet',
    name: 'Crimson Velvet Box',
    subtitle: 'Wrapped with golden satin ribbon',
    boxColor: '#C41E3A',
    ribbonColor: '#D4AF37',
    rarity: 'Christmas Quote',
    title: 'Warmth of the Season',
    message:
      '"Christmas waves a magic wand over this world, and behold, everything is softer and more beautiful." — Norman Vincent Peale',
  },
  {
    id: 'forest-pine',
    name: 'Evergreen Pine Parcel',
    subtitle: 'Tied with snowy white twine',
    boxColor: '#165B33',
    ribbonColor: '#F8FAFC',
    rarity: 'Warm Compliment',
    title: 'A Note Just for You',
    message:
      'Your kindness and warmth make every room brighter than a thousand fairy lights. The world is genuinely happier with you in it!',
  },
  {
    id: 'candy-cane',
    name: 'Peppermint Stripe Box',
    subtitle: 'Straight from the Elf Workshop',
    boxColor: '#9E0027',
    ribbonColor: '#FFB3B4',
    rarity: 'Funny Elf Dispatch',
    title: 'Official Nice List Audit',
    message:
      'Breaking North Pole news: Santa checked the list twice and confirmed you are 100% cleared for extra gingerbread cookies tonight.',
  },
  {
    id: 'midnight-frost',
    name: 'Midnight Starlight Box',
    subtitle: 'Dusted with winter silver',
    boxColor: '#212942',
    ribbonColor: '#92D6A3',
    rarity: 'Digital Holiday Card',
    title: 'Postcard from North Pole Square',
    message:
      'May your cocoa stay steaming, your hearth stay glowing, and your favorite people gather close this Christmas Eve.',
  },
  {
    id: 'golden-bell',
    name: 'Golden Sleigh Bell Box',
    subtitle: 'Shimmering candlelight wrap',
    boxColor: '#735C00',
    ribbonColor: '#E9C349',
    rarity: 'Little Surprise',
    title: 'Hot Cocoa Pass',
    message:
      'Redeemable immediately: take five quiet minutes, put on your favorite carol, and enjoy something warm and sweet.',
  },
  {
    id: 'royal-keepsake',
    name: 'Royal North Star Chest',
    subtitle: 'Rare collector’s holiday box',
    boxColor: '#131A33',
    ribbonColor: '#D4AF37',
    rarity: 'Rare Golden Gift',
    title: 'The Golden Sleigh Key',
    message:
      'You unlocked the rarest gift in the room! Share this golden wish with a friend to pass along a spark of Christmas wonder.',
  },
];

export const GiftRoom: React.FC<GiftRoomProps> = ({ onBack }) => {
  const [openedIds, setOpenedIds] = useState<string[]>(() =>
    safeGet<string[]>('cw_opened_gifts', [])
  );
  const [activeGift, setActiveGift] = useState<GiftData | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [feedback, setFeedback] = useState('');

  const handleOpenGift = (gift: GiftData) => {
    setOpenedIds((prev) => {
      const next = prev.includes(gift.id) ? prev : [...prev, gift.id];
      safeSet('cw_opened_gifts', next);
      return next;
    });
    if (soundEnabled) {
      playGiftChime();
    }
    setActiveGift(gift);
    setFeedback('');
  };

  const handleReset = () => {
    setOpenedIds([]);
    safeSet('cw_opened_gifts', []);
    setActiveGift(null);
    setFeedback('');
  };

  const handleCopy = async () => {
    if (!activeGift) return;
    const text = `${activeGift.title} (${activeGift.rarity}): ${activeGift.message} — from Christmas Wonderland`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setFeedback('Copied your surprise to the clipboard!');
      } else {
        setFeedback('Select and copy your surprise message above to share it.');
      }
    } catch {
      setFeedback('Select and copy your surprise message above to share it.');
    }
  };

  const handleShare = async () => {
    if (!activeGift) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: activeGift.title,
          text: `${activeGift.message} — from Christmas Wonderland`,
        });
        setFeedback('Shared your holiday surprise!');
      } catch {
        // User dismissed share sheet
      }
    } else {
      setFeedback('Use Copy Surprise to paste and share with friends!');
    }
  };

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
              <Icon name="redeem" className="w-6 h-6 text-christmas-red" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Gift Room
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-secondary-container text-dark-secondary font-label text-label-sm border border-dark-secondary/35 shrink-0 tabular-nums whitespace-nowrap"
            >
              {openedIds.length} / {GIFTS.length} Unwrapped
            </span>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-dark-outline-variant/60 text-dark-on-surface hover:border-accent font-label text-label-sm transition-colors duration-state-change shrink-0 whitespace-nowrap"
            >
              <Icon name="refresh" className="w-4 h-4" />
              <span>Re-wrap All</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-sm uppercase tracking-wider text-accent">
              Santa&apos;s Parlor · Festive Surprises
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
              The Enchanted Gift Room
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              Choose a ribboned present below to unwrap a holiday quote, heartfelt compliment, funny
              elf note, or rare golden keepsake.
            </p>
          </div>

          <label className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container border border-accent/30 cursor-pointer self-start md:self-auto shrink-0">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="rounded text-christmas-red focus:ring-accent bg-dark-surface-container-lowest border-dark-outline-variant"
            />
            <span className="font-label text-label-sm text-dark-on-surface whitespace-nowrap">
              Magical Chime Sound
            </span>
          </label>
        </section>

        {/* Active Surprise Reveal Stage */}
        {activeGift && (
          <section
            key={activeGift.id}
            className="rounded-xl bg-dark-surface-container-high/95 backdrop-blur-md border border-accent/50 p-gutter-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg animate-reveal"
          >
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <div className="flex items-center gap-gutter-sm text-label-sm">
                <span className="font-label text-accent uppercase tracking-wider">
                  {activeGift.rarity}
                </span>
                <span aria-hidden="true" className="text-dark-on-surface-variant">
                  ·
                </span>
                <span className="font-label text-dark-on-surface-variant">{activeGift.name}</span>
              </div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-snow-white">
                {activeGift.title}
              </h2>
              <p className="font-body text-body-lg text-dark-on-surface text-pretty">
                {activeGift.message}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/40 hover:bg-dark-primary-container transition-colors duration-state-change whitespace-nowrap"
              >
                <Icon name="content_copy" className="w-4 h-4" />
                <span>Copy Surprise</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-dark-surface-container text-dark-tertiary font-label text-label-lg border border-accent/40 hover:border-accent transition-colors duration-state-change whitespace-nowrap"
              >
                <Icon name="share" className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </section>
        )}

        {feedback && (
          <p className="font-body text-body-md text-dark-tertiary" role="status">
            {feedback}
          </p>
        )}

        {/* 6 Decorated Gift Boxes Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {GIFTS.map((g) => {
            const isOpen = openedIds.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => handleOpenGift(g)}
                className={`gift-card text-center h-full rounded-xl bg-dark-surface-container/90 backdrop-blur-md border ${
                  isOpen ? 'border-accent/60' : 'border-accent/25'
                } p-gutter-xl shadow-lg hover:bg-dark-surface-container-high hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-all duration-state-change cursor-pointer flex flex-col items-center justify-between gap-gutter-md`}
              >
                <div className="w-full flex items-center justify-between">
                  <span
                    className={`font-label text-label-sm ${
                      isOpen ? 'text-dark-secondary' : 'text-accent'
                    } uppercase tracking-wider`}
                  >
                    {isOpen ? 'Unwrapped' : 'Tap to Open'}
                  </span>
                  <Icon
                    name={isOpen ? 'check_circle' : 'redeem'}
                    className={`w-4 h-4 ${
                      isOpen ? 'text-dark-secondary' : 'text-dark-on-surface-variant'
                    }`}
                  />
                </div>

                <svg
                  className="gift-box-svg transition-transform duration-surface-enter"
                  width="128"
                  height="120"
                  viewBox="0 0 128 120"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect
                    x="20"
                    y="46"
                    width="88"
                    height="62"
                    rx="8"
                    fill={g.boxColor}
                    stroke="#D4AF37"
                    strokeWidth="1.5"
                  />
                  <rect x="56" y="46" width="16" height="62" fill={g.ribbonColor} />
                  <g
                    transform={
                      isOpen ? 'translate(0,-14) rotate(-6 64 40)' : 'translate(0,0)'
                    }
                  >
                    <rect
                      x="14"
                      y="32"
                      width="100"
                      height="18"
                      rx="5"
                      fill={g.boxColor}
                      stroke="#D4AF37"
                      strokeWidth="1.5"
                    />
                    <rect x="56" y="32" width="16" height="18" fill={g.ribbonColor} />
                    <ellipse
                      cx="52"
                      cy="24"
                      rx="14"
                      ry="8"
                      fill="none"
                      stroke={g.ribbonColor}
                      strokeWidth="5"
                    />
                    <ellipse
                      cx="76"
                      cy="24"
                      rx="14"
                      ry="8"
                      fill="none"
                      stroke={g.ribbonColor}
                      strokeWidth="5"
                    />
                    <circle cx="64" cy="28" r="6" fill={g.ribbonColor} />
                  </g>
                </svg>

                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-headline-md text-snow-white">{g.name}</h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    {g.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      </main>
    </div>
  );
};
