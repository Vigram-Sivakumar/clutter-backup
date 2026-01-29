/**
 * useEditorPersistence - Load editor state on mount
 *
 * LOAD ORDER:
 * 1. App mount
 * 2. hydrate()
 * 3. Render blocks
 * 4. Set caret to first block
 */

import { useEffect } from 'react';
import { load } from '../state/persistenceStore';
import { blocks, createParagraphBlock } from '../state/blockStore';
import { setCaret } from '../state/selectionStore';
import { focusBlock } from '../state/editorRefs';

// Track initialization to prevent multiple loads in Strict Mode
let hasInitialized = false;

export function useEditorPersistence() {
  useEffect(() => {
    // Skip if already initialized (prevents Strict Mode double-run)
    if (hasInitialized) return;
    hasInitialized = true;

    // Load saved state
    const loaded = load();

    // If no saved state, create initial block
    if (!loaded || blocks.length === 0) {
      createParagraphBlock(undefined, 0, false); // Don't record in history
    }

    // Set caret to first block
    if (blocks.length > 0) {
      setCaret(blocks[0].blockId);
      focusBlock(blocks[0].blockId);
    }
  }, []);
}
