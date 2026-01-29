# Legacy Block Components

This folder contains the old block implementations that use:

- NodeViewWrapper
- BlockWrapper pattern
- ProseMirror paragraph styling assumptions

## Status: DEPRECATED

These files are kept temporarily for compatibility during migration to the new Block architecture.

## New Architecture

New block implementations live in `../blocks/` and use:

- Clean `Block` shell component
- No NodeViewWrapper
- Chrome/hover isolation
- One editable surface per block

## Migration Path

1. Port each block type to new architecture
2. Test thoroughly
3. Update all imports
4. Delete this folder when migration is complete

## Files to Migrate

- [ ] Blockquote.tsx
- [ ] Callout.tsx
- [ ] CodeBlock.tsx
- [ ] Heading.tsx
- [ ] HorizontalRule.tsx
- [ ] ListBlock.tsx
- [ ] Paragraph.tsx
- [x] ParagraphBlock.tsx → migrated as blocks/ParagraphBlock.tsx
- [ ] BlockWrapper.tsx (will be replaced by Block.tsx)
