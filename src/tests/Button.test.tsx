import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { Button } from '@/components/ui/button';

describe('Button Component', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it('disables button when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    const button = screen.getByText('Click me');
    expect(button).toBeDisabled();
  });

  it('applies correct variant classes', () => {
    const { rerender } = render(<Button variant="default">Button</Button>);
    let button = screen.getByText('Button');
    expect(button).toHaveClass('bg-primary');

    rerender(<Button variant="destructive">Button</Button>);
    button = screen.getByText('Button');
    expect(button).toHaveClass('bg-destructive');
  });

  it('applies correct size classes', () => {
    const { rerender } = render(<Button size="sm">Button</Button>);
    let button = screen.getByText('Button');
    expect(button).toHaveClass('h-9');

    rerender(<Button size="lg">Button</Button>);
    button = screen.getByText('Button');
    expect(button).toHaveClass('h-11');
  });

  it('prevents click when disabled', () => {
    const handleClick = vi.fn();
    render(
      <Button disabled onClick={handleClick}>
        Click me
      </Button>
    );

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).not.toHaveBeenCalled();
  });
});
