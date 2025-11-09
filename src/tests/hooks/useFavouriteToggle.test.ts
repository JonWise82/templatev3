import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuth } from '@/dal/client';
import { useFavouriteToggle } from '@/hooks/useFavouriteToggle';
import { server } from '@/tests/msw/server';
import { toast } from 'sonner';

vi.mock('@/dal/client', () => ({
  getAuth: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const toggleEndpoint = '/api/favourites/toggle';

const mockedGetAuth = vi.mocked(getAuth);
const mockedToast = toast as unknown as {
  success: ReturnType<typeof vi.fn>;
  error: ReturnType<typeof vi.fn>;
};

let lastRequest: {
  headers: Headers;
  body: Record<string, unknown>;
} | null = null;

beforeEach(() => {
  lastRequest = null;
  mockedGetAuth.mockReturnValue({
    currentUser: {
      getIdToken: vi.fn().mockResolvedValue('mock-token'),
    },
  } as any);
  mockedToast.success.mockReset();
  mockedToast.error.mockReset();

  server.resetHandlers();
});

afterEach(() => {
  server.resetHandlers();
});

describe('useFavouriteToggle', () => {
  it('toggles favourite state successfully and notifies callbacks', async () => {
    const onToggle = vi.fn();

    server.use(
      http.post(toggleEndpoint, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        lastRequest = {
          headers: request.headers,
          body,
        };
        return HttpResponse.json({ success: true, isFavourite: true });
      })
    );

    const { result } = renderHook(
      ({ initialFavourite }) =>
        useFavouriteToggle('rec_1', initialFavourite, onToggle),
      {
        initialProps: { initialFavourite: false },
      }
    );

    await act(async () => {
      await result.current.toggle();
    });

    await waitFor(() => expect(result.current.status).toBe('success'));

    expect(result.current.isFavourite).toBe(true);
    expect(mockedToast.success).toHaveBeenCalledWith(
      'Added to family favourites'
    );
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(lastRequest?.body).toEqual({ recipeId: 'rec_1' });
    expect(lastRequest?.headers.get('authorization')).toBe('Bearer mock-token');
  });

  it('rolls back state and surfaces errors when request fails', async () => {
    server.use(
      http.post(toggleEndpoint, () =>
        HttpResponse.json({ message: 'failure' }, { status: 500 })
      )
    );

    const { result } = renderHook(() => useFavouriteToggle('rec_1', false));

    await act(async () => {
      await result.current.toggle();
    });

    await waitFor(() => expect(result.current.status).toBe('error'));

    expect(result.current.isFavourite).toBe(false);
    expect(result.current.error).toBeInstanceOf(Error);
    expect(mockedToast.error).toHaveBeenCalled();
  });

  it('prevents toggling when user is not authenticated', async () => {
    mockedGetAuth.mockReturnValueOnce({ currentUser: null } as any);

    const { result } = renderHook(() => useFavouriteToggle('rec_1', false));

    await act(async () => {
      await result.current.toggle();
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.isFavourite).toBe(false);
    expect(mockedToast.error).toHaveBeenCalledWith(
      'You must be signed in to manage favourites'
    );
  });

  it('updates favourite state when initial value changes', async () => {
    const { result, rerender } = renderHook(
      ({ initialFavourite }) => useFavouriteToggle('rec_1', initialFavourite),
      {
        initialProps: { initialFavourite: false },
      }
    );

    expect(result.current.isFavourite).toBe(false);

    rerender({ initialFavourite: true });

    await waitFor(() => expect(result.current.isFavourite).toBe(true));
  });
});
