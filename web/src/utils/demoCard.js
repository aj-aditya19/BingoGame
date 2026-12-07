// Sample card used only for illustrations (landing, how to play, result).
export const DEMO = [
  14, 3, 22, 9, 17, 6, 25, 11, 1, 19, 12, 21, 5, 16, 2, 24, 10, 18, 7, 13, 4,
  15, 23, 8, 20,
];

export const range = (from, to) =>
  Array.from({ length: to - from }, (_, i) => from + i);

// Set of demo numbers sitting at the given cell indexes.
export const cellsAt = (indexes) => new Set(indexes.map((i) => DEMO[i]));
