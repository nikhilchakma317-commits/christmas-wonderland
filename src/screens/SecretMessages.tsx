import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { SecretCategory, SecretEnvelope } from '../types';
import { safeGet, safeSet } from '../utils/storage';

interface SecretMessagesProps {
  onBack: () => void;
}

const CATEGORIES: SecretCategory[] = [
  'Heartwarming',
  'Romantic',
  'Friendly',
  'Funny',
  'Motivational',
];

const RANDOM_LIBRARY: Record<SecretCategory, string[]> = {
  Heartwarming: [
    'May your home be filled with the quiet comfort of candlelight, laughter, and people who know you by heart.',
    'Even in the coldest December night, your kindness warms everyone lucky enough to cross your path.',
  ],
  Romantic: [
    'Every twinkling light in the village reminds me of the warmth I feel whenever you are near. Merry Christmas, my favorite person.',
    'All I want under the Christmas tree this year is another winter evening with your hand in mine.',
  ],
  Friendly: [
    'Here is to another year of inside jokes, late-night cocoa runs, and adventures together. Merry Christmas, friend!',
    'You deserve a holiday packed with good food, zero stress, and the coziest sweater you own.',
  ],
  Funny: [
    'I told Santa you were on the Nice List, so you owe me at least two gingerbread cookies as a finder’s fee.',
    'May your Christmas sweater be delightfully tacky and your holiday nap completely uninterrupted.',
  ],
  Motivational: [
    'As this year closes, be proud of every quiet step you took. Brighter mornings and bold new chapters await you!',
    'Carry the steadiness and courage you built this year into a joyful, luminous New Year.',
  ],
};

const DEFAULT_ENVELOPES: SecretEnvelope[] = [
  {
    id: 'e1',
    category: 'Heartwarming',
    to: 'Everyone',
    from: 'North Pole Host',
    text: RANDOM_LIBRARY.Heartwarming[0],
    opened: false,
  },
  {
    id: 'e2',
    category: 'Romantic',
    to: 'My Starlight',
    from: 'Yours Always',
    text: RANDOM_LIBRARY.Romantic[0],
    opened: false,
  },
  {
    id: 'e3',
    category: 'Friendly',
    to: 'Bestie',
    from: 'Leo',
    text: RANDOM_LIBRARY.Friendly[0],
    opened: false,
  },
  {
    id: 'e4',
    category: 'Funny',
    to: 'Cookie Thief',
    from: 'Head Elf',
    text: RANDOM_LIBRARY.Funny[0],
    opened: false,
  },
  {
    id: 'e5',
    category: 'Motivational',
    to: 'Dreamer',
    from: 'Winter Lantern',
    text: RANDOM_LIBRARY.Motivational[0],
    opened: false,
  },
];

