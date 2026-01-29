/**
 * EditorChromeLayer - Global chrome overlay (mounted once)
 *
 * LOCKED RULES:
 * - Mounted once, never unmounted
 * - Direct DOM manipulation (no React re-renders)
 * - No flicker
 * - Chrome never touches text
 * - Hover is block-semantic, not pixel-based
 * - Positions ONCE per hover change via ref
 */

import { useEffect, useRef } from 'react';
import { DotsSixVertical } from '@clutter/ui';
import {
  getHoveredBlock,
  getHoveringChrome,
  subscribeHover,
  setHoveringChrome,
} from '../../state/hoverStore';

export function EditorChromeLayer() {
  const chromeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    console.log('[Chrome] Subscribing to hover changes');
    return subscribeHover(() => {
      console.log('[Chrome] Hover callback triggered');
      const blockId = getHoveredBlock();
      const chromeHovered = getHoveringChrome();
      const el = chromeRef.current;

      console.log('[Chrome] State:', { blockId, chromeHovered, hasEl: !!el });

      if (!el) return;

      // Hide chrome only if BOTH block and chrome are not hovered
      if (!blockId && !chromeHovered) {
        console.log('[Chrome] Hiding chrome (both unhovered)');
        el.style.opacity = '0';
        return;
      }

      // If chrome is hovered but no block ID, keep chrome visible but don't reposition
      if (!blockId) {
        console.log(
          '[Chrome] Keeping chrome visible (chrome hovered, no block)'
        );
        return;
      }

      // Get editor root and hovered block
      const root = document.querySelector('.editor-root') as HTMLElement | null;
      const block = document.querySelector(
        `[data-block-id="${blockId}"]`
      ) as HTMLElement | null;

      console.log('[Chrome] Elements found:', {
        hasRoot: !!root,
        hasBlock: !!block,
      });

      if (!root || !block) return;

      // Convert viewport coordinates to editor-root relative coordinates
      const rootRect = root.getBoundingClientRect();
      const blockRect = block.getBoundingClientRect();

      const relativeTop = blockRect.top - rootRect.top;

      console.log('[Chrome] Rects:', {
        rootLeft: rootRect.left,
        blockTop: blockRect.top,
        relativeTop,
        blockHeight: blockRect.height,
      });

      // Position chrome in center of left gutter
      const GUTTER_WIDTH = 64; // Left gutter is 64px wide
      const CHROME_OFFSET = 32; // Center chrome in gutter

      // Direct DOM manipulation (no React re-render)
      el.style.opacity = '1';
      el.style.position = 'absolute'; // Relative to editor-root
      el.style.top = `${relativeTop}px`;
      el.style.left = `${-GUTTER_WIDTH + CHROME_OFFSET}px`; // Simple gutter math
      el.style.height = `${blockRect.height}px`;

      console.log('[Chrome] Applied styles:', {
        position: el.style.position,
        top: el.style.top,
        left: el.style.left,
        opacity: el.style.opacity,
      });
    });
  }, []);

  const handleChromeClick = () => {
    const blockId = getHoveredBlock();
    if (!blockId) return;
    console.log('[Chrome] Click: openBlockMenu', blockId);
    // TODO: openBlockMenu(blockId)
  };

  return (
    <div
      ref={chromeRef}
      className="editor-chrome"
      style={{
        opacity: 0,
        transition: 'opacity 120ms ease',
      }}
      onMouseEnter={() => setHoveringChrome(true)}
      onMouseLeave={() => setHoveringChrome(false)}
    >
      <div className="editor-chrome-hitbox">
        <button
          className="chrome-button"
          onMouseDown={(e) => e.preventDefault()} // 🔒 CRITICAL: prevent focus/selection loss
          onClick={handleChromeClick}
          title="Drag to move"
        >
          <DotsSixVertical size={16} weight="bold" />
        </button>
      </div>
    </div>
  );
}
