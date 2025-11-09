import { describe, it, expect } from 'vitest';

import {
  RECIPE_DIETS,
  MAX_TAGS,
  MAX_TITLE_LENGTH,
  MAX_SUMMARY_LENGTH,
  MAX_FAVOURITE_NOTES_LENGTH,
  MAX_SERVINGS,
  MAX_TOTAL_MINUTES,
  DIET_LABELS,
  DIET_COLORS,
} from '@/constants/recipes';

describe('Recipe Constants', () => {
  it('exports RECIPE_DIETS array', () => {
    expect(RECIPE_DIETS).toBeDefined();
    expect(Array.isArray(RECIPE_DIETS)).toBe(true);
    expect(RECIPE_DIETS.length).toBe(6);
  });

  it('has correct diet types', () => {
    expect(RECIPE_DIETS).toContain('omnivore');
    expect(RECIPE_DIETS).toContain('vegetarian');
    expect(RECIPE_DIETS).toContain('vegan');
    expect(RECIPE_DIETS).toContain('pescatarian');
    expect(RECIPE_DIETS).toContain('gluten-free');
    expect(RECIPE_DIETS).toContain('other');
  });

  it('defines validation constants', () => {
    expect(MAX_TAGS).toBe(10);
    expect(MAX_TITLE_LENGTH).toBe(200);
    expect(MAX_SUMMARY_LENGTH).toBe(500);
    expect(MAX_FAVOURITE_NOTES_LENGTH).toBe(500);
    expect(MAX_SERVINGS).toBe(100);
    expect(MAX_TOTAL_MINUTES).toBe(1440);
  });

  it('has diet labels for all diet types', () => {
    RECIPE_DIETS.forEach((diet) => {
      expect(DIET_LABELS[diet]).toBeDefined();
      expect(typeof DIET_LABELS[diet]).toBe('string');
    });
  });

  it('has diet colors for all diet types', () => {
    RECIPE_DIETS.forEach((diet) => {
      expect(DIET_COLORS[diet]).toBeDefined();
      expect(typeof DIET_COLORS[diet]).toBe('string');
    });
  });

  it('diet labels are human-readable', () => {
    expect(DIET_LABELS.vegetarian).toBe('Vegetarian');
    expect(DIET_LABELS.vegan).toBe('Vegan');
    expect(DIET_LABELS['gluten-free']).toBe('Gluten Free');
  });
});
