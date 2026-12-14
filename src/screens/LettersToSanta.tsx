import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { SantaLetter } from '../types';
import { safeGet, safeSet } from '../utils/storage';

interface LettersToSantaProps {
  onBack: () => void;
}

const DEFAULT_LETTERS: SantaLetter[] = [
  {
    id: 'l1',
    name: 'Sophie, Age 8',
    body: 'Dear Santa, please give Rudolph an extra crunchy carrot from me! I left warm chocolate chip cookies by the tree.',
    date: 'Dec 12',
    isPrivate: false,
    status: 'approved',
  },
  {
    id: 'l2',
    name: 'Marcus & Nora',
    body: 'Dear Santa, this year we are wishing for safe travels home for our whole family and a white Christmas morning.',
    date: 'Dec 13',
    isPrivate: false,
    status: 'approved',
  },
  {
    id: 'l3',
    name: 'Grandpa Arthur',
    body: 'Dear Santa, thank you for keeping the magic alive in our village. May everyone reading this find warmth and joy.',
    date: 'Dec 14',
    isPrivate: false,
    status: 'approved',
  },
];

const BLOCKED_TERMS = ['spam', 'http://', 'https://', 'buy now'];

function moderateContent(text: string): boolean {
  const lower = text.toLowerCase();
  return !BLOCKED_TERMS.some((term) => lower.includes(term));
}

