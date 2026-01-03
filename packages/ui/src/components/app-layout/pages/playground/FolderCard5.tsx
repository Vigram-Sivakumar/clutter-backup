import { useState } from 'react';
import { useTheme } from '../../../../hooks/useTheme';
import { MoreVertical, Folder, Plus } from '../../../../icons';
import { spacing } from '../../../../tokens/spacing';
import { NoteCard } from '../../shared/note-card';
import { CountBadge } from '../../../ui-primitives';

export interface NotePreview {
  id: string;
  title: string;
  emoji: string | null;
  contentSnippet?: string;
}

export interface FolderCard5Data {
  id: string;
  name: string;
  emoji?: string | null;
  noteCount: number;
  folderCount?: number;
  previewNotes?: NotePreview[];
}

export interface FolderCard5Props {
  folder: FolderCard5Data;
  onClick: (folderId: string) => void;
  onNoteClick?: (noteId: string) => void;
  onCreateNote?: (folderId: string) => void;
}

export const FolderCard5 = ({ folder, onClick, onNoteClick, onCreateNote }: FolderCard5Props) => {
  const { colors } = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const [isTitleHovered, setIsTitleHovered] = useState(false);

  const count = folder.noteCount;
  const notes = folder.previewNotes;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: '100%',
        aspectRatio: '8 / 9', // Slightly taller for the asymmetric layout
        backgroundColor: colors.background.secondary,
        borderRadius: '12px',
        position: 'relative',
        overflow: 'hidden',
        border: `0.5px solid ${colors.border.subtle}`,
      }}
    >
      {/* Peeking Note Cards - Top Right */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '85%',
          height: '85%',
          pointerEvents: 'none',
        }}
      >
        {/* Empty State */}
        {count === 0 && (
          <PeekingCard
            index={0}
            totalCards={1}
            isHovered={isHovered}
            isEmpty={true}
            onCreateNote={() => onCreateNote?.(folder.id)}
          />
        )}

        {/* Single Note */}
        {count === 1 && (
          <PeekingCard
            index={0}
            totalCards={1}
            isHovered={isHovered}
            note={notes?.[0]}
            onNoteClick={onNoteClick}
          />
        )}

        {/* Two Notes */}
        {count === 2 && (
          <>
            <PeekingCard
              index={0}
              totalCards={2}
              isHovered={isHovered}
              note={notes?.[0]}
              onNoteClick={onNoteClick}
            />
            <PeekingCard
              index={1}
              totalCards={2}
              isHovered={isHovered}
              note={notes?.[1]}
              onNoteClick={onNoteClick}
            />
          </>
        )}

        {/* Three or More Notes */}
        {count >= 3 && (
          <>
            <PeekingCard
              index={0}
              totalCards={3}
              isHovered={isHovered}
              note={notes?.[0]}
              onNoteClick={onNoteClick}
            />
            <PeekingCard
              index={1}
              totalCards={3}
              isHovered={isHovered}
              note={notes?.[1]}
              onNoteClick={onNoteClick}
            />
            <PeekingCard
              index={2}
              totalCards={3}
              isHovered={isHovered}
              note={notes?.[2]}
              onNoteClick={onNoteClick}
            />
          </>
        )}
      </div>

      {/* Folder Info Panel - Bottom Left */}
      <div
        className="folder-card-info"
        style={{
          width: '80%',
          height: '55%',
          position: 'absolute',
          bottom: 0,
          left: 0,
          backgroundColor: colors.background.tertiary,
          borderRadius: '0px 12px 0px 12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 10,
          boxShadow: '4px -4px 24px 8px rgba(0, 0, 0, 0.03), 2px -2px 12px 4px rgba(0, 0, 0, 0.02)',
          padding: spacing['12'],
        }}
      >
        {/* Top: Context Menu Button */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <div
            style={{
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.15s ease',
              cursor: 'pointer',
              color: colors.text.tertiary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '4px',
            }}
            onClick={(e) => {
              e.stopPropagation();
              // Handle context menu
            }}
          >
            <MoreVertical size={16} />
          </div>
        </div>

        {/* Bottom: Folder Info */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: spacing['6'],
          }}
        >
          {/* Folder Icon & Name */}
          <div
            onClick={() => onClick(folder.id)}
            onMouseEnter={() => setIsTitleHovered(true)}
            onMouseLeave={() => setIsTitleHovered(false)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: spacing['4'],
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                fontSize: folder.emoji ? '18px' : undefined,
                lineHeight: 1,
                color: folder.emoji ? 'inherit' : colors.text.secondary,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {folder.emoji ? folder.emoji : <Folder size={20} />}
            </div>
            
            <div
              title={folder.name || 'Untitled'}
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: colors.text.default,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                width: '100%',
                textDecoration: isTitleHovered ? 'underline' : 'none',
                transition: 'text-decoration 0.15s ease',
              }}
            >
              {folder.name || 'Untitled'}
            </div>
          </div>

          {/* Metadata - Counts */}
          <div
            style={{
              fontSize: '12px',
              color: colors.text.secondary,
              display: 'flex',
              alignItems: 'center',
              gap: spacing['6'],
            }}
          >
            {folder.noteCount === 0 && (folder.folderCount ?? 0) === 0 ? (
              <span style={{ color: colors.text.tertiary }}>Empty</span>
            ) : (
              <>
                <CountBadge count={folder.noteCount} type="notes" size="sm" />
                {(folder.folderCount ?? 0) > 0 && (
                  <CountBadge count={folder.folderCount ?? 0} type="folders" size="sm" />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Peeking Card Component - individual note card that peeks from top-right
const PeekingCard = ({
  index,
  totalCards,
  isHovered,
  note,
  onNoteClick,
  isEmpty = false,
  onCreateNote,
}: {
  index: number;
  totalCards: number;
  isHovered: boolean;
  note?: NotePreview;
  onNoteClick?: (noteId: string) => void;
  isEmpty?: boolean;
  onCreateNote?: () => void;
}) => {
  const { colors } = useTheme();
  const [isIndividualHover, setIsIndividualHover] = useState(false);

  // Calculate rotation and position based on card count and index
  const getTransform = () => {
    if (totalCards === 1) {
      // Single card - centered, no rotation
      return {
        rotation: isHovered ? 0 : 0,
        bottom: isHovered ? '5%' : '0%',
        right: '20%',
        zIndex: 3,
      };
    } else if (totalCards === 2) {
      // Two cards - slight rotation
      if (index === 0) {
        return {
          rotation: isHovered ? -8 : -5,
          bottom: isHovered ? '3%' : '0%',
          right: '22%',
          zIndex: 1,
        };
      } else {
        return {
          rotation: isHovered ? 8 : 5,
          bottom: isHovered ? '8%' : '4%',
          right: '18%',
          zIndex: 2,
        };
      }
    } else {
      // Three cards - stacked effect
      if (index === 0) {
        return {
          rotation: isHovered ? -8 : -5,
          bottom: isHovered ? '2%' : '0%',
          right: '22%',
          zIndex: 1,
        };
      } else if (index === 1) {
        return {
          rotation: isHovered ? 12 : 10,
          bottom: isHovered ? '12%' : '8%',
          right: '18%',
          zIndex: 2,
        };
      } else {
        return {
          rotation: isHovered ? 5 : 3,
          bottom: isHovered ? '5%' : '1%',
          right: '20%',
          zIndex: 3,
        };
      }
    }
  };

  const transform = getTransform();
  const individualLift = isIndividualHover ? '-5%' : '0%';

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
      onMouseEnter={(e) => {
        e.stopPropagation();
        setIsIndividualHover(true);
      }}
      onMouseLeave={() => {
        setIsIndividualHover(false);
      }}
      style={{
        position: 'absolute',
        width: '75%',
        height: '82%',
        bottom: `calc(${transform.bottom} + ${individualLift})`,
        right: transform.right,
        zIndex: transform.zIndex,
        rotate: `${transform.rotation}deg`,
        boxShadow: isEmpty
          ? 'none'
          : `0 ${2 + transform.zIndex}px ${8 + transform.zIndex * 2}px rgba(0, 0, 0, ${0.03 + transform.zIndex * 0.01}), 0 1px ${3 + transform.zIndex}px rgba(0, 0, 0, ${0.02 + transform.zIndex * 0.01})`,
        transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        cursor: ((note && onNoteClick) || (isEmpty && onCreateNote)) ? 'pointer' : 'default',
        pointerEvents: 'auto',
        opacity: isEmpty ? (isHovered ? 0.6 : 0.4) : 1,
      }}
    >
      {isEmpty ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            border: `1px dashed ${colors.border.divider}`,
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.background.default,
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
            contentSnippet: '...',
          }}
          fontSize="9px"
        />
      )}
    </div>
  );
};

