import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/hooks', () => ({
  useFamily: vi.fn(),
}));

vi.mock('@/dal/client', () => ({
  getAuth: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import { RecipeGridClient } from '@/app/(protected)/recipes/RecipeGridClient';
import { getAuth } from '@/dal/client';
import { useFamily } from '@/hooks';
import { createRecipeFixture } from '@/tests/fixtures/recipes';
import { server } from '@/tests/msw/server';
import { toast } from 'sonner';

const mockedGetAuth = vi.mocked(getAuth);
const mockedUseFamily = vi.mocked(useFamily);
const mockedToast = toast as unknown as {
  success: ReturnType<typeof vi.fn>;
  error: ReturnType<typeof vi.fn>;
};

const recipes = [
  createRecipeFixture({ id: 'rec_1', title: 'First Recipe' }),
  createRecipeFixture({ id: 'rec_2', title: 'Second Recipe' }),
];

beforeEach(() => {
  mockedToast.success.mockReset();
  mockedToast.error.mockReset();
  mockedUseFamily.mockReset();
  mockedGetAuth.mockReturnValue({
    currentUser: {
      getIdToken: vi.fn().mockResolvedValue('token'),
    },
  } as any);

  mockedUseFamily.mockReturnValue({
    familyId: 'family_1',
    favouriteIds: ['rec_1'],
    loading: false,
    error: null,
    requiresFamily: false,
    refreshFavourites: vi.fn().mockResolvedValue(undefined),
  });

  server.resetHandlers();
});

afterEach(() => {
  server.resetHandlers();
});

describe('RecipeGridClient integration', () => {
  it('renders recipes with favourite state from context', () => {
    render(<RecipeGridClient recipes={recipes} />);

    expect(
      screen.getByRole('heading', { name: 'First Recipe' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Second Recipe' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Remove from favourites' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add to favourites' })
    ).toBeInTheDocument();
  });

  it('toggles favourites and refreshes context after success', async () => {
    const refreshSpy = vi.fn().mockResolvedValue(undefined);
    mockedUseFamily.mockReturnValue({
      familyId: 'family_1',
      favouriteIds: ['rec_1'],
      loading: false,
      error: null,
      requiresFamily: false,
      refreshFavourites: refreshSpy,
    });

    server.use(
      http.post('/api/favourites/toggle', async ({ request }) => {
        const body = (await request.json()) as { recipeId: string };
        return HttpResponse.json({
          success: true,
          isFavourite: body.recipeId === 'rec_2',
        });
      })
    );

    render(<RecipeGridClient recipes={recipes} />);

    const addButton = screen.getByRole('button', {
      name: 'Add to favourites',
    });

    fireEvent.click(addButton);

    await waitFor(() =>
      expect(mockedToast.success).toHaveBeenCalledWith(
        'Added to family favourites'
      )
    );

    await waitFor(() => expect(refreshSpy).toHaveBeenCalledTimes(1));

    const updatedButtons = screen.getAllByRole('button', {
      name: 'Remove from favourites',
    });
    expect(updatedButtons).toHaveLength(2);
  });
});