export const LettersToSanta: React.FC<LettersToSantaProps> = ({ onBack }) => {
  const [letters, setLetters] = useState<SantaLetter[]>(() =>
    safeGet<SantaLetter[]>('cw_santa_letters', DEFAULT_LETTERS)
  );
  const [activeTab, setActiveTab] = useState<'public' | 'private'>('public');
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [senderName, setSenderName] = useState('');
  const [letterBody, setLetterBody] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [flyKey, setFlyKey] = useState(0);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const filteredLetters = letters.filter((l) =>
    activeTab === 'public' ? !l.isPrivate && l.status === 'approved' : l.isPrivate
  );

  const toggleEnvelope = (id: string) => {
    setOpenedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = senderName.trim();
    const cleanBody = letterBody.trim();
    if (!cleanName || !cleanBody) return;

    setFlyKey((prev) => prev + 1);
    const approved = isPrivate || moderateContent(`${cleanName} ${cleanBody}`);
    const newLetter: SantaLetter = {
      id: `l-${Date.now()}`,
      name: cleanName,
      body: cleanBody,
      date: 'Just now',
      isPrivate,
      status: approved ? 'approved' : 'pending',
    };

    const nextLetters = [newLetter, ...letters];
    setLetters(nextLetters);
    safeSet('cw_santa_letters', nextLetters);
    setOpenedIds((prev) => [...prev, newLetter.id]);

    if (isPrivate) {
      setConfirmation('Saved safely in your Private Keepsakes tab.');
      setActiveTab('private');
    } else if (approved) {
      setConfirmation('Approved by North Pole Post Office and added to the Public Gallery!');
      setActiveTab('public');
    } else {
      setConfirmation('Received! Your letter is awaiting elf moderation before public display.');
    }

    setSenderName('');
    setLetterBody('');
    setIsPrivate(false);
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
              <Icon name="mail" filled className="w-6 h-6 text-accent" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Letter Post Office
              </span>
            </div>
          </div>

          <div
            className="inline-flex rounded-full bg-dark-surface-container-lowest p-gutter-xs border border-accent/30"
            role="group"
            aria-label="Letter gallery filter"
          >
            <button
              type="button"
              onClick={() => setActiveTab('public')}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                activeTab === 'public'
                  ? 'bg-christmas-red text-snow-white'
                  : 'text-dark-on-surface hover:text-accent'
              }`}
            >
              Public Gallery
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('private')}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                activeTab === 'private'
                  ? 'bg-christmas-red text-snow-white'
                  : 'text-dark-on-surface hover:text-accent'
              }`}
            >
              Private Keepsakes
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-label text-label-sm uppercase tracking-wider text-accent">
            North Pole Express · Wax-Sealed Mail
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
            Letters to Santa
          </h1>
          <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
            Write your Christmas wishes, seal them in a keepsake envelope, and send them straight to
            Santa&apos;s desk. Public letters are checked for kindness before appearing in the
            gallery.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Letter Writing Desk */}
          <div className="lg:col-span-6 rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/30 p-gutter-xl shadow-2xl flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-snow-white">
                Compose Your Letter
              </h2>
              <div
                key={flyKey}
                className={flyKey > 0 ? 'animate-fly-away' : 'transition-transform duration-surface-enter'}
                aria-hidden="true"
              >
                <svg
                  width="64"
                  height="44"
                  viewBox="0 0 64 44"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="2"
                    y="4"
                    width="60"
                    height="36"
                    rx="6"
                    fill="#FAF8FF"
                    stroke="#D4AF37"
                    strokeWidth="2"
                  />
                  <path
                    d="M4 6L32 25L60 6"
                    stroke="#C41E3A"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="32" cy="24" r="6" fill="#C41E3A" />
                </svg>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-snow-white">
                  Your Name or Nickname
                </span>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  required
                  maxLength={40}
                  placeholder="e.g. Elena from Maple Street"
                  className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-snow-white">
                  Your Letter to Santa
                </span>
                <textarea
                  rows={5}
                  value={letterBody}
                  onChange={(e) => setLetterBody(e.target.value)}
                  required
                  maxLength={500}
                  placeholder="Dear Santa, this year I am grateful for..."
                  className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-gutter-xs">
                <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPrivate}
                    onChange={(e) => setIsPrivate(e.target.checked)}
                    className="rounded text-christmas-red focus:ring-accent bg-dark-surface-container-lowest border-dark-outline-variant"
                  />
                  <span className="font-body text-body-md text-dark-on-surface">
                    Keep this letter private (only visible to me)
                  </span>
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-xl py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/50 shadow-lg hover:bg-dark-primary-container active:scale-95 transition-transform duration-state-change whitespace-nowrap shrink-0"
                >
                  <Icon name="send" className="w-4 h-4" />
                  <span>Send to Santa</span>
                </button>
              </div>
            </form>

            {confirmation && (
              <div
                role="status"
                className="rounded-lg bg-dark-secondary-container/80 border border-dark-secondary/40 p-gutter-md flex items-start gap-gutter-sm"
              >
                <Icon name="mark_email_read" className="w-5 h-5 text-dark-secondary shrink-0" />
                <div>
                  <p className="font-label text-label-lg text-snow-white">
                    Letter Sent to the North Pole!
                  </p>
                  <p className="font-body text-body-md text-dark-secondary">{confirmation}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Animated Envelope Gallery */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-snow-white">
                {activeTab === 'public' ? 'Approved Public Letters' : 'My Private Keepsakes'}
              </h2>
              <span className="font-label text-label-sm text-dark-tertiary tabular-nums">
                {filteredLetters.length} {filteredLetters.length === 1 ? 'Letter' : 'Letters'}
              </span>
            </div>

            {filteredLetters.length === 0 ? (
              <div className="rounded-lg bg-dark-surface-container/80 border border-dark-outline-variant/40 p-gutter-xl text-center">
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  {activeTab === 'private'
                    ? 'No private letters yet. Check "Keep this letter private" when sending to save one here.'
                    : 'No public letters yet.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-gutter-md">
                {filteredLetters.map((l) => {
                  const isOpen = openedIds.includes(l.id);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => toggleEnvelope(l.id)}
                      className={`text-left rounded-lg bg-dark-surface-container/90 backdrop-blur-md border ${
                        isOpen ? 'border-accent/60' : 'border-accent/25'
                      } p-gutter-lg shadow-lg hover:border-accent transition-all duration-state-change cursor-pointer flex flex-col gap-gutter-sm`}
                    >
                      <div className="w-full flex items-center justify-between gap-gutter-sm">
                        <div className="flex items-center gap-gutter-sm">
                          <Icon
                            name={isOpen ? 'drafts' : 'mail'}
                            className="w-5 h-5 text-christmas-red"
                          />
                          <h3 className="font-headline text-title-lg text-snow-white">{l.name}</h3>
                        </div>
                        <span className="font-label text-label-sm text-dark-tertiary whitespace-nowrap">
                          {l.date} · {isOpen ? 'Opened' : 'Tap to Open'}
                        </span>
                      </div>
                      {isOpen && (
                        <div className="w-full pt-gutter-sm border-t border-dark-outline-variant/40">
                          <p className="font-body text-body-md text-dark-on-surface text-pretty">
                            {l.body}
                          </p>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
