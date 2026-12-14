export function safeGet<T>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key);
    return val ? (JSON.parse(val) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function safeSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export interface CountdownParts {
  isChristmasDay: boolean;
  targetYear: number;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

export function getChristmasCountdown(now: Date = new Date()): CountdownParts {
  let targetYear = now.getFullYear();
  const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;
  if (isChristmasDay) {
    return {
      isChristmasDay: true,
      targetYear,
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
    };
  }
  let target = new Date(targetYear, 11, 25, 0, 0, 0);
  if (now > target) {
    targetYear += 1;
    target = new Date(targetYear, 11, 25, 0, 0, 0);
  }
  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const minutes = Math.floor((diff / 60000) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    isChristmasDay: false,
    targetYear,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}
