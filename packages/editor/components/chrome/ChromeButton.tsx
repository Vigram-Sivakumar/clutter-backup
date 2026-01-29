/**
 * ChromeButton - Insert below button with selection support
 *
 * RULES:
 * - No selection hacks
 * - No cursor math
 * - No editor state leaks
 * - Shift+click for range selection
 * - Click for caret selection
 */

import React from 'react';
import { createParagraphBlock } from '../../state/blockStore';
import { getSelection, setCaret, setRange } from '../../state/selectionStore';

interface ChromeButtonProps {
  blockId: string;
}

export function ChromeButton({ blockId }: ChromeButtonProps) {
  const handleClick = () => {
    createParagraphBlock(blockId);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.shiftKey) {
      const anchor = getSelection();
      if (anchor?.type === 'caret') {
        setRange(anchor.blockId, blockId);
      }
    } else {
      setCaret(blockId);
    }
  };

  return (
    <button
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      style={{
        pointerEvents: 'auto',
        cursor: 'pointer',
        padding: '4px 8px',
        borderRadius: '4px',
        border: '1px solid #ddd',
        background: '#fff',
        fontSize: '14px',
      }}
      aria-label="Insert block below"
    >
      +
    </button>
  );
}
