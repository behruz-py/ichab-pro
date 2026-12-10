/**
 * Brand tones as CSS-variable rgb triples (defined per theme in globals.css).
 * Use as `rgba(${tone(i)},0.5)` / `rgb(${tone(i)})` to give sibling items
 * distinct but on-brand colours.
 */
export const TONES = [1, 2, 3, 4, 5, 6].map((n) => `var(--tone-${n})`);
export const tone = (i: number) => TONES[i % TONES.length];
