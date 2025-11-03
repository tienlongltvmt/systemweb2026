/**
 * Pagination constants
 * Centralized configuration for pagination across the application
 */

// Default page size for select dropdowns with infinite scroll
export const SELECT_PAGE_SIZE = 20;

// Default page size for table pagination
export const TABLE_PAGE_SIZE = 20;

// Threshold distance (px) from bottom to trigger load more
export const LOAD_MORE_THRESHOLD = 60;

// Debounce time (ms) for search input
export const SEARCH_DEBOUNCE_TIME = 400;

export default {
  SELECT_PAGE_SIZE,
  TABLE_PAGE_SIZE,
  LOAD_MORE_THRESHOLD,
  SEARCH_DEBOUNCE_TIME,
};

