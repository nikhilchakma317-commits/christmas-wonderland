import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { STITCH_IMAGES } from '../data/assets';
import { MemoryItem } from '../types';
import { safeGet, safeSet } from '../utils/storage';

interface MemoryLaneProps {
  onBack: () => void;
}

const DEFAULT_MEMORIES: MemoryItem[] = [
  {
    id: 'm1',
    title: 'First Snowfall in the Square',
    date: 'Dec 20, 2025',
    story:
      'Everyone stepped outside with mugs of spiced cider as the village lights flickered on under the first real snow.',
    img: STITCH_IMAGES.heroVillage,
    tilt: '-rotate-1',
  },
  {
    id: 'm2',
    title: "Santa's Hearth & Cookies",
    date: 'Dec 24, 2025',
    story:
      'Warm ginger cookies on the windowsill and quiet carols playing softly while the fireplace crackled.',
    img: STITCH_IMAGES.santasHouse,
    tilt: 'rotate-1',
  },
  {
    id: 'm3',
    title: 'Four-Shot Booth Laughter',
    date: 'Dec 25, 2025',
    story:
      'Cramming five friends into the wooden photo booth with oversized reindeer antlers and Santa hats.',
    img: STITCH_IMAGES.photoBooth,
    tilt: '-rotate-1',
  },
  {
    id: 'm4',
    title: 'Midnight Snow Globe Wish',
    date: 'Dec 31, 2025',
    story:
      'Watching the tiny golden village swirl inside the crystal globe before ringing in the New Year.',
    img: STITCH_IMAGES.snowGlobe,
    tilt: 'rotate-1',
  },
];

export const MemoryLane: React.FC<MemoryLaneProps> = ({ onBack }) => {
  const [memories, setMemories] = useState<MemoryItem[]>(() =>
    safeGet<MemoryItem[]>('cw_memories', DEFAULT_MEMORIES)
  );
  const [lightboxMemory, setLightboxMemory] = useState<MemoryItem | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [story, setStory] = useState('');
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setUploadedDataUrl(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDate = date.trim();
    const cleanStory = story.trim();
    if (!cleanTitle || !cleanDate || !cleanStory) return;

    const newMemory: MemoryItem = {
      id: `m-${Date.now()}`,
      title: cleanTitle,
      date: cleanDate,
      story: cleanStory,
      img: uploadedDataUrl || STITCH_IMAGES.heroVillage,
      tilt: memories.length % 2 === 0 ? '-rotate-1' : 'rotate-1',
    };

    const next = [newMemory, ...memories];
    setMemories(next);
    safeSet('cw_memories', next);
    setTitle('');
    setDate('');
    setStory('');
    setUploadedDataUrl(null);
  };

  const scrollToForm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById('create-memory');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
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
              <Icon name="photo_library" className="w-6 h-6 text-dark-secondary" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Memory House
              </span>
            </div>
          </div>

          <a
            href="#create-memory"
            onClick={scrollToForm}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-christmas-red text-snow-white font-label text-label-sm border border-accent/40 hover:bg-dark-primary-container transition-colors duration-state-change shrink-0 whitespace-nowrap"
          >
            <Icon name="add_a_photo" className="w-4 h-4" />
            <span>Create Memory</span>
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-label text-label-sm uppercase tracking-wider text-accent">
            Digital Scrapbook · Polaroid Keepsakes
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
            Christmas Memory Lane
          </h1>
          <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
            A warm lantern-lit scrapbook of cherished holiday moments. Click any Polaroid to read
            the story behind it, or pin your own memory below.
          </p>
        </section>

        {/* Polaroid Gallery Grid */}
        <section aria-label="Polaroid memory gallery">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {memories.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLightboxMemory(m)}
                className={`text-left h-full rounded-md bg-snow-white text-light-on-surface p-gutter-md shadow-xl ${
                  m.tilt || ''
                } hover:rotate-0 hover:-translate-y-1 transition-transform duration-surface-enter cursor-pointer flex flex-col justify-between gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
              >
                <SafeImage
                  src={m.img}
                  alt={m.title}
                  className="w-full h-48 object-cover rounded-sm"
                  fallbackIcon="photo_library"
                  fallbackLabel={m.title}
                />
                <div className="flex flex-col gap-gutter-xs pt-gutter-xs w-full">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                    {m.date}
                  </span>
                  <h3 className="font-headline text-title-lg text-light-on-surface">{m.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                    {m.story}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Create a Christmas Memory Section */}
        <section
          id="create-memory"
          className="rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/30 p-gutter-xl shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
        >
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase tracking-wider text-accent">
              Add to the Scrapbook
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-snow-white">
              Create a Christmas Memory
            </h2>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              Upload a favorite winter photo from your device (or use a festive village keepsake if
              you prefer) and write the caption you never want to forget.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-snow-white">Memory Title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={48}
                  placeholder="e.g. Midnight Cocoa by the Tree"
                  className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-snow-white">Date / Year</span>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  maxLength={24}
                  placeholder="e.g. December 24, 2025"
                  className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-snow-white">Story &amp; Caption</span>
              <textarea
                rows={3}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                required
                maxLength={240}
                placeholder="Write what made this Christmas moment unforgettable..."
                className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
              <label className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-tertiary font-label text-label-lg border border-accent/35 hover:border-accent cursor-pointer transition-colors duration-state-change whitespace-nowrap">
                <Icon name="upload" className="w-4 h-4" />
                <span>{uploadedDataUrl ? 'Photo Ready!' : 'Choose Photo (Optional)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-gutter-xs px-gutter-xl py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/50 shadow-lg hover:bg-dark-primary-container active:scale-95 transition-transform duration-state-change whitespace-nowrap"
              >
                <Icon name="bookmark_add" className="w-4 h-4" />
                <span>Pin to Memory Lane</span>
              </button>
            </div>
          </form>
        </section>
      </main>

      {/* Polaroid Lightbox Modal */}
      {lightboxMemory && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxMemory(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-dark-surface-container-lowest/85 backdrop-blur-md"
        >
          <div className="w-full max-w-lg rounded-xl bg-snow-white text-light-on-surface p-gutter-lg shadow-2xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                {lightboxMemory.date}
              </span>
              <button
                type="button"
                onClick={() => setLightboxMemory(null)}
                aria-label="Close memory lightbox"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high transition-colors"
              >
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>
            <SafeImage
              src={lightboxMemory.img}
              alt={lightboxMemory.title}
              className="w-full h-72 object-cover rounded-sm"
              fallbackIcon="photo_library"
            />
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {lightboxMemory.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {lightboxMemory.story}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
