/**
 * Inline Token Types
 *
 * LOCKED RULES:
 * - Inline tokens are plain-text encoded
 * - No HTML in model
 * - Deterministic round-trip
 *
 * FORMATS:
 * - Hashtag: #tag
 * - Date: @2026-01-25 (ISO only)
 * - Page: [[blockId]]
 */

export type InlineToken =
  | { type: 'hashtag'; value: string }
  | { type: 'date'; value: string } // ISO
  | { type: 'page'; value: string }; // blockId

export type Segment =
  | { type: 'text'; value: string }
  | { type: 'token'; token: InlineToken };
