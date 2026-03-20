import { Copy } from '../hooks/useCopies';

export default function StatsBar({ copies }: { copies: Copy[] }) {
  const total = copies.length;
  const ready = copies.filter(c => c.status === 'Ready').length;
  const drafts = copies.filter(c => c.status === 'Draft').length;
  const live = copies.filter(c => c.status === 'Live').length;
  const withFlyer = copies.filter(c => c.flyerCopy?.trim()).length;
  const withScript = copies.filter(c => c.videoScript?.trim()).length;

  return (
    <div className="border-b border-border bg-surface/50">
      <div className="w-full max-w-[1600px] mx-auto flex items-center gap-4 text-xs md:text-sm text-text-secondary px-4 md:px-6 py-3 overflow-x-auto whitespace-nowrap scrollbar-hide">
        <span className="font-medium text-text-primary shrink-0">Total: <span className="font-syne">{total}</span></span>
        <span className="text-border shrink-0">|</span>
        <span className="shrink-0">Ready: <span className="text-text-primary font-syne">{ready}</span></span>
        <span className="text-border shrink-0">|</span>
        <span className="shrink-0">Drafts: <span className="text-text-primary font-syne">{drafts}</span></span>
        <span className="text-border shrink-0">|</span>
        <span className="shrink-0">Live: <span className="text-text-primary font-syne">{live}</span></span>
        <span className="text-border shrink-0">|</span>
        <span className="shrink-0">With flyer copy: <span className="text-text-primary font-syne">{withFlyer}</span></span>
        <span className="text-border shrink-0">|</span>
        <span className="shrink-0">With video script: <span className="text-text-primary font-syne">{withScript}</span></span>
      </div>
    </div>
  );
}
