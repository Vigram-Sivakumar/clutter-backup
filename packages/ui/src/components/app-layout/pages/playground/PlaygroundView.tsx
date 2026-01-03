import { PageTitleSection } from '../../shared/content-header';
import { Palette } from '../../../../icons';
import { sizing } from '../../../../tokens/sizing';
import { FolderCardType2 } from './FolderCardType2';
import { FolderCardType3 } from './FolderCardType3';
import { FolderCard4 } from './FolderCard4';
import { FolderCard5 } from './FolderCard5';

export const PlaygroundView = () => {
  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return (
      <div style={{ 
        padding: '40px', 
        color: '#888', 
        textAlign: 'center' 
      }}>
        Playground is only available in development mode
      </div>
    );
  }

  // Sample folder data for FolderCard5
  const sampleFolder = {
    id: 'test-folder',
    name: 'Project Notes',
    emoji: '📁',
    noteCount: 3,
    folderCount: 2,
    previewNotes: [
      {
        id: '1',
        title: 'Meeting Notes',
        emoji: '📝',
        contentSnippet: 'Discussed project timeline and key deliverables for Q1...',
      },
      {
        id: '2',
        title: 'Ideas',
        emoji: '💡',
        contentSnippet: 'New feature concepts for the upcoming release...',
      },
      {
        id: '3',
        title: 'Todo List',
        emoji: '✅',
        contentSnippet: 'Complete design review, update documentation...',
      },
    ],
  };

  return (
    <>
      <PageTitleSection
        variant="folder"
        folderName="Playground"
        staticDescription="Design and test new components"
        staticIcon={<Palette size={sizing.icon.pageTitleIcon} />}
      />
      
      {/* Design area */}
      <div style={{ display: 'flex', gap: '24px', padding: '24px', flexWrap: 'wrap' }}>
        <div style={{ width: '180px' }}>
          <FolderCardType2 />
        </div>
        <div style={{ width: '150px' }}>
          <FolderCardType3 />
        </div>
        <div style={{ width: '160px' }}>
          <FolderCard4 />
        </div>
        <div style={{ width: '180px' }}>
          <FolderCard5
            folder={sampleFolder}
            onClick={(id) => console.log('Folder clicked:', id)}
            onNoteClick={(id) => console.log('Note clicked:', id)}
            onCreateNote={(id) => console.log('Create note in:', id)}
          />
        </div>
      </div>
    </>
  );
};

