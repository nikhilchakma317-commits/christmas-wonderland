import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { WishItem } from '../types';
import { safeGet, safeSet } from '../utils/storage';

interface WishWallProps {
  onBack: () => void;
}

const DEFAULT_WISHES: WishItem[] = [
  {
    id: 'w1',
    name: 'Clara M.',
    text: 'Wishing everyone a peaceful, snow-dusted Christmas Eve surrounded by people they love.',
    likes: 24,
    ts: 1702500000000,
  },
  {
    id: 'w2',
    name: 'Julian & Sam',
    text: 'May every lonely heart find warmth, good company, and a hot cup of cocoa this December.',
    likes: 19,
    ts: 1702510000000,
  },
  {
    id: 'w3',
    name: 'Nora K.',
    text: 'Hoping for safe flights home so we can all bake gingerbread together on the 24th!',
    likes: 15,
    ts: 1702520000000,
  },
  {
    id: 'w4',
    name: 'Grandpa Leo',
    text: 'Health, laughter, and quiet winter mornings for our whole neighborhood.',
    likes: 31,
    ts: 1702530000000,
  },
  {
    id: 'w5',
    name: 'Aiden T.',
    text: 'Wishing for a fresh blanket of snow on Christmas morning and zero alarm clocks.',
    likes: 11,
    ts: 1702540000000,
  },
  {
    id: 'w6',
    name: 'Elena R.',
    text: 'Sending love across the miles to my sister—can’t wait to see you in the New Year!',
    likes: 17,
    ts: 1702550000000,
  },
];

const BLOCKED_TERMS = ['spam', 'http://', 'https://', 'buy now', 'promo'];

function isSafeWish(str: string): boolean {
  const lower = str.toLowerCase();
  return !BLOCKED_TERMS.some((term) => lower.includes(term));
}

