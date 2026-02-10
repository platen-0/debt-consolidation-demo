import { TICKER_NAMES, TICKER_CITIES } from './constants';

/**
 * Generate a random activity ticker message.
 */
export function generateTickerMessage(): string {
  const templates = [
    (name: string, city: string) => {
      const amount = randomBetween(8, 52) * 100 + randomBetween(1, 9) * 50;
      return `${name} from ${city} just analyzed $${amount.toLocaleString()} in debt`;
    },
    (name: string, city: string) => {
      const savings = randomBetween(18, 62) * 100;
      return `${name} from ${city} saved an estimated $${savings.toLocaleString()}/year`;
    },
    () => {
      const count = randomBetween(1800, 4200);
      return `${count.toLocaleString()} people checked their rate in the last hour`;
    },
    (name: string, city: string) => {
      const payment = randomBetween(80, 220);
      return `${name} from ${city} could save $${payment}/month by consolidating`;
    },
  ];

  const name = TICKER_NAMES[Math.floor(Math.random() * TICKER_NAMES.length)];
  const city = TICKER_CITIES[Math.floor(Math.random() * TICKER_CITIES.length)];
  const template = templates[Math.floor(Math.random() * templates.length)];

  return template(name, city);
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Get today's date formatted for display.
 */
export function getTodayFormatted(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Generate a "people today" count that feels specific.
 */
export function getTodayCount(): string {
  const base = 3800 + Math.floor(Math.random() * 1200);
  return base.toLocaleString();
}
