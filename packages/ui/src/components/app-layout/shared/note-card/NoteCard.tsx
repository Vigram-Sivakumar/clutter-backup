import { useTheme } from '../../../../hooks/useTheme';
import { radius } from '../../../../tokens/radius';
import { typography } from '../../../../tokens/typography';

/**
 * NoteCard Design Specification
 * Reusable card-style note preview component
 */
const DESIGN = {
  sizing: {
    borderRadius: radius['6'], // Corner radius for card
  },
  spacing: {
    padding: '1em',    // Padding inside card (relative to fontSize)
    innerGap: '0.5em',   // Gap between elements (relative to fontSize)
  },
  typography: {
    baseSize: '12px',    // Base font size (everything scales from this)
    titleSize: '1.1em',  // Title size (relative to base)
    contentSize: '0.9em', // Content snippet size (relative to base)
    emojiSize: '1.6em',  // Emoji size (relative to base)
  },
} as const;

/**
 * NoteCard - Reusable card-style note preview component
 * 
 * Purpose:
 * - Shows compact note preview with emoji, title, and content snippet
 * - Used in folder cards, year view previews, and other card-based layouts
 * 
 * Design:
 * - Card with border and padding
 * - Emoji (optional)
 * - Title (single line, truncated)
 * - Content snippet (2 lines max, truncated)
 * 
 * Usage:
 * ```tsx
 * <NoteCard
 *   note={{
 *     id: '123',
 *     title: 'My Note',
 *     emoji: '📝',
 *     contentSnippet: 'This is the first paragraph...'
 *   }}
 * />
 * ```
 */

export interface NoteCardData {
  id: string;
  title: string;
  emoji?: string | null;
  contentSnippet?: string;
}

export interface NoteCardProps {
  /** Note data to display */
  note: NoteCardData;
  
  /** Optional custom base font size (default: '12px') */
  fontSize?: string;
  
  /** Optional onClick handler */
  onClick?: (noteId: string) => void;
}

export const NoteCard = ({ note, fontSize, onClick }: NoteCardProps) => {
  const { colors } = useTheme();
  const baseFontSize = fontSize || DESIGN.typography.baseSize;
  
  const handleClick = onClick ? () => onClick(note.id) : undefined;
  
  return (
    <div
      onClick={handleClick}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: colors.background.default,
        border: `1px solid ${colors.border.default}`,
        borderRadius: DESIGN.sizing.borderRadius,
        fontSize: baseFontSize,
        padding: DESIGN.spacing.padding,
        display: 'flex',
        flexDirection: 'column',
        gap: DESIGN.spacing.innerGap,
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {/* Emoji */}
      {note.emoji && (
        <div
          style={{
            fontSize: DESIGN.typography.emojiSize,
            lineHeight: 1,
          }}
        >
          {note.emoji}
        </div>
      )}
      
      {/* Title */}
      <div
        style={{
          fontSize: DESIGN.typography.titleSize,
          fontWeight: 600,
          color: note.title ? colors.text.secondary : colors.text.placeholder,
          lineHeight: typography.lineHeight.tight,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {note.title || 'Untitled'}
      </div>
      
      {/* Content Snippet */}
      {note.contentSnippet && (
        <div
          style={{
            fontSize: DESIGN.typography.contentSize,
            color: colors.text.tertiary,
            lineHeight: typography.lineHeight.tight,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {note.contentSnippet}
        </div>
      )}
    </div>
  );
};