export const WishWall: React.FC<WishWallProps> = ({ onBack }) => {
  const [wishes, setWishes] = useState<WishItem[]>(() =>
    safeGet<WishItem[]>('cw_wall_wishes', DEFAULT_WISHES)
  );
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    safeGet<string[]>('cw_wall_likes', [])
  );
  const [sortMode, setSortMode] = useState<'newest' | 'popular'>('newest');
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const sortedWishes = useMemo(() => {
    return [...wishes].sort((a, b) =>
      sortMode === 'popular' ? b.likes - a.likes : b.ts - a.ts
    );
  }, [wishes, sortMode]);

  const handleToggleLike = (id: string) => {
    const alreadyLiked = likedIds.includes(id);
    const nextLikes = alreadyLiked
      ? likedIds.filter((x) => x !== id)
      : [...likedIds, id];
    const nextWishes = wishes.map((w) => {
      if (w.id !== id) return w;
      return {
        ...w,
        likes: alreadyLiked ? Math.max(0, w.likes - 1) : w.likes + 1,
      };
    });
    setLikedIds(nextLikes);
    setWishes(nextWishes);
    safeSet('cw_wall_likes', nextLikes);
    safeSet('cw_wall_wishes', nextWishes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanText = text.trim();
    if (!cleanName || !cleanText) return;

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      if (!isSafeWish(`${cleanName} ${cleanText}`)) {
        setStatusMessage({
          ok: false,
          text: 'Your wish was held by moderation because it contained restricted terms or links.',
        });
        return;
      }
      const nextWish: WishItem = {
        id: `w-${Date.now()}`,
        name: cleanName,
        text: cleanText,
        likes: 1,
        ts: Date.now(),
      };
      const nextWishes = [nextWish, ...wishes];
      setWishes(nextWishes);
      safeSet('cw_wall_wishes', nextWishes);
      setStatusMessage({
        ok: true,
        text: 'Your glowing wish is now shining on the Christmas Wish Wall!',
      });
      setName('');
      setText('');
    }, 320);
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
              <Icon name="nights_stay" filled className="w-6 h-6 text-accent" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Christmas Wish Wall
              </span>
            </div>
          </div>

          <div
            className="inline-flex rounded-full bg-dark-surface-container-lowest p-gutter-xs border border-accent/30"
            role="group"
            aria-label="Sort wishes"
          >
            <button
              type="button"
              onClick={() => setSortMode('newest')}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                sortMode === 'newest'
                  ? 'bg-christmas-red text-snow-white'
                  : 'text-dark-on-surface hover:text-accent'
              }`}
            >
              Newest
            </button>
            <button
              type="button"
              onClick={() => setSortMode('popular')}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                sortMode === 'popular'
                  ? 'bg-christmas-red text-snow-white'
                  : 'text-dark-on-surface hover:text-accent'
              }`}
            >
              Most Warmth
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-label text-label-sm uppercase tracking-wider text-accent">
            Glowing Lantern Wall · Public Wishes
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
            Christmas Wish Wall
          </h1>
          <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
            Hang a glowing wish on the village lantern wall and send warmth to wishes shared by
            visitors around the world.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Wish Submission Form */}
          <div className="lg:col-span-4 rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/35 p-gutter-xl shadow-2xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-snow-white">
              Make a Christmas Wish
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-snow-white">Name or Nickname</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={32}
                  placeholder="e.g. Hannah"
                  className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-snow-white">Your Wish</span>
                <textarea
                  rows={4}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                  maxLength={240}
                  placeholder="Share a hope, blessing, or warm thought for this holiday season..."
                  className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-xl py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/50 shadow-lg hover:bg-dark-primary-container active:scale-95 transition-transform duration-state-change disabled:opacity-60 whitespace-nowrap"
              >
                <Icon name="auto_awesome" className="w-4 h-4" />
                <span>{submitting ? 'Hanging Lantern...' : 'Hang Wish Lantern'}</span>
              </button>
            </form>

            {statusMessage && (
              <div
                role="status"
                className={`rounded-lg p-gutter-md border flex items-start gap-gutter-sm ${
                  statusMessage.ok
                    ? 'bg-dark-secondary-container/80 border-dark-secondary/40 text-dark-secondary'
                    : 'bg-dark-error-container/70 border-dark-error/40 text-dark-error'
                }`}
              >
                <Icon name="check_circle" className="w-5 h-5 shrink-0" />
                <p className="font-body text-body-md">{statusMessage.text}</p>
              </div>
            )}
          </div>

          {/* Right: Glowing Wish Cards Grid */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-snow-white">
                Glowing Village Wishes
              </h2>
              <span className="font-label text-label-sm text-dark-tertiary tabular-nums">
                {sortedWishes.length} Wishes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
              {sortedWishes.map((w) => {
                const isLiked = likedIds.includes(w.id);
                return (
                  <article
                    key={w.id}
                    className={`animate-wish h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border ${
                      isLiked ? 'border-accent/65' : 'border-accent/25'
                    } p-gutter-lg shadow-lg flex flex-col justify-between gap-gutter-md`}
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-label text-label-sm text-accent uppercase tracking-wider">
                          {w.name}
                        </span>
                        <Icon name="star" filled className="w-4 h-4 text-accent" />
                      </div>
                      <p className="font-body text-body-md text-snow-white text-pretty">{w.text}</p>
                    </div>

                    <div className="flex items-center justify-end pt-gutter-xs border-t border-dark-outline-variant/35">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(w.id)}
                        aria-pressed={isLiked}
                        className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border transition-colors duration-state-change ${
                          isLiked
                            ? 'bg-christmas-red/25 border-christmas-red text-snow-white'
                            : 'bg-dark-surface-container-lowest border-dark-outline-variant/50 text-dark-on-surface hover:border-accent'
                        }`}
                      >
                        <Icon
                          name="favorite"
                          filled={isLiked}
                          className="w-4 h-4 text-christmas-red"
                        />
                        <span className="font-label text-label-sm tabular-nums">{w.likes}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
