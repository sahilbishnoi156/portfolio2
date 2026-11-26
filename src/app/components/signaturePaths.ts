/**
 * Hand-crafted connected lowercase cursive brush strokes spelling "sahil" and "poonia".
 * Designed to mimic physical MS Paint / calligraphy brush writing:
 *  - Connected cursive strokes with organic loops and a retractable final flourish
 *  - Secondary bristle pressure echoes for authentic brush feel
 *  - Crisp brush dots above each "i"
 */
export const MAIN_WORD_PATH =
  // Cursive "S" (wider bottom belly & eyelet loop, height: 140px, 25% taller than "h")
  "M 6 168 " +
  "C 32 148, 66 118, 92 92 " +
  "C 112 72, 134 36, 130 18 " +
  "C 127 6, 108 12, 98 36 " +
  "C 88 60, 96 100, 84 132 " +
  "C 70 156, 26 160, 16 146 " +
  "C 8 134, 34 122, 54 132 " +
  "C 68 140, 62 156, 74 156 " +
  // Connector into cursive "a" (clean single-line top arch via exact Bezier reversal)
  "C 92 156, 102 138, 116 124 " +
  "C 124 116, 134 116, 140 122 " +
  "C 134 116, 124 116, 116 124 " +
  "C 106 134, 106 151, 120 151 " +
  "C 133 151, 140 138, 140 122 " +
  "C 138 134, 136 146, 143 150 " +
  "C 151 154, 174 136, 198 110 " +
  // Tall right-tilted cursive "h" (height: 112px above y=152 baseline)
  "C 218 88, 238 62, 240 40 " +
  "C 241 36, 234 38, 228 52 " +
  "C 218 76, 206 116, 196 152 " +
  "C 202 138, 206 126, 214 118 " +
  "C 226 108, 246 112, 244 128 " +
  "C 242 138, 236 148, 244 151 " +
  "C 254 154, 272 138, 290 118 " +
  // Lowercase cursive "i" stem (dot drawn separately)
  "C 286 130, 278 144, 285 151 " +
  "C 294 156, 318 136, 338 110 " +
  // Tall right-tilted cursive "l", ending where its original flourish begins
  "C 358 86, 378 60, 380 40 " +
  "C 381 36, 374 38, 368 52 " +
  "C 358 76, 344 118, 342 146";

export const INTRO_L_TAIL_PATH =
  "M 342 146 " +
  "C 341 158, 364 156, 396 142 " +
  "C 424 130, 456 124, 496 128";

export const HERO_L_RETAINED_CURVE_LENGTH = 22;
export const SIGNATURE_INTRO_SESSION_KEY = "portfolio-signature-intro-played";

// Matching slanted dot for "i"
export const I_DOT_PATH =
  "M 297 95 C 299 94, 300 97, 298 98 C 296 99, 295 96, 297 95";

export const POONIA_WORD_PATH =
  // Capital cursive "P" (starts at bowl tip, loops up & around, drops down stem, exits from bottom)
  "M 42 88 " +
  "C 84 90, 106 62, 104 34 " +
  "C 102 -12, 72 -14, 56 4 " +
  "C 42 54, 28 106, 18 152 " +
  // Sweep from bottom of "P" into first cursive "o"
  "C 34 156, 62 152, 82 138 " +
  "C 92 131, 100 124, 108 120 " +
  "C 98 114, 82 122, 80 138 " +
  "C 78 152, 96 155, 108 142 " +
  "C 116 134, 116 124, 108 120 " +
  // High connector into second cursive "o"
  "C 116 128, 138 128, 156 120 " +
  "C 146 114, 130 122, 128 138 " +
  "C 126 152, 144 155, 156 142 " +
  "C 164 134, 164 124, 156 120 " +
  // Connector into cursive "n" (2 downstrokes, 1 arch)
  "C 164 128, 178 126, 188 118 " +
  "C 185 130, 182 140, 180 150 " +
  "C 184 134, 194 118, 208 118 " +
  "C 218 118, 214 136, 212 146 " +
  "C 211 152, 220 154, 232 142 " +
  // Connector into lowercase cursive "i" stem (dot drawn separately)
  "C 240 134, 248 124, 254 118 " +
  "C 250 130, 242 144, 249 151 " +
  // Connector into cursive "a" (same Bezier-reversal top arch as "Sahil")
  "C 258 156, 272 138, 286 124 " +
  "C 294 116, 304 116, 310 122 " +
  "C 304 116, 294 116, 286 124 " +
  "C 276 134, 276 151, 290 151 " +
  "C 303 151, 310 138, 310 122 " +
  // "a" downstroke + matching organic finishing brush tail
  "C 308 134, 306 146, 314 151 " +
  "C 324 156, 350 146, 380 136 " +
  "C 404 128, 430 124, 460 128";

export const POONIA_I_DOT_PATH =
  "M 261 95 C 263 94, 264 97, 262 98 C 260 99, 259 96, 261 95";
