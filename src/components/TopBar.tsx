import { Plus } from 'lucide-react';

export default function TopBar({ onNewCopy }: { onNewCopy: () => void }) {
  return (
    <header className="bg-background border-b border-border sticky top-0 z-10">
      <div className="w-full max-w-[1600px] mx-auto px-4 md:px-6 py-3 md:py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 md:gap-4">
          <h1 className="font-syne text-xl md:text-2xl font-semibold text-text-primary">
            Inquest <span className="text-primary">CreativeBoard</span>
          </h1>
          <span className="hidden sm:inline-block bg-surface-elevated text-text-secondary text-xs px-2 py-1 rounded-md border border-border">
            Team workspace
          </span>
        </div>
        <button
          onClick={onNewCopy}
          className="bg-primary text-background font-syne font-semibold px-3 py-2 md:px-4 md:py-2 text-sm md:text-base rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">New copy</span>
          <span className="sm:hidden">New</span>
        </button>
      </div>
    </header>
  );
}
