# Testing Custom ESLint Rules

## Quick Test (Once Rules Are Enabled)

### Test no-manual-block-create Rule

Create a test file with a violation:

```bash
cat > /tmp/test-block-create.ts << 'EOF'
import { Editor } from '@tiptap/core';

export function testHandler(editor: Editor) {
  const { state } = editor;

  // This should trigger the rule
  const node = state.schema.nodes.paragraph.create({ indent: 0 });

  return true;
}
EOF

# Run ESLint (should fail when rule is enabled)
npx eslint /tmp/test-block-create.ts

# Clean up
rm /tmp/test-block-create.ts
```

**Expected output when rule is enabled:**

```
/tmp/test-block-create.ts
  7:16  error  Do not use manual .create() on schema nodes.
               Use createBlockNode() or createCleanBlockAttrs() instead
               editor/no-manual-block-create

✖ 1 problem (1 error, 0 warnings)
```

### Test Exception Comment

```typescript
// This should NOT trigger the rule (has exception comment)
// eslint-disable-next-line no-manual-block-create
// JUSTIFICATION: Testing low-level ProseMirror behavior
const node = state.schema.nodes.paragraph.create({ blockId: 'test' });
```

### Test use-design-tokens Rule

Create a test file with violations:

```bash
cat > /tmp/test-design-tokens.tsx << 'EOF'
import React from 'react';

export function TestComponent() {
  return (
    <div
      style={{
        color: '#131210',
        backgroundColor: 'rgb(250, 250, 248)',
        padding: 8,
        margin: '16px',
        fontSize: 16,
        zIndex: 1000,
      }}
    >
      Hardcoded values
    </div>
  );
}
EOF

# Run ESLint (should fail when rule is enabled)
npx eslint /tmp/test-design-tokens.tsx

# Clean up
rm /tmp/test-design-tokens.tsx
```

**Expected output when rule is enabled:**

```
/tmp/test-design-tokens.tsx
   7:16  error  Avoid hardcoded color "#131210". Use tokens from @clutter/ui/tokens/colors  use-design-tokens
   8:27  error  Avoid hardcoded color "rgb(250, 250, 248)". Use tokens from @clutter/ui/tokens/colors  use-design-tokens
   9:17  error  Avoid magic number 8 for spacing/sizing. Use tokens from @clutter/editor/tokens  use-design-tokens
  10:16  error  Avoid magic number 16px for spacing/sizing. Use tokens from @clutter/editor/tokens  use-design-tokens
  11:18  error  Avoid hardcoded fontSize 16. Use typography.* from @clutter/editor/tokens  use-design-tokens
  12:16  error  Avoid hardcoded z-index 1000. Use sizing.zIndex.* from @clutter/editor/tokens  use-design-tokens

✖ 6 problems (6 errors, 0 warnings)
```

**Correct version using tokens:**

```tsx
import React from 'react';
import { useTheme } from '@clutter/shared';
import { colors } from '@clutter/ui/tokens/colors';
import { spacing, typography, sizing } from '@clutter/editor/tokens';

export function TestComponent() {
  const theme = useTheme();

  return (
    <div
      style={{
        color: colors[theme.mode].text.default,
        backgroundColor: colors[theme.mode].background.default,
        padding: spacing['8'],
        margin: spacing['16'],
        fontSize: typography.body,
        zIndex: sizing.zIndex.dropdown,
      }}
    >
      Using design tokens
    </div>
  );
}
```

## Current Status

✅ Rule implemented and ready  
✅ Rule exported from rules/index.js  
✅ Documentation complete  
⚠️ Not yet active (ESLint 8 limitation)

## Activation Steps

See `.eslint-local/README.md` for full activation instructions with ESLint 9+ or eslint-plugin-local.