export const SecretMessages: React.FC<SecretMessagesProps> = ({ onBack }) => {
  const [envelopes, setEnvelopes] = useState<SecretEnvelope[]>(() =>
    safeGet<SecretEnvelope[]>('cw_secret_envelopes', DEFAULT_ENVELOPES)
  );
  const [activeCategory, setActiveCategory] = useState<SecretCategory>('Heartwarming');
  const [toName, setToName] = useState('');
  const [fromName, setFromName] = useState('');
  const [noteText, setNoteText] = useState('');
  const [currentReveal, setCurrentReveal] = useState<SecretEnvelope | null>(null);
  const [revealKey, setRevealKey] = useState(0);
  const [feedback, setFeedback] = useState('');

  const handleRandomNote = () => {
    const pool = RANDOM_LIBRARY[activeCategory] || RANDOM_LIBRARY.Heartwarming;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setNoteText(pick);
  };

  const openEnvelope = (env: SecretEnvelope) => {
    const updatedEnv = { ...env, opened: true };
    const nextEnvelopes = envelopes.map((item) =>
      item.id === env.id ? updatedEnv : item
    );
    setEnvelopes(nextEnvelopes);
    safeSet('cw_secret_envelopes', nextEnvelopes);
    setCurrentReveal(updatedEnv);
    setRevealKey((prev) => prev + 1);
    setFeedback('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const to = toName.trim();
    const from = fromName.trim();
    const text = noteText.trim();
    if (!to || !from || !text) return;

    const newEnv: SecretEnvelope = {
      id: `e-${Date.now()}`,
      category: activeCategory,
      to,
      from,
      text,
      opened: true,
    };
    const nextEnvelopes = [newEnv, ...envelopes];
    setEnvelopes(nextEnvelopes);
    safeSet('cw_secret_envelopes', nextEnvelopes);
    setCurrentReveal(newEnv);
    setRevealKey((prev) => prev + 1);
    setFeedback('');
    setToName('');
    setFromName('');
    setNoteText('');
  };

  const handleCopy = async () => {
    if (!currentReveal) return;
    const full = `Dear ${currentReveal.to}, ${currentReveal.text} — From ${currentReveal.from} (Christmas Wonderland)`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(full);
        setFeedback('Secret message copied to clipboard!');
      } else {
        setFeedback('Copy the message text above to share it!');
      }
    } catch {
      setFeedback('Copy the message text above to share it!');
    }
  };

  const handleShare = async () => {
    if (!currentReveal) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Secret Christmas Message for ${currentReveal.to}`,
          text: currentReveal.text,
        });
      } catch {
        // cancelled
      }
    } else {
      setFeedback('Use Copy to paste and share this note with friends!');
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
              <Icon name="mark_email_unread" className="w-6 h-6 text-christmas-red" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Secret Messages
              </span>
            </div>
          </div>

          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-secondary-container text-dark-secondary font-label text-label-sm border border-dark-secondary/35 shrink-0 tabular-nums whitespace-nowrap"
          >
            {envelopes.length} Envelopes
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-label text-label-sm uppercase tracking-wider text-accent">
            Wax-Sealed Notes · Whispered Wishes
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
            Secret Christmas Messages
          </h1>
          <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
            Craft a personalized holiday note or generate a festive surprise across five moods, then
            tap any sealed envelope to break the wax seal.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Message Composer */}
          <div className="lg:col-span-5 rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/30 p-gutter-xl shadow-2xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-snow-white">
              Create a Secret Message
            </h2>

            <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Message category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm border transition-colors whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-christmas-red text-snow-white border-accent/40'
                      : 'bg-dark-surface-container-high text-dark-on-surface border-dark-outline-variant/50 hover:border-accent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-snow-white">To</span>
                  <input
                    type="text"
                    value={toName}
                    onChange={(e) => setToName(e.target.value)}
                    required
                    maxLength={32}
                    placeholder="Recipient"
                    className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-snow-white">From</span>
                  <input
                    type="text"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    required
                    maxLength={32}
                    placeholder="Your name"
                    className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-snow-white">Secret Note</span>
                <textarea
                  rows={4}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  required
                  maxLength={320}
                  placeholder="Write something unforgettable, or click Generate Random below..."
                  className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>

              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={handleRandomNote}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-tertiary font-label text-label-lg border border-accent/40 hover:border-accent transition-colors duration-state-change whitespace-nowrap"
                >
                  <Icon name="auto_awesome" className="w-4 h-4" />
                  <span>Generate Random</span>
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/50 shadow-lg hover:bg-dark-primary-container active:scale-95 transition-transform duration-state-change whitespace-nowrap"
                >
                  <Icon name="lock" className="w-4 h-4" />
                  <span>Seal Envelope</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right: Interactive Sealed Envelopes & Reveal */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            {currentReveal && (
              <div
                key={revealKey}
                className="rounded-xl bg-dark-surface-container-high/95 backdrop-blur-md border border-accent/60 p-gutter-xl shadow-2xl flex flex-col gap-gutter-md animate-sparkle-reveal"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm text-accent uppercase tracking-wider">
                    {currentReveal.category}
                  </span>
                  <Icon name="celebration" className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-headline text-headline-md text-snow-white">
                  Dear {currentReveal.to},
                </h3>
                <p className="font-body text-body-lg text-dark-on-surface text-pretty">
                  {currentReveal.text}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant/40">
                  <span className="font-label text-label-lg text-dark-tertiary">
                    With warmth, {currentReveal.from}
                  </span>
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-christmas-red text-snow-white font-label text-label-sm whitespace-nowrap"
                    >
                      <Icon name="content_copy" className="w-4 h-4" />
                      <span>Copy</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant font-label text-label-sm whitespace-nowrap"
                    >
                      <Icon name="share" className="w-4 h-4" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>
                {feedback && (
                  <p className="font-body text-body-md text-dark-secondary" role="status">
                    {feedback}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
              {envelopes.map((env) => (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => openEnvelope(env)}
                  className={`text-left h-full rounded-lg bg-dark-surface-container/90 backdrop-blur-md border ${
                    env.opened ? 'border-accent/60' : 'border-accent/25'
                  } p-gutter-lg shadow-lg hover:border-accent hover:-translate-y-1 transition-all duration-state-change cursor-pointer flex flex-col justify-between gap-gutter-md`}
                >
                  <div className="w-full flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-accent uppercase tracking-wider">
                      {env.category}
                    </span>
                    <Icon
                      name={env.opened ? 'drafts' : 'mail'}
                      className={`w-5 h-5 ${
                        env.opened ? 'text-dark-secondary' : 'text-christmas-red'
                      }`}
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-headline-md text-snow-white">
                      To: {env.to}
                    </h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                      From {env.from} · {env.opened ? 'Seal Broken' : 'Tap to Break Wax Seal'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
