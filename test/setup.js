import { beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';

const storage = new Map();
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: {
    clear: () => storage.clear(),
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => storage.set(String(key), String(value)),
  },
});

beforeEach(() => window.localStorage.clear());
