/**
 * Inline Parser - Text → Segments
 *
 * RULES:
 * - Model = plain text
 * - Deterministic round-trip
 * - No HTML
 * - Extensible (mentions, users later)
 */

import type { Segment } from '../types/inline';

export function parseInline(text: string): Segment[] {
  const out: Segment[] = [];
  const re = /(#\w+)|(@\d{4}-\d{2}-\d{2})|(\[\[[^\]]+\]\])/g;
  let last = 0;

  text.replace(re, (m, h, d, p, i) => {
    if (i > last) out.push({ type: 'text', value: text.slice(last, i) });

    if (h)
      out.push({
        type: 'token',
        token: { type: 'hashtag', value: h.slice(1) },
      });
    else if (d)
      out.push({ type: 'token', token: { type: 'date', value: d.slice(1) } });
    else
      out.push({
        type: 'token',
        token: { type: 'page', value: p.slice(2, -2) },
      });

    last = i + m.length;
    return m;
  });

  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

export function serializeInline(segs: Segment[]): string {
  return segs
    .map((s) =>
      s.type === 'text'
        ? s.value
        : s.token.type === 'hashtag'
          ? `#${s.token.value}`
          : s.token.type === 'date'
            ? `@${s.token.value}`
            : `[[${s.token.value}]]`
    )
    .join('');
}
