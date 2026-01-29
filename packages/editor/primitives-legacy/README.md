# Legacy Inline Token Primitives

This folder contains the old inline token implementations that may have:

- Flex hacks
- Padding issues
- Font-size adjustments
- Vertical-align tricks
- Line height pollution

## Status: DEPRECATED

These files are kept temporarily for reference during migration.

## New Architecture

New inline token implementations live in `../primitives/` and use:

- Clean `InlineToken` wrapper (1em height lock)
- Clean `TokenPill` visual (no line box pollution)
- Matches Notion/Craft/Tana model

## Rules (Locked)

**InlineToken:**

- Only inline box editor sees
- Cursor height = text height
- Nothing inside affects layout flow

**TokenPill:**

- Never absolute-position
- Never set font-size ≠ 1em
- Never touch vertical-align
- No -2px hacks

## Usage

```tsx
<InlineToken>
  <TokenPill icon={<Icon />} backgroundColor="...">
    Today
  </TokenPill>
</InlineToken>
```

## Files

- InlineToken.tsx → migrated to primitives/InlineToken.tsx
- TokenPill.tsx → migrated to primitives/TokenPill.tsx
