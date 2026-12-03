/**
 * HTTP 5xx response volume across Cloudflare, 18 November 2025.
 * Digitized from the published chart, not raw telemetry. The source is a
 * 1507×733 raster. Align x=86 and x=1452 with the 10:00 and 17:30 UTC ticks.
 * Align y=702 and y=55 with the 0 and 32 million requests/s gridlines.
 * At each whole minute locate the upper edge of the gold area, interpolating
 * between adjacent pixel columns. Store rounded tenths of a million solely
 * to draw the approximate shape. A zero at this precision is not zero errors.
 */
export const CF_5XX_SOURCE = "https://blog.cloudflare.com/18-november-2025-outage/";
export const CF_5XX_RASTER = "https://blog.cloudflare.com/_emdash/api/media/file/01KW48QJPQKY6M0ZGYW9BEGTXJ.png";
export const CF_5XX_DOMAIN = Object.freeze({ start: 600, end: 1065, max: 32 });
export const CF_5XX_EVENTS = Object.freeze({
  permissions: 665,   // 11:05, database permissions change
  networkOnset: 680,  // 11:20, network onset reported in the narrative
  customerErrors: 688, // 11:28, customer HTTP errors in the incident table
  recovery: 870,      // 14:30, correct file deployed globally, main impact resolved
  restored: 1026,     // 17:06, all operations restored
});

const TENTHS_OF_MILLION = [
  1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0,
  0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0,
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1,
  0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 9,
  35, 77, 129, 168, 199, 212, 206, 175, 140, 111, 99, 108, 136, 166, 188,
  197, 191, 163, 132, 111, 97, 100, 127, 157, 186, 217, 245, 260, 268, 274,
  288, 290, 286, 282, 277, 259, 229, 183, 144, 108, 75, 45, 24, 12, 6,
  2, 1, 1, 1, 8, 22, 60, 104, 147, 179, 195, 196, 180, 148, 113,
  83, 47, 27, 18, 18, 35, 72, 114, 149, 182, 216, 241, 257, 264, 265,
  255, 227, 184, 147, 116, 84, 57, 32, 19, 17, 29, 62, 102, 133, 163,
  195, 222, 242, 250, 254, 256, 257, 257, 258, 258, 260, 260, 260, 259, 259,
  260, 262, 261, 261, 262, 264, 264, 265, 264, 263, 263, 262, 263, 261, 262,
  263, 264, 265, 266, 266, 266, 264, 262, 260, 260, 261, 262, 261, 262, 260,
  260, 260, 259, 259, 259, 259, 258, 257, 256, 256, 255, 253, 253, 254, 253,
  258, 256, 255, 254, 251, 249, 249, 247, 244, 242, 243, 241, 238, 236, 235,
  235, 232, 231, 230, 229, 229, 229, 230, 228, 228, 227, 224, 216, 209, 201,
  196, 191, 182, 144, 106, 86, 46, 22, 20, 21, 20, 20, 20, 20, 20,
  20, 19, 19, 19, 18, 18, 19, 19, 19, 19, 19, 19, 18, 18, 17,
  17, 17, 18, 18, 18, 18, 17, 18, 17, 17, 16, 16, 16, 16, 17,
  17, 16, 16, 16, 15, 15, 15, 15, 15, 14, 14, 14, 14, 14, 13,
  13, 13, 13, 13, 12, 12, 13, 13, 12, 12, 11, 12, 12, 12, 12,
  12, 12, 11, 12, 11, 10, 11, 11, 11, 11, 11, 11, 11, 10, 10,
  10, 10, 11, 12, 10, 10, 9, 10, 9, 9, 9, 9, 9, 9, 8,
  8, 8, 8, 8, 8, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6,
  6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5,
  6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4,
  3, 2, 2, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1,
  1, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1,
  1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1,
  1,
];

// [UTC minute of day, approximate million 5xx responses per second]
export const CF_5XX_SERIES = Object.freeze(TENTHS_OF_MILLION.map((count, i) =>
  Object.freeze([CF_5XX_DOMAIN.start + i, count / 10])));
