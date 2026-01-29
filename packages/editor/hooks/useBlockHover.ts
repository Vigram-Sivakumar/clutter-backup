/**
 * useBlockHover - Block-local hover detection
 *
 * NO GEOMETRY MATH
 * NO MOUSEMOVE
 * Block-semantic, not pixel-based
 *
 * Attach to hover gutters ONLY, never to text content
 */

import { setHoveredBlock } from '../state/hoverStore';

export function useBlockHover(blockId: string) {
  const onEnter = () => {
    setHoveredBlock(blockId);
  };

  const onLeave = () => {
    setHoveredBlock(null);
  };

  return { onEnter, onLeave };
}
