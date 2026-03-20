import { useState } from 'react';
import { Edit2, Trash2, Image as ImageIcon, Paintbrush, Video, Eye } from 'lucide-react';
import { Copy } from '../hooks/useCopies';

interface CopyCardProps {
  copy: Copy;
  onEdit: (copy: Copy) => void;
  onDelete: (copy: Copy) => void;
  onView: (copy: Copy) => void;
}

export default function CopyCard({ copy, onEdit, onDelete, onView }: CopyCardProps) {
  const [showFullFlyer, setShowFullFlyer] = useState(false);
  const [showFullScript, setShowFullScript] = useState(false);

  const statusColors: Record<string, string> = {
    draft: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-[#FFF8E1] dark:text-[#F57F17] dark:border-[#F57F17]/30',
    ready: 'bg-green-50 text-green-700 border-green-200 dark:bg-[#E8F5E9] dark:text-[#2E7D32] dark:border-[#2E7D32]/30',
    live: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-[#EDE7F6] dark:text-[#4527A0] dark:border-[#4527A0]/30',
  };

  const typeColors: Record<string, string> = {
    'Social media': 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-[#E3F2FD] dark:text-[#0D47A1] dark:border-[#0D47A1]/30',
    'Ad copy': 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-[#FFF3E0] dark:text-[#BF360C] dark:border-[#BF360C]/30',
    'Email': 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-[#F3E5F5] dark:text-[#6A1B9A] dark:border-[#6A1B9A]/30',
    'Announcement': 'bg-green-50 text-green-700 border-green-200 dark:bg-[#E8F5E9] dark:text-[#2E7D32] dark:border-[#2E7D32]/30',
  };

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 transition-all flex flex-col h-full">
      {/* Image */}
      {copy.hasImage && copy.imageUrl ? (
        <img src={copy.imageUrl} alt="Copy visual" className="w-full aspect-video object-cover" referrerPolicy="no-referrer" />
      ) : (
        <div className="w-full aspect-video bg-surface-elevated flex items-center justify-center border-b border-border">
          <ImageIcon className="text-border w-8 h-8" />
        </div>
      )}

      <div className="p-5 flex flex-col flex-grow gap-4">
        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          <span className={`text-xs px-2 py-1 rounded-md border ${typeColors[copy.type] || 'bg-surface-elevated text-text-secondary border-border'}`}>
            {copy.type}
          </span>
          <span className="text-xs px-2 py-1 rounded-md border bg-surface-elevated text-text-secondary border-border">
            {copy.platform}
          </span>
          <span className={`text-xs px-2 py-1 rounded-md border ${statusColors[copy.status.toLowerCase()] || 'bg-surface-elevated text-text-secondary border-border'}`}>
            {copy.status}
          </span>
          {copy.tag && (
            <span className="text-xs px-2 py-1 rounded-md border bg-surface-elevated text-text-secondary border-border">
              #{copy.tag}
            </span>
          )}
        </div>

        {/* Content Indicator Pills */}
        <div className="flex flex-wrap gap-1.5">
          {copy.flyerCopy && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 font-medium">
              Has flyer copy
            </span>
          )}
          {copy.videoScript && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-400 font-medium">
              Has script
            </span>
          )}
          {copy.hasImage && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-green-500/30 bg-green-500/10 text-green-400 font-medium">
              Has image
            </span>
          )}
        </div>

        {/* Headline & Body */}
        <div className="flex flex-col gap-2">
          {copy.headline && (
            <h3 className="font-syne font-semibold text-lg text-text-primary leading-tight">
              {copy.headline}
            </h3>
          )}
          <p className="text-text-secondary text-sm whitespace-pre-wrap line-clamp-4">
            {copy.body}
          </p>
        </div>

        {/* Flyer Copy Section */}
        {copy.flyerCopy && (
          <div className="bg-[#1A2D3A] rounded-lg p-3 border border-blue-900/50 flex flex-col gap-2">
            <div className="flex items-center gap-2 mb-1">
              <Paintbrush size={14} className="text-blue-400" />
              <span className="text-xs font-semibold text-text-primary">Flyer copy</span>
              <span className="bg-blue-500/20 text-blue-300 text-[10px] px-1.5 py-0.5 rounded border border-blue-500/30 font-medium ml-auto">For designer</span>
            </div>
            <div className={`text-sm text-blue-100 whitespace-pre-wrap ${!showFullFlyer ? 'line-clamp-6' : ''}`}>
              {copy.flyerCopy}
            </div>
            <button 
              onClick={() => setShowFullFlyer(!showFullFlyer)}
              className="text-xs text-blue-400 hover:text-blue-300 self-start font-medium"
            >
              {showFullFlyer ? 'Show less' : 'See full'}
            </button>
          </div>
        )}

        {/* Video Script Section */}
        {copy.videoScript && (
          <div className="bg-[#261A2E] rounded-lg p-3 border border-purple-900/50 flex flex-col gap-2">
            <div className="flex items-center gap-2 mb-1">
              <Video size={14} className="text-purple-400" />
              <span className="text-xs font-semibold text-text-primary">Video script</span>
              <span className="bg-purple-500/20 text-purple-300 text-[10px] px-1.5 py-0.5 rounded border border-purple-500/30 font-medium ml-auto">For videographer</span>
            </div>
            <div className={`text-sm text-purple-100 whitespace-pre-wrap font-mono leading-relaxed ${!showFullScript ? 'line-clamp-4' : ''}`}>
              {copy.videoScript}
            </div>
            <button 
              onClick={() => setShowFullScript(!showFullScript)}
              className="text-xs text-purple-400 hover:text-purple-300 self-start font-medium"
            >
              {showFullScript ? 'Show less' : 'See full script'}
            </button>
          </div>
        )}

        {/* Notes */}
        {copy.notes && (
          <div className="bg-surface-elevated border-l-2 border-[#D4AF37] p-3 rounded-r-md text-xs text-text-muted mt-auto">
            <span className="font-semibold text-text-secondary block mb-1">Team notes</span>
            {copy.notes}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="border-t border-border p-4 bg-surface-elevated/30 flex flex-col gap-3">
        <button
          onClick={() => onView(copy)}
          className="w-full bg-primary text-background font-syne font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          <Eye size={18} />
          View
        </button>

        <div className="flex items-center justify-between">
          <button
            onClick={() => onEdit(copy)}
            className="flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            <Edit2 size={14} />
            Edit
          </button>
          <button
            onClick={() => onDelete(copy)}
            className="flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-red-400 transition-colors"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
