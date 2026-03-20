import { useState } from 'react';
import { Filter, ChevronDown, ChevronUp } from 'lucide-react';

export type FilterState = {
  type: string;
  platform: string;
  status: string;
  hasContent: string;
  sortBy: string;
};

interface FilterBarProps {
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
}

const TYPES = ['All', 'Social media', 'Ad copy', 'Email', 'Announcement'];
const PLATFORMS = ['All', 'Instagram', 'LinkedIn', 'X / Twitter', 'Meta Ads', 'Google Ads', 'Email', 'WhatsApp', 'TikTok'];
const STATUSES = ['All', 'Draft', 'Ready', 'Live'];
const CONTENT_FILTERS = ['All', 'Has flyer copy', 'Has video script', 'Has image'];
const SORT_OPTIONS = ['Newest', 'Oldest', 'Title A-Z', 'Title Z-A'];

export default function FilterBar({ filters, setFilters }: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const FilterGroup = ({ label, options, value, onChange }: { label: string, options: string[], value: string, onChange: (v: string) => void }) => (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
      <span className="text-text-muted text-sm font-medium min-w-[80px]">{label}:</span>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-3 py-1.5 rounded-full text-xs sm:text-sm transition-colors border ${
              value === opt 
                ? 'bg-surface-elevated border-primary/50 text-text-primary' 
                : 'bg-transparent border-border text-text-secondary hover:border-text-muted'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );

  const activeFiltersCount = Object.values(filters).filter(v => v !== 'All' && v !== 'Newest').length;

  return (
    <div className="border-b border-border bg-surface">
      <div className="w-full max-w-[1600px] mx-auto">
        {/* Mobile Toggle Button */}
        <div className="md:hidden px-4 py-3 flex items-center justify-between border-b border-border/50">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 text-sm font-medium text-text-primary hover:text-primary transition-colors"
          >
            <Filter size={16} />
            Filters
            {activeFiltersCount > 0 && (
              <span className="bg-primary text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                {activeFiltersCount}
              </span>
            )}
          </button>
          <button onClick={() => setIsOpen(!isOpen)} className="text-text-muted">
            {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>

        {/* Filter Content */}
        <div className={`px-4 md:px-6 py-4 flex-col gap-4 ${isOpen ? 'flex' : 'hidden md:flex'}`}>
          <FilterGroup 
            label="Type" 
            options={TYPES} 
            value={filters.type} 
            onChange={(v) => setFilters({ ...filters, type: v })} 
          />
          <FilterGroup 
            label="Platform" 
            options={PLATFORMS} 
            value={filters.platform} 
            onChange={(v) => setFilters({ ...filters, platform: v })} 
          />
          <FilterGroup 
            label="Status" 
            options={STATUSES} 
            value={filters.status} 
            onChange={(v) => setFilters({ ...filters, status: v })} 
          />
          <FilterGroup 
            label="Has content" 
            options={CONTENT_FILTERS} 
            value={filters.hasContent} 
            onChange={(v) => setFilters({ ...filters, hasContent: v })} 
          />
          <FilterGroup 
            label="Sort by" 
            options={SORT_OPTIONS} 
            value={filters.sortBy} 
            onChange={(v) => setFilters({ ...filters, sortBy: v })} 
          />
        </div>
      </div>
    </div>
  );
}
