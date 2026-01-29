/**
 * TokenPill - Pure visual pill component
 *
 * RULES (NON-NEGOTIABLE):
 * - Never absolute-position
 * - Never set font-size ≠ 1em
 * - Never touch vertical-align
 * - No -2px hacks anywhere
 * - May overflow
 * - Must not affect line box
 */

import React from 'react';

interface TokenPillProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  backgroundColor?: string;
  color?: string;
  onClick?: () => void;
}

export function TokenPill({
  children,
  icon,
  backgroundColor = 'transparent',
  color = 'inherit',
  onClick,
}: TokenPillProps) {
  return (
    <span
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',

        fontSize: '1em',
        lineHeight: 1,

        padding: '2px 4px',
        gap: '4px',
        borderRadius: '4px',
        whiteSpace: 'nowrap',

        backgroundColor,
        color,
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {icon && (
        <span
          aria-hidden
          style={{
            width: '1em',
            height: '1em',
            display: 'inline-block',
            flexShrink: 0,
          }}
        >
          {icon}
        </span>
      )}

      <span style={{ lineHeight: 1 }}>{children}</span>
    </span>
  );
}
