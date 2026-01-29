/**
 * ParagraphBlock - Clean paragraph implementation (data-driven)
 *
 * NO LEGACY:
 * - No NodeViewWrapper
 * - No ProseMirror paragraph styling leakage
 * - No reuse of old patterns
 *
 * DATA-DRIVEN:
 * - Uses block.blockId for identity
 * - Applies block.indent via Block component
 * - Respects block.collapsed for rendering
 * - Content from block.content.text
 *
 * KEYBOARD BEHAVIOR:
 * - Enter → new block below
 * - / → slash menu (block-scoped)
 * - No ProseMirror behavior
 * - Selection moves to next block
 *
 * INLINE TOKENS:
 * - Store only text
 * - On render: parseInline(text) → InlineRenderer
 * - On edit/copy/paste: always text
 * - Deterministic round-trip
 */

import React from 'react';
import { Block } from './Block';
import type { BlockModel } from '../../types/block';
import {
  createParagraphBlock,
  openSlashMenu,
  removeBlock,
  getPreviousBlock,
  getNextBlock,
  getBlockText,
  setBlockText,
} from '../../state/blockStore';
import { setCaret } from '../../state/selectionStore';
import { composition } from '../../state/compositionStore';
import {
  registerBlockContent,
  focusBlock as focusBlockContent,
} from '../../state/editorRefs';

interface ParagraphBlockProps {
  block: BlockModel;
  className?: string;
  showPlaceholder: boolean;
  isOnlyBlock: boolean;
}

export function ParagraphBlock({
  block,
  className,
  showPlaceholder,
  isOnlyBlock,
}: ParagraphBlockProps) {
  // Guard: text written ONCE, never again
  const didInitRef = React.useRef(false);

  // Ref callback: register + set initial text ONCE
  const handleRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      // Register in central ref registry
      registerBlockContent(block.blockId, el);

      if (!el) return;
      if (didInitRef.current) return; // Already initialized

      el.textContent = block.content.text;
      didInitRef.current = true;
    },
    [block.blockId]
  );

  // Collapsed blocks still render, children are hidden at list level
  // (handled by parent renderer, not here)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Enter: Create new block below (no text commit - DOM owns text)
    if (e.key === 'Enter') {
      e.preventDefault();

      const newBlock = createParagraphBlock(block.blockId, block.indent);
      focusBlockContent(newBlock.blockId);
      return;
    }

    // Backspace: Delete empty block or merge
    if (e.key === 'Backspace') {
      const text = getBlockText(block.blockId);

      // A) Text exists → let browser delete character
      if (text.length > 0) return;

      e.preventDefault();

      // B) Empty block
      const prev = getPreviousBlock(block.blockId);
      if (!prev) return;

      // Merge behavior (phase 1 = simple)
      removeBlock(block.blockId);
      focusBlock(prev.blockId);
      return;
    }

    // Delete: Remove next block if current is empty
    if (e.key === 'Delete') {
      const text = getBlockText(block.blockId);
      if (text.length > 0) return;

      e.preventDefault();

      const next = getNextBlock(block.blockId);
      if (!next) return;

      removeBlock(next.blockId);
      return;
    }
  };

  const handleCompositionStart = () => {
    composition.start(block.blockId);
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLDivElement>) => {
    composition.end(block.blockId);
    // Commit text after composition ends
    const text = e.currentTarget.textContent ?? '';
    setBlockText(block.blockId, text);
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    // 🔒 ignore input during composition
    if (composition.is(block.blockId)) return;

    // Check for slash command trigger (deferred to avoid re-render during typing)
    const text = e.currentTarget.textContent ?? '';
    if (text.endsWith('/')) {
      queueMicrotask(() => openSlashMenu(block.blockId));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    // Commit text to store on blur
    const text = e.currentTarget.textContent ?? '';
    setBlockText(block.blockId, text);
  };

  // 🔒 Track focus for placeholder logic (idempotent, no re-render if same block)
  const handleFocus = () => {
    setCaret(block.blockId);
  };

  // 🔒 LOCKED: contentEditable ALWAYS has ZERO children, DOM owns text ALWAYS

  return (
    <Block block={block} className={className}>
      <div
        ref={handleRef}
        className="block-content"
        contentEditable
        data-placeholder={
          showPlaceholder
            ? isOnlyBlock
              ? 'Start writing...'
              : "Type something or '/' for commands"
            : ''
        }
        suppressContentEditableWarning
        spellCheck
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onInput={handleInput}
        onBlur={handleBlur}
        onFocus={handleFocus}
      />
    </Block>
  );
}
