export type ScreenId =
  | 'home'
  | 'countdown'
  | 'photo-booth'
  | 'snow-globe'
  | 'gift-room'
  | 'letters-to-santa'
  | 'memory-lane'
  | 'adventure-game'
  | 'wish-wall'
  | 'secret-messages';

export interface WishItem {
  id: string;
  name: string;
  text: string;
  likes: number;
  ts: number;
}

export interface SantaLetter {
  id: string;
  name: string;
  body: string;
  date: string;
  isPrivate: boolean;
  status: 'approved' | 'pending';
}

export interface MemoryItem {
  id: string;
  title: string;
  date: string;
  story: string;
  img: string;
  tilt?: string;
}

export type SecretCategory =
  | 'Heartwarming'
  | 'Romantic'
  | 'Friendly'
  | 'Funny'
  | 'Motivational';

export interface SecretEnvelope {
  id: string;
  category: SecretCategory;
  to: string;
  from: string;
  text: string;
  opened: boolean;
}
