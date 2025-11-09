export const FAVOURITE_ERROR_CODES = {
  NO_FAMILY: 'ERR_NO_FAMILY',
  FAMILY_MISMATCH: 'ERR_FAMILY_MISMATCH',
  TOGGLE_FAILED: 'ERR_TOGGLE_FAILED',
  FETCH_FAILED: 'ERR_FETCH_FAILED',
} as const;

export class FavouriteServiceError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'FavouriteServiceError';
  }
}
