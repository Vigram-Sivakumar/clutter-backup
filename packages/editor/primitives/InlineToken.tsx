/**
 * InlineToken - The ONLY inline participant the editor sees
 *
 * RULES (NON-NEGOTIABLE):
 * - This is the only inline box the editor sees
 * - Cursor height = text height
 * - Nothing inside this may affect layout flow
 * - No flex, no padding, no hacks
 *
 * LOCKED LINE METRICS:
 * - height: 1em
 * - lineHeight: 1em
 * - fontSize: inherit
 * - verticalAlign: baseline
 */

import React from 'react';

interface InlineTokenProps {
  children: React.ReactNode;
  as?: 'span';
}

export function InlineToken({ children, as = 'span' }: InlineTokenProps) {
  const Component = as;

  return (
    <Component
      contentEditable={false}
      className="inline-token"
      style={{
        display: 'inline-block',
        verticalAlign: 'baseline',

        /* lock line metrics */
        height: '1em',
        lineHeight: '1em',
        fontSize: 'inherit',

        position: 'relative',

        padding: 0,
        margin: 0,
        whiteSpace: 'nowrap',
        userSelect: 'none',
      }}
    >
      {children}
    </Component>
  );
}
