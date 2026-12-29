/** Shared FlatList tuning for the long, paginated dish lists. */
export const LIST_PERFORMANCE = {
  initialNumToRender: 8,
  maxToRenderPerBatch: 8,
  windowSize: 7,
  removeClippedSubviews: true,
} as const;
