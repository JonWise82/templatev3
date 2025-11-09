import React from 'react';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
}

/**
 * Loading Component
 * Displays a loading spinner with optional text
 *
 * @param size - Size of the spinner ('sm' | 'md' | 'lg')
 * @param text - Optional loading text
 * @param fullScreen - Whether to display as full screen overlay
 *
 * @example
 * <Loading size="md" text="Loading data..." />
 * <Loading fullScreen />
 */
export function Loading({
  size = 'md',
  text,
  fullScreen = false,
}: LoadingProps) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
  };

  const spinner = (
    <div
      className={`${sizeClasses[size]} animate-spin rounded-full border-gray-300 border-t-blue-600`}
      role="status"
      aria-label="Loading"
    />
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="flex flex-col items-center gap-4 rounded-lg bg-white p-8">
          {spinner}
          {text && <p className="text-sm text-gray-600">{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {spinner}
      {text && <p className="text-sm text-gray-600">{text}</p>}
    </div>
  );
}
