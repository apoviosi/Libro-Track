/**
 * Name: Deelan Glear R. David
 * Date: 2026-11-28
 * Title: Due date utility tests
 */

import { vi } from 'vitest';
import { dateInputFromToday, daysUntilDue } from './due-date';

const NOW = new Date(2026, 10, 28, 12, 0, 0);

const localDateInput = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

describe('daysUntilDue', () => {
  beforeEach(() => {
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the remaining whole days for a future due date', () => {
    expect(daysUntilDue(dateInputFromToday(3))).toBeGreaterThanOrEqual(2);
  });

  it('returns null once the due date has passed', () => {
    expect(daysUntilDue(dateInputFromToday(-1))).toBeNull();
  });

  it('returns null for a missing due date', () => {
    expect(daysUntilDue(null)).toBeNull();
    expect(daysUntilDue(undefined)).toBeNull();
  });

  it('returns null for an invalid due date', () => {
    expect(daysUntilDue('not-a-date')).toBeNull();
  });
});

describe('dateInputFromToday', () => {
  beforeEach(() => {
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the local calendar date for today', () => {
    expect(dateInputFromToday(0)).toBe(localDateInput(new Date()));
  });

  it('returns the local calendar date N days from today', () => {
    const target = new Date();
    target.setDate(target.getDate() + 5);

    expect(dateInputFromToday(5)).toBe(localDateInput(target));
  });
});
