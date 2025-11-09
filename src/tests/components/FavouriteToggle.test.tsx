import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { FavouriteToggle } from '@/components/recipes/FavouriteToggle';

vi.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe('FavouriteToggle', () => {
  it('renders aria attributes based on favourite state', () => {
    const handleToggle = vi.fn();

    const { rerender } = render(
      <FavouriteToggle isFavourite={false} onToggle={handleToggle} />
    );

    const addButton = screen.getByRole('button', {
      name: 'Add to favourites',
    });
    expect(addButton).toHaveAttribute('aria-pressed', 'false');

    rerender(<FavouriteToggle isFavourite onToggle={handleToggle} />);

    const removeButton = screen.getByRole('button', {
      name: 'Remove from favourites',
    });
    expect(removeButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('calls onToggle when clicked', () => {
    const handleToggle = vi.fn();
    render(<FavouriteToggle isFavourite={false} onToggle={handleToggle} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add to favourites' }));

    expect(handleToggle).toHaveBeenCalledTimes(1);
  });

  it('disables button when loading', () => {
    const handleToggle = vi.fn();
    render(
      <FavouriteToggle isFavourite={false} onToggle={handleToggle} isLoading />
    );

    const button = screen.getByRole('button', { name: 'Add to favourites' });
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(handleToggle).not.toHaveBeenCalled();
  });
});
