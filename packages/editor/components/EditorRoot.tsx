/**
 * EditorRoot - Single entry point for the editor
 *
 * WIRING:
 * - Persistence loads on mount
 * - BlockRenderer renders all blocks
 * - Chrome layer overlays
 * - Keyboard/clipboard handlers
 */

import React from 'react';
import { handleArrowKey } from '../state/navigationStore';
import { handleRangeDelete } from '../state/deletionStore';
import { getSelection } from '../state/selectionStore';
import { handleCopy, handleCut, handlePaste } from '../state/clipboardStore';
import { undo, redo, canUndo, canRedo } from '../state/historyStore';
import { blocks, subscribe as subscribeBlocks } from '../state/blockStore';
import {
  subscribe as subscribeSelection,
  clearSelection,
} from '../state/selectionStore';
import { focusBlock } from '../state/editorRefs';
import { useEditorPersistence } from '../hooks/useEditorPersistence';
import { BlockRenderer } from './blocks/BlockRenderer';
import { EditorChromeLayer } from './chrome/EditorChromeLayer';

export function EditorRoot() {
  // Load persisted state on mount
  useEditorPersistence();

  // Re-render on structural changes (create/remove/transform) or selection changes (for placeholder)
  const [, forceUpdate] = React.useState(0);
  React.useEffect(() => {
    const unsubBlocks = subscribeBlocks(() => forceUpdate((n) => n + 1));
    const unsubSelection = subscribeSelection(() => forceUpdate((n) => n + 1));
    return () => {
      unsubBlocks();
      unsubSelection();
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Undo/Redo (Cmd/Ctrl + Z/Shift+Z)
    if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        if (canRedo()) redo();
      } else {
        if (canUndo()) undo();
      }
      return;
    }

    // Range deletion (Backspace/Delete)
    if (e.key === 'Backspace' || e.key === 'Delete') {
      const selection = getSelection();
      if (selection?.type === 'range') {
        e.preventDefault();
        handleRangeDelete();
        return;
      }
    }

    // Arrow navigation
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      // Only handle if no text selection or at block boundaries
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        e.preventDefault();
        handleArrowKey(e.key as 'ArrowUp' | 'ArrowDown');
      }
    }
  };

  const onCopy = (e: React.ClipboardEvent) => {
    handleCopy(e.nativeEvent);
  };

  const onCut = (e: React.ClipboardEvent) => {
    handleCut(e.nativeEvent);
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const sel = getSelection();
    if (sel?.type === 'caret') {
      handlePaste(e.nativeEvent, sel.blockId);
    }
  };

  const handleBlur = (e: React.FocusEvent) => {
    // Only clear selection if focus leaves the editor entirely
    // Check if the new focus target is still within the editor
    const currentTarget = e.currentTarget;
    const relatedTarget = e.relatedTarget as Node | null;

    if (!relatedTarget || !currentTarget.contains(relatedTarget)) {
      // Focus left the editor entirely
      clearSelection();
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only react if clicking the root itself (not a child block)
    if (e.target !== e.currentTarget) return;

    // Get last block (guaranteed to exist due to trailing empty block invariant)
    const lastBlock = blocks[blocks.length - 1];
    if (!lastBlock) return;

    // Only focus if last block is empty (trailing empty paragraph)
    if (lastBlock.content.text === '') {
      e.preventDefault();
      focusBlock(lastBlock.blockId);
    }
  };

  return (
    <div
      className="editor-root"
      onKeyDown={handleKeyDown}
      onCopy={onCopy}
      onCut={onCut}
      onPaste={onPaste}
      onBlur={handleBlur}
      onMouseDown={handleMouseDown}
      style={{
        position: 'relative',
        minHeight: '100vh',
      }}
    >
      {/* Render all blocks */}
      {blocks.map((block) => (
        <BlockRenderer key={block.blockId} block={block} />
      ))}

      {/* Chrome overlay */}
      <EditorChromeLayer />
    </div>
  );
}
