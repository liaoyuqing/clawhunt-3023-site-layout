import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCopyrightYear } from './currentYear';

describe('getCopyrightYear', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the year of the given date', () => {
    expect(getCopyrightYear(new Date('2031-12-31T23:30:00+08:00'))).toBe(2031);
    expect(getCopyrightYear(new Date('2032-01-01T00:30:00+08:00'))).toBe(2032);
  });

  it('reads the current year from the system clock under a fake clock', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2042-07-04T12:00:00+08:00'));
    expect(getCopyrightYear()).toBe(2042);
  });
});
