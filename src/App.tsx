import { useState } from 'react';
import TopBar from './components/TopBar';
import FilterBar, { FilterState } from './components/FilterBar';
import StatsBar from './components/StatsBar';
import CopyGrid from './components/CopyGrid';
import CopyModal from './components/CopyModal';
import ViewModal from './components/ViewModal';
import AdminSetup from './components/AdminSetup';
import DeleteModal from './components/DeleteModal';
import { useCopies, Copy } from './hooks/useCopies';
import { useAdminPassword } from './hooks/useAdminPassword';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { copies, loading: copiesLoading } = useCopies();
  const { passwordHash, exists: adminExists, loading: adminLoading } = useAdminPassword();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCopy, setEditingCopy] = useState<Copy | null>(null);
  
  const [viewingCopy, setViewingCopy] = useState<Copy | null>(null);
  const [deletingCopy, setDeletingCopy] = useState<Copy | null>(null);
  
  const [filters, setFilters] = useState<FilterState>({
    type: 'All',
    platform: 'All',
    status: 'All',
    hasContent: 'All',
    sortBy: 'Newest'
  });

  if (adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (adminExists === false) {
    return <AdminSetup />;
  }

  const handleNewCopy = () => {
    setEditingCopy(null);
    setIsModalOpen(true);
  };

  const handleEditCopy = (copy: Copy) => {
    setEditingCopy(copy);
    setIsModalOpen(true);
  };

  const filteredCopies = copies.filter(copy => {
    if (filters.type !== 'All' && copy.type !== filters.type) return false;
    if (filters.platform !== 'All' && copy.platform !== filters.platform) return false;
    if (filters.status !== 'All' && copy.status !== filters.status) return false;
    
    if (filters.hasContent === 'Has flyer copy' && !copy.flyerCopy?.trim()) return false;
    if (filters.hasContent === 'Has video script' && !copy.videoScript?.trim()) return false;
    if (filters.hasContent === 'Has image' && !copy.hasImage) return false;
    
    return true;
  }).sort((a, b) => {
    if (filters.sortBy === 'Title A-Z') {
      return (a.headline || '').localeCompare(b.headline || '');
    }
    if (filters.sortBy === 'Title Z-A') {
      return (b.headline || '').localeCompare(a.headline || '');
    }
    
    const timeA = a.createdAt?.toMillis?.() || 0;
    const timeB = b.createdAt?.toMillis?.() || 0;
    
    if (filters.sortBy === 'Oldest') {
      return timeA - timeB;
    }
    
    // Default: Newest
    return timeB - timeA;
  });

  const hasFilters = filters.type !== 'All' || filters.platform !== 'All' || filters.status !== 'All' || filters.hasContent !== 'All' || filters.sortBy !== 'Newest';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TopBar onNewCopy={handleNewCopy} />
      <FilterBar filters={filters} setFilters={setFilters} />
      <StatsBar copies={copies} />
      
      <main className="flex-1 flex flex-col w-full max-w-[1600px] mx-auto">
        <CopyGrid 
          copies={filteredCopies} 
          loading={copiesLoading} 
          onEdit={handleEditCopy} 
          onDelete={(copy) => setDeletingCopy(copy)}
          onView={(copy) => setViewingCopy(copy)}
          hasFilters={hasFilters}
          onClearFilters={() => setFilters({ type: 'All', platform: 'All', status: 'All', hasContent: 'All', sortBy: 'Newest' })}
          onCreateFirst={handleNewCopy}
        />
      </main>

      {isModalOpen && (
        <CopyModal 
          copy={editingCopy} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}

      {viewingCopy && (
        <ViewModal
          copy={viewingCopy}
          onClose={() => setViewingCopy(null)}
          onEdit={(copy) => {
            setViewingCopy(null);
            handleEditCopy(copy);
          }}
        />
      )}

      {deletingCopy && (
        <DeleteModal
          copy={deletingCopy}
          passwordHash={passwordHash}
          onClose={() => setDeletingCopy(null)}
        />
      )}
    </div>
  );
}
