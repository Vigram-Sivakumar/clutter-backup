import { useState } from 'react';
import { Plus, Folder, MoreVertical } from '../../../../icons';
import { useTheme } from '../../../../hooks/useTheme';
import { spacing } from '../../../../tokens/spacing';
import { radius } from '../../../../tokens/radius';
import { CountBadge } from '../../../ui-primitives';
import { sizing } from '../../../../tokens/sizing';
import { typography } from '../../../../tokens/typography';
import { NoteCard } from '../../shared/note-card';

/**
 * FolderCard Design Specification
 * Single source of truth for all design tokens used in this component
 */
const DESIGN = {
  sizing: {
    borderRadius: radius['6'],
  },
  spacing: {
    cardPadding: spacing['12'],
    headerGap: spacing['8'],
    metadataGap: spacing['8'],
  },
  typography: {
    folderNameSize: typography.fontSize['14'],
    folderNameWeight: typography.fontWeight.semibold,
    previewBaseSize: '10px', // Smaller for better fit in 70% section
  },
  layout: {
    notesSection: '70%',    // Top section height
    infoSection: '30%',     // Bottom section height
  },
  transitions: {
    hover: '400ms cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
} as const;

export interface NotePreview {
  id: string;
  title: string;
  emoji: string | null;
  contentSnippet?: string;
}

export interface FolderCardData {
  id: string;
  name: string;
  emoji?: string | null;
  subtitle?: string;
  noteCount: number;
  folderCount?: number; // Number of subfolders
  color?: string | null;
  previewNotes?: NotePreview[]; // Top 3 notes for preview
}

export interface FolderCardProps {
  folder: FolderCardData;
  onClick: (folderId: string) => void;
  onNoteClick?: (noteId: string) => void; // Click individual note to open it
  onCreateNote?: (folderId: string) => void; // Click empty state to create note
}

export const FolderCard = ({ folder, onClick, onNoteClick, onCreateNote }: FolderCardProps) => {
  const { colors } = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const [isTitleHovered, setIsTitleHovered] = useState(false);

  const count = folder.noteCount;
  const notes = folder.previewNotes;

  return (
    // Layer 1: FolderCard (flex vertical)
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: '100%',
        aspectRatio: '4 / 3',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: sizing.radius.md,
        // backgroundColor: colors.background.secondary,
        overflow: 'hidden',
      }}
    >
      {/* Layer 2: NoteCard wrapper (relative) - DocumentIcons placed directly */}
      <div
        style={{
          position: 'relative',
          flex: `0 0 ${DESIGN.layout.notesSection}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Empty state */}
        {count === 0 && (
          <DocumentIcon
            rotation={0}
            offsetX="0%"
            offsetY="0%"
            zIndex={1}
            isHovered={isHovered}
            hoverRotation={0}
            hoverOffsetX="0%"
            hoverOffsetY="-5%"
            enableIndividualHover={false}
            isEmpty={true}
            onCreateNote={() => onCreateNote?.(folder.id)}
          />
        )}
        
        {/* Single document */}
        {count === 1 && (
          <DocumentIcon
            rotation={0}
            offsetX="0%"
            offsetY="0%"
            zIndex={1}
            isHovered={isHovered}
            hoverRotation={0}
            hoverOffsetX="0%"
            hoverOffsetY="-5%"
            enableIndividualHover={false}
            note={notes?.[0]}
            onNoteClick={onNoteClick}
          />
        )}
        
        {/* Two documents */}
        {count === 2 && (
          <>
            <DocumentIcon
              rotation={-5}
              offsetX="-5%"
              offsetY="0%"
              zIndex={1}
              isHovered={isHovered}
              hoverRotation={-8}
              hoverOffsetX="-8%"
              hoverOffsetY="-5%"
              note={notes?.[0]}
              onNoteClick={onNoteClick}
            />
            <DocumentIcon
              rotation={5}
              offsetX="5%"
              offsetY="0%"
              zIndex={2}
              isHovered={isHovered}
              hoverRotation={8}
              hoverOffsetX="8%"
              hoverOffsetY="-5%"
              note={notes?.[1]}
              onNoteClick={onNoteClick}
            />
          </>
        )}
        
        {/* Three or more documents */}
        {count >= 3 && (
          <>
            <DocumentIcon
              rotation={-8}
              offsetX="-5%"
              offsetY="0%"
              zIndex={1}
              isHovered={isHovered}
              hoverRotation={-10}
              hoverOffsetX="-10%"
              hoverOffsetY="-4%"
              note={notes?.[0]}
              onNoteClick={onNoteClick}
            />
            <DocumentIcon
              rotation={0}
              offsetX="0%"
              offsetY="0%"
              zIndex={2}
              isHovered={isHovered}
              hoverRotation={0}
              hoverOffsetX="0%"
              hoverOffsetY="-8%"
              note={notes?.[1]}
              onNoteClick={onNoteClick}
            />
            <DocumentIcon
              rotation={8}
              offsetX="5%"
              offsetY="0%"
              zIndex={3}
              isHovered={isHovered}
              hoverRotation={10}
              hoverOffsetX="10%"
              hoverOffsetY="-4%"
              note={notes?.[2]}
              onNoteClick={onNoteClick}
            />
          </>
        )}
      </div>
      
      {/* Layer 3: FolderInfo (relative) */}
      <div
        style={{
          position: 'relative',
          flex: `0 0 ${DESIGN.layout.infoSection}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: DESIGN.spacing.headerGap,
          padding: DESIGN.spacing.cardPadding,
          borderTop: `1px solid ${colors.border.subtle}`,
          backgroundColor: colors.background.secondary,
        }}
      >
        {/* Folder Name Row with Icon/Emoji and More Menu */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing['4'],
            width: '100%',
            minWidth: 0,
            position: 'relative',
          }}
        >
          {/* Icon or Emoji */}
          <div
            style={{
              fontSize: folder.emoji ? '14px' : undefined,
              lineHeight: 1,
              flexShrink: 0,
              color: folder.emoji ? 'inherit' : colors.text.tertiary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {folder.emoji ? (
              folder.emoji
            ) : (
              <Folder size={16} />
            )}
          </div>
          
          {/* Title */}
          <div
            onClick={() => onClick(folder.id)}
            onMouseEnter={() => setIsTitleHovered(true)}
            onMouseLeave={() => setIsTitleHovered(false)}
            title={folder.name || 'Untitled'}
            style={{
              fontSize: DESIGN.typography.folderNameSize,
              fontWeight: DESIGN.typography.folderNameWeight,
              color: colors.text.default,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              minWidth: 0,
              flex: 1,
              textAlign: 'center',
              textDecoration: isTitleHovered ? 'underline' : 'none',
              transition: 'text-decoration 0.15s ease',
              cursor: 'pointer',
            }}
          >
            {folder.name || 'Untitled'}
          </div>

          {/* More Context Icon (shown on hover) */}
          <div
            style={{
              flexShrink: 0,
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.15s ease',
              cursor: 'pointer',
              color: colors.text.tertiary,
              display: 'flex',
              alignItems: 'center',
            }}
            onClick={(e) => {
              e.stopPropagation();
              // Handle context menu
            }}
          >
            <MoreVertical size={16} />
          </div>
        </div>
        
        {/* Metadata */}
        <div
          style={{
            fontSize: '12px',
            color: colors.text.secondary,
            display: 'flex',
            alignItems: 'center',
            gap: spacing['8'],
          }}
        >
          {folder.noteCount === 0 && (folder.folderCount ?? 0) === 0 ? (
            'Empty'
          ) : (
            <>
              <CountBadge count={folder.noteCount} type="notes" size="sm" />
              <CountBadge count={folder.folderCount ?? 0} type="folders" size="sm" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};


// Single Document Icon - shows note preview or empty state
const DocumentIcon = ({ 
  rotation = 0, 
  offsetX = '0%', 
  offsetY = '0%', 
  zIndex = 1, 
  isHovered = false, 
  hoverRotation = 0, 
  hoverOffsetX = '0%', 
  hoverOffsetY = '0%', 
  enableIndividualHover = true,
  note,
  onNoteClick,
  isEmpty = false,
  onCreateNote,
}: {
  rotation?: number;
  offsetX?: string;
  offsetY?: string;
  zIndex?: number;
  isHovered?: boolean;
  hoverRotation?: number;
  hoverOffsetX?: string;
  hoverOffsetY?: string;
  enableIndividualHover?: boolean;
  note?: NotePreview;
  onNoteClick?: (noteId: string) => void;
  isEmpty?: boolean;
  onCreateNote?: () => void;
}) => {
  const { colors } = useTheme();
  const [isIndividualHover, setIsIndividualHover] = useState(false);
  
  const finalRotation = isHovered ? hoverRotation : rotation;
  const finalOffsetX = isHovered ? hoverOffsetX : offsetX;
  const finalOffsetY = isHovered ? hoverOffsetY : offsetY;
  
  // Additional lift when individually hovered (only if enabled)
  const individualLiftY = (enableIndividualHover && isIndividualHover) ? '-8%' : '0%';
  const combinedOffsetY = `calc(${finalOffsetY} + ${individualLiftY})`;
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isEmpty && onCreateNote) {
      onCreateNote();
    } else if (note && onNoteClick) {
      onNoteClick(note.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      onMouseEnter={enableIndividualHover ? (e) => {
        e.stopPropagation();
        setIsIndividualHover(true);
      } : undefined}
      onMouseLeave={enableIndividualHover ? () => {
        setIsIndividualHover(false);
      } : undefined}
      style={{
        position: 'absolute',
        width: '70%',
        aspectRatio: 17/22, // Letter paper ratio (8.5" / 11")
        transform: `translate(-50%, -50%) translateX(${finalOffsetX}) translateY(${combinedOffsetY}) rotate(${finalRotation}deg)`,
        left: '50%',
        top: '120%',
        zIndex,
        borderRadius: DESIGN.sizing.borderRadius,
        overflow: 'hidden',
        filter: isEmpty 
          ? 'none' 
          : isHovered 
            ? 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.04)) drop-shadow(0 10px 20px rgba(0, 0, 0, 0.05))' 
            : 'drop-shadow(0 1px 3px rgba(0, 0, 0, 0.03)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.02))',
        transition: `transform ${DESIGN.transitions.hover}, filter ${DESIGN.transitions.hover}, opacity ${DESIGN.transitions.hover}`,
        opacity: isEmpty ? (isHovered ? 0.6 : 0.4) : 1,
        cursor: ((note && onNoteClick) || (isEmpty && onCreateNote)) ? 'pointer' : 'default',
      }}
    >
      {isEmpty ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            border: `1px dashed ${colors.border.divider}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Plus 
            size={32} 
            style={{ 
              color: colors.text.placeholder,
              opacity: 0.5,
            }} 
          />
        </div>
      ) : (
        <NoteCard 
          note={note || { 
            id: '', 
            title: '', 
            emoji: null, 
            contentSnippet: '...' 
          }}
          fontSize={DESIGN.typography.previewBaseSize}
        />
      )}
    </div>
  );
};

