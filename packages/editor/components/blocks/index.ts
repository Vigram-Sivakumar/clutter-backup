// Block Components (New Architecture)
export { Block } from './Block';
export { ParagraphBlock } from './ParagraphBlock';
export { HeadingBlock } from './HeadingBlock';
export { CodeBlockNew } from './CodeBlockNew';
export { ListItemBlock } from './ListItemBlock';
export { BlockRenderer } from './BlockRenderer';

// Legacy block components (moved to blocks-legacy/)
// Re-export for compatibility during migration
export { Blockquote } from '../blocks-legacy/Blockquote';
export { Callout } from '../blocks-legacy/Callout';
export { CodeBlock } from '../blocks-legacy/CodeBlock';
export { Heading } from '../blocks-legacy/Heading';
export { HorizontalRule } from '../blocks-legacy/HorizontalRule';
export { ListBlock } from '../blocks-legacy/ListBlock';
export { Paragraph } from '../blocks-legacy/Paragraph';

// Legacy UI Components
export {
  BlockWrapper,
  MarkerContainer,
  blockStyles,
  getBlockContainerStyle,
  getMarkerStyle,
  getContentStyle,
} from '../blocks-legacy/BlockWrapper';
