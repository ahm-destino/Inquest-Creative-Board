import { Copy } from '../hooks/useCopies';
import CopyCard from './CopyCard';
import { FileText } from 'lucide-react';

interface CopyGridProps {
  copies: Copy[];
  loading: boolean;
  onEdit: (copy: Copy) => void;
  onDelete: (copy: Copy) => void;
  onView: (copy: Copy) => void;
  hasFilters: boolean;
  onClearFilters: () => void;
  onCreateFirst: () => void;
}

export default function CopyGrid({ copies, loading, onEdit, onDelete, onView, hasFilters, onClearFilters, onCreateFirst }: CopyGridProps) {
  if (loading) {
    return (
      <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 md:gap-6">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="bg-surface border border-border rounded-xl h-96 animate-pulse flex flex-col">
            <div className="w-full h-48 bg-surface-elevated border-b border-border"></div>
            <div className="p-5 flex flex-col gap-4">
              <div className="flex gap-2"><div className="w-16 h-6 bg-surface-elevated rounded"></div><div className="w-20 h-6 bg-surface-elevated rounded"></div></div>
              <div className="w-3/4 h-6 bg-surface-elevated rounded"></div>
              <div className="w-full h-4 bg-surface-elevated rounded"></div>
              <div className="w-full h-4 bg-surface-elevated rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (copies.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center">
        <div className="w-16 h-16 bg-surface-elevated rounded-2xl flex items-center justify-center mb-6 border border-border">
          <FileText size={32} className="text-primary" />
        </div>
        <h2 className="font-syne text-xl md:text-2xl font-semibold text-text-primary mb-2">
          {hasFilters ? "No copies match this filter" : "Your copy board is empty"}
        </h2>
        <p className="text-text-secondary max-w-md mb-8 text-sm md:text-base">
          {hasFilters 
            ? "Try a different combination or clear your filters." 
            : "Write your first marketing copy and pair it with an image for your team."}
        </p>
        {hasFilters ? (
          <button 
            onClick={onClearFilters}
            className="px-6 py-2 rounded-lg border border-border text-text-primary hover:bg-surface-elevated transition-colors text-sm md:text-base"
          >
            Clear filters
          </button>
        ) : (
          <button 
            onClick={onCreateFirst}
            className="bg-primary text-background font-syne font-semibold px-6 py-3 rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity text-sm md:text-base"
          >
            + Create first copy
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 md:gap-6">
      {copies.map(copy => (
        <CopyCard 
          key={copy.id} 
          copy={copy} 
          onEdit={onEdit} 
          onDelete={onDelete} 
          onView={onView}
        />
      ))}
    </div>
  );
}
