import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { RecipeCard } from '@/components/recipes/RecipeCard';
import { createRecipeFixture } from '@/tests/fixtures/recipes';

vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe('RecipeCard', () => {
  it('renders recipe details and metadata', () => {
    const recipe = createRecipeFixture({
      diet: 'vegan',
      tags: ['italian', 'family', 'quick'],
      totalMinutes: 45,
      servings: 2,
    });

    render(
      <RecipeCard
        recipe={recipe}
        isFavourite={false}
        onFavouriteToggle={vi.fn()}
      />
    );

    expect(
      screen.getByRole('heading', { name: recipe.title })
    ).toBeInTheDocument();
    expect(screen.getByText(recipe.summary)).toBeInTheDocument();
    expect(screen.getByAltText(recipe.title)).toHaveAttribute(
      'src',
      recipe.imageUrl
    );

    expect(screen.getByText('Vegan')).toBeInTheDocument();
    expect(screen.getByText('italian')).toBeInTheDocument();
    expect(screen.getByText('family')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
    expect(screen.getByText('45 min')).toBeInTheDocument();
    expect(screen.getByText('2 servings')).toBeInTheDocument();
  });

  it('invokes favourite toggle handler', () => {
    const handleToggle = vi.fn();
    const recipe = createRecipeFixture();

    render(
      <RecipeCard
        recipe={recipe}
        isFavourite={false}
        onFavouriteToggle={handleToggle}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add to favourites' }));

    expect(handleToggle).toHaveBeenCalledTimes(1);
  });

  it('disables favourite button when toggle is loading', () => {
    const recipe = createRecipeFixture();

    render(
      <RecipeCard
        recipe={recipe}
        isFavourite
        onFavouriteToggle={vi.fn()}
        isTogglingFavourite
      />
    );

    const button = screen.getByRole('button', {
      name: 'Remove from favourites',
    });

    expect(button).toBeDisabled();
  });
});
