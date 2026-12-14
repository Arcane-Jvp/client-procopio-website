// Widths track the shared site frame (90% on mobile; 80% up to 100rem)
// and subtract the padding and column gaps of each actual image slot.
export const POSTER_SIZES = "(width < 48rem) 90vw, (width < 64rem) 80vw, (width < 125rem) calc(44.45vw - 9px), 880px";
export const CATALOG_SIZES = [
  "(width < 40rem) calc(45vw - 16px)",
  "(width < 48rem) calc(30vw - 24px)",
  "(width < 64rem) calc(26.67vw - 24px)",
  "(width < 125rem) calc(20vw - 21px)",
  "379px",
].join(", ");
export const PROCESS_SIZES = [
  "(width < 48rem) calc(90vw - 24px)",
  "(width < 125rem) calc(26.67vw - 21px)",
  "512px",
].join(", ");
