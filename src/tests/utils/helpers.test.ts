import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  debounce,
  deepClone,
  groupBy,
  randomString,
  sleep,
  throttle,
  unique,
} from '@/utils/helpers';

describe('helpers utilities', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('sleep', () => {
    it('resolves after the specified delay', async () => {
      vi.useFakeTimers();

      let resolved = false;
      const promise = sleep(250).then(() => {
        resolved = true;
      });

      await vi.advanceTimersByTimeAsync(249);
      expect(resolved).toBe(false);

      await vi.advanceTimersByTimeAsync(1);
      await promise;
      expect(resolved).toBe(true);
    });
  });

  describe('debounce', () => {
    it('delays execution until the wait period has elapsed', async () => {
      vi.useFakeTimers();
      const spy = vi.fn();
      const debounced = debounce(spy, 200);

      debounced('first');
      debounced('second');

      await vi.advanceTimersByTimeAsync(199);
      expect(spy).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('second');
    });
  });

  describe('throttle', () => {
    it('limits execution to once per interval', async () => {
      vi.useFakeTimers();
      const spy = vi.fn();
      const throttled = throttle(spy, 100);

      throttled('first');
      throttled('second');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('first');

      await vi.advanceTimersByTimeAsync(100);
      throttled('third');
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy).toHaveBeenLastCalledWith('third');
    });
  });

  describe('deepClone', () => {
    it('creates a deep copy of nested structures', () => {
      const original = {
        id: 'recipe_1',
        meta: { servings: 4, tags: ['easy', 'family'] },
        schedule: [new Date('2024-01-01T00:00:00.000Z'), { day: 'monday' }],
      };

      const copy = deepClone(original);

      expect(copy).toEqual(original);
      expect(copy).not.toBe(original);
      expect(copy.meta).not.toBe(original.meta);
      expect(copy.schedule).not.toBe(original.schedule);
      expect(copy.schedule[1]).not.toBe(original.schedule[1]);
    });
  });

  describe('randomString', () => {
    it('produces deterministic output when Math.random is mocked', () => {
      const randomSpy = vi
        .spyOn(Math, 'random')
        .mockReturnValueOnce(0)
        .mockReturnValueOnce(0.75)
        .mockReturnValue(0);

      const value = randomString(4, 'AB');

      expect(randomSpy).toHaveBeenCalledTimes(4);
      expect(value).toBe('ABAA');
    });
  });

  describe('groupBy', () => {
    it('groups objects by the provided key', () => {
      const items = [
        { id: 1, diet: 'vegetarian' },
        { id: 2, diet: 'vegan' },
        { id: 3, diet: 'vegetarian' },
      ];

      const grouped = groupBy(items, 'diet');

      expect(grouped).toEqual({
        vegetarian: [
          { id: 1, diet: 'vegetarian' },
          { id: 3, diet: 'vegetarian' },
        ],
        vegan: [{ id: 2, diet: 'vegan' }],
      });
    });
  });

  describe('unique', () => {
    it('deduplicates primitive arrays', () => {
      expect(unique([1, 2, 2, 3, 1])).toEqual([1, 2, 3]);
    });

    it('deduplicates objects by key', () => {
      const items = [
        { id: 'rec_1', title: 'A' },
        { id: 'rec_1', title: 'A (duplicate)' },
        { id: 'rec_2', title: 'B' },
      ];

      expect(unique(items, 'id')).toEqual([
        { id: 'rec_1', title: 'A' },
        { id: 'rec_2', title: 'B' },
      ]);
    });
  });
});
