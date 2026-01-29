/**
 * HeadingBlock - Heading block type
 *
 * RULES:
 * - Different typography only
 * - Same .block-content
 * - Same InlineRenderer
 * - Same Block shell
 */

import React from 'react';
import { Block } from './Block';
import type { BlockModel } from '../../types/block';
import {
  createParagraphBlock,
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

interface HeadingBlockProps {
  block: BlockModel;
  className?: string;
  showPlaceholder: boolean;
}

export function HeadingBlock({
  block,
  className,
  showPlaceholder,
}: HeadingBlockProps) {
  const didInitRef = React.useRef(false);

  const handleRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      registerBlockContent(block.blockId, el);

      if (!el) return;
      if (didInitRef.current) return;

      el.textContent = block.content.text;
      didInitRef.current = true;
    },
    [block.blockId]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();

      const newBlock = createParagraphBlock(block.blockId, block.indent);
      focusBlockContent(newBlock.blockId);
      return;
    }

    if (e.key === 'Backspace') {
      const text = getBlockText(block.blockId);
      if (text.length > 0) return;

      e.preventDefault();

      const prev = getPreviousBlock(block.blockId);
      if (!prev) return;

      removeBlock(block.blockId);
      focusBlock(prev.blockId);
      return;
    }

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
    const text = e.currentTarget.textContent ?? '';
    setBlockText(block.blockId, text);
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    if (composition.is(block.blockId)) return;

    const text = e.currentTarget.textContent ?? '';
    if (text.endsWith('/')) {
      queueMicrotask(() => openSlashMenu(block.blockId));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const text = e.currentTarget.textContent ?? '';
    setBlockText(block.blockId, text);
  };

  // 🔒 Track focus for placeholder logic (idempotent, no re-render if same block)
  const handleFocus = () => {
    setCaret(block.blockId);
  };

  return (
    <Block block={block} className={className}>
      <div
        ref={handleRef}
        className="block-content"
        contentEditable
        data-placeholder={showPlaceholder ? 'Heading' : ''}
        suppressContentEditableWarning
        spellCheck
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onInput={handleInput}
        onBlur={handleBlur}
        onFocus={handleFocus}
        style={{
          fontSize: '24px',
          fontWeight: 600,
          lineHeight: 1.3,
        }}
      />
    </Block>
  );
}
