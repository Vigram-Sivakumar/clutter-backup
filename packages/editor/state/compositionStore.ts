/**
 * Composition Store - IME composition tracking
 *
 * RULES (NON-NEGOTIABLE):
 * - Never parse inline tokens during composition
 * - Never mutate model text during composition
 * - Let browser handle IME
 * - Parse only after composition ends
 * - Composition is block-local
 *
 * GUARANTEES:
 * - IME works (JP/KR/ZH)
 * - No token corruption
 * - No cursor jumps
 * - Deterministic model
 * - Matches Notion/Craft behavior
 */

let composingBlockId: string | null = null;

export const composition = {
  start(blockId: string) {
    composingBlockId = blockId;
  },

  end(blockId: string) {
    if (composingBlockId === blockId) {
      composingBlockId = null;
    }
  },

  is(blockId: string): boolean {
    return composingBlockId === blockId;
  },
};
