import { useState } from 'react';
import { X, Download, Copy as CopyIcon, Check } from 'lucide-react';
import { Copy } from '../hooks/useCopies';
import { downloadUrl, downloadText, toFilename } from '../utils/download';

interface ViewModalProps {
  copy: Copy;
  onClose: () => void;
  onEdit: (copy: Copy) => void;
}

export default function ViewModal({ copy, onClose, onEdit }: ViewModalProps) {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedFlyer, setCopiedFlyer] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const [showFullBody, setShowFullBody] = useState(false);
  const [showFullFlyer, setShowFullFlyer] = useState(false);
  const [showFullScript, setShowFullScript] = useState(false);
  const [showFullNotes, setShowFullNotes] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleCopy = (text: string, setter: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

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

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', { 
      year: 'numeric', month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit'
    }).format(date);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity" onClick={onClose} />
      <div className="fixed z-50 bg-surface flex flex-col shadow-2xl transition-transform duration-300 md:inset-y-0 md:right-0 md:w-[680px] md:h-full inset-x-0 bottom-0 w-full h-[90vh] rounded-t-2xl md:rounded-none md:border-l border-t md:border-t-0 border-border">
        
        {/* Header (sticky) */}
        <div className="sticky top-0 z-10 bg-surface/95 backdrop-blur border-b border-border p-5 shrink-0">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h2 className="font-syne text-2xl md:text-3xl font-bold text-text-primary leading-tight">
              {copy.headline || `${copy.platform} — ${copy.type}`}
            </h2>
            <div className="flex items-center gap-3 shrink-0">
              <span className={`text-xs px-2.5 py-1 rounded-md border font-medium ${statusColors[copy.status.toLowerCase()] || 'bg-surface-elevated text-text-secondary border-border'}`}>
                {copy.status}
              </span>
              <button onClick={onClose} className="text-text-secondary hover:text-text-primary transition-colors bg-surface-elevated p-1.5 rounded-full border border-border">
                <X size={20} />
              </button>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded-md border ${typeColors[copy.type] || 'bg-surface-elevated text-text-secondary border-border'}`}>
              {copy.type}
            </span>
            <span className="text-xs px-2 py-1 rounded-md border bg-surface-elevated text-text-secondary border-border">
              {copy.platform}
            </span>
            {copy.tag && (
              <span className="text-xs px-2 py-1 rounded-md border bg-surface-elevated text-text-secondary border-border">
                #{copy.tag}
              </span>
            )}
            <span className="text-xs text-text-muted ml-2">
              Created {formatDate(copy.createdAt)}
            </span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 md:p-8 flex flex-col gap-10">
          
          {/* SECTION 1 — Reference images */}
          {copy.hasImage && (copy.imageUrls?.length ? copy.imageUrls.length > 0 : !!copy.imageUrl) && (
            <div className="flex flex-col gap-4">
              <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Reference Images</div>
              <div className="grid grid-cols-1 gap-4">
                {(copy.imageUrls?.length ? copy.imageUrls : [copy.imageUrl!]).map((url, i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <img 
                      src={url} 
                      alt={`Reference ${i + 1}`} 
                      className="w-full aspect-video object-cover rounded-lg border border-border cursor-pointer hover:opacity-90 transition-opacity"
                      referrerPolicy="no-referrer"
                      onClick={() => setPreviewImage(url)}
                    />
                    <button 
                      onClick={() => downloadUrl(url, `reference-${i + 1}-${toFilename(copy.headline)}-${toFilename(copy.platform)}.jpg`)}
                      className="self-start flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors"
                    >
                      <Download size={16} />
                      Download image {i + 1}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2 — Caption copy */}
          <div className="flex flex-col gap-3">
            <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Caption / body copy</div>
            <div className="bg-surface-elevated border border-border rounded-xl p-5 md:p-6 flex flex-col gap-4">
              {copy.headline && (
                <h3 className="font-syne text-xl font-semibold text-text-primary">
                  {copy.headline}
                </h3>
              )}
              <div className={`text-text-primary whitespace-pre-wrap leading-[1.7] text-[15px] ${!showFullBody ? 'line-clamp-6' : ''}`}>
                {copy.body}
              </div>
              {(copy.body?.length > 300 || copy.body?.split('\n').length > 6) && (
                <button 
                  onClick={() => setShowFullBody(!showFullBody)} 
                  className="text-sm text-primary font-medium hover:underline self-start mt-1"
                >
                  {showFullBody ? 'See less' : 'See more'}
                </button>
              )}
            </div>
            <button
              onClick={() => handleCopy(copy.body, setCopiedCaption)}
              className="self-start flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors px-3 py-1.5 bg-surface-elevated rounded-lg border border-border"
            >
              {copiedCaption ? <Check size={16} className="text-primary" /> : <CopyIcon size={16} />}
              {copiedCaption ? 'Copied!' : 'Copy text'}
            </button>
          </div>

          {/* SECTION 3 — Flyer copy brief */}
          {copy.flyerCopy && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Flyer copy</div>
                <span className="bg-blue-500/20 text-blue-300 text-[10px] px-2 py-1 rounded border border-blue-500/30 font-bold uppercase tracking-wide">For designer</span>
              </div>
              <p className="text-sm text-text-secondary">These are the exact words that go ON the designed graphic.</p>
              
              <div className="bg-[#1A2D3A] border-l-2 border-[#2980B9] rounded-r-xl p-5 md:p-6 flex flex-col gap-3">
                <div className={`text-blue-50 whitespace-pre-wrap leading-[1.7] text-[15px] ${!showFullFlyer ? 'line-clamp-6' : ''}`}>
                  {copy.flyerCopy}
                </div>
                {(copy.flyerCopy?.length > 300 || copy.flyerCopy?.split('\n').length > 6) && (
                  <button 
                    onClick={() => setShowFullFlyer(!showFullFlyer)} 
                    className="text-sm text-blue-400 font-medium hover:underline self-start"
                  >
                    {showFullFlyer ? 'See less' : 'See more'}
                  </button>
                )}
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleCopy(copy.flyerCopy, setCopiedFlyer)}
                  className="flex items-center gap-2 text-sm font-medium text-blue-300 hover:text-blue-200 transition-colors px-3 py-1.5 bg-[#1A2D3A] rounded-lg border border-blue-900/50"
                >
                  {copiedFlyer ? <Check size={16} className="text-blue-400" /> : <CopyIcon size={16} />}
                  {copiedFlyer ? 'Copied!' : 'Copy flyer text'}
                </button>
                <button
                  onClick={() => downloadText(copy.flyerCopy, `flyer-copy-${toFilename(copy.headline)}-${toFilename(copy.platform)}.txt`)}
                  className="flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors px-3 py-1.5 bg-surface-elevated rounded-lg border border-border"
                >
                  <Download size={16} />
                  Download as .txt
                </button>
              </div>
            </div>
          )}

          {/* SECTION 4 — Video script */}
          {copy.videoScript && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Video script</div>
                <span className="bg-purple-500/20 text-purple-300 text-[10px] px-2 py-1 rounded border border-purple-500/30 font-bold uppercase tracking-wide">For videographer</span>
              </div>
              <p className="text-sm text-text-secondary">Full spoken script. [Brackets] = scene directions.</p>
              
              <div className="flex flex-col gap-3">
                <div className={`bg-[#26183A] border-l-2 border-[#7B2FBE] rounded-r-xl overflow-hidden flex ${!showFullScript ? 'max-h-[300px]' : ''}`}>
                  <div className="w-10 bg-black/20 border-r border-black/20 flex flex-col items-center py-5 text-xs text-purple-400/50 font-mono select-none" aria-hidden="true">
                    {copy.videoScript.split('\n').map((_, i) => (
                      <div key={i} className="leading-[1.8]">{i + 1}</div>
                    ))}
                  </div>
                  <div className="p-5 md:p-6 flex-1 overflow-x-auto">
                    <div className="text-purple-50 whitespace-pre-wrap leading-[1.8] text-[14px] font-mono">
                      {copy.videoScript.split('\n').map((line, i) => (
                        <div key={i} className={line.trim().startsWith('[') ? 'italic text-purple-300/70' : ''}>
                          {line || ' '}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {copy.videoScript?.split('\n').length > 10 && (
                  <button 
                    onClick={() => setShowFullScript(!showFullScript)} 
                    className="text-sm text-purple-400 font-medium hover:underline self-start"
                  >
                    {showFullScript ? 'See less' : 'See more'}
                  </button>
                )}
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleCopy(copy.videoScript, setCopiedScript)}
                  className="flex items-center gap-2 text-sm font-medium text-purple-300 hover:text-purple-200 transition-colors px-3 py-1.5 bg-[#26183A] rounded-lg border border-purple-900/50"
                >
                  {copiedScript ? <Check size={16} className="text-purple-400" /> : <CopyIcon size={16} />}
                  {copiedScript ? 'Copied!' : 'Copy script'}
                </button>
                <button
                  onClick={() => downloadText(copy.videoScript, `script-${toFilename(copy.headline)}-${toFilename(copy.platform)}.txt`)}
                  className="flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors px-3 py-1.5 bg-surface-elevated rounded-lg border border-border"
                >
                  <Download size={16} />
                  Download as .txt
                </button>
              </div>
            </div>
          )}

          {/* SECTION 5 — Production notes */}
          {copy.notes && (
            <div className="flex flex-col gap-3">
              <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Production notes</div>
              <div className="bg-[#1E2016] border-l-2 border-[#D4AF37] rounded-r-xl p-5 flex flex-col gap-3">
                <div className={`text-[#F0FFF4] whitespace-pre-wrap leading-[1.6] text-[15px] ${!showFullNotes ? 'line-clamp-4' : ''}`}>
                  {copy.notes}
                </div>
                {(copy.notes?.length > 200 || copy.notes?.split('\n').length > 4) && (
                  <button 
                    onClick={() => setShowFullNotes(!showFullNotes)} 
                    className="text-sm text-[#D4AF37] font-medium hover:underline self-start"
                  >
                    {showFullNotes ? 'See less' : 'See more'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SECTION 6 — Metadata */}
          <div className="flex flex-col gap-3">
            <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Metadata</div>
            <div className="bg-surface-elevated border border-border rounded-xl p-5 grid grid-cols-2 gap-y-4 gap-x-6">
              <div>
                <div className="text-xs text-text-muted mb-1">Type</div>
                <div className="text-sm text-text-primary font-medium">{copy.type}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted mb-1">Platform</div>
                <div className="text-sm text-text-primary font-medium">{copy.platform}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted mb-1">Status</div>
                <div className="text-sm text-text-primary font-medium">{copy.status}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted mb-1">Campaign</div>
                <div className="text-sm text-text-primary font-medium">{copy.tag || '—'}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted mb-1">Created</div>
                <div className="text-sm text-text-primary font-medium">{formatDate(copy.createdAt)}</div>
              </div>
              <div>
                <div className="text-xs text-text-muted mb-1">Last updated</div>
                <div className="text-sm text-text-primary font-medium">{formatDate(copy.updatedAt)}</div>
              </div>
            </div>
          </div>

        </div>

        {/* Sticky Footer */}
        <div className="p-5 border-t border-border bg-surface/95 backdrop-blur shrink-0 flex items-center justify-between gap-4">
          <button 
            onClick={() => {
              onClose();
              onEdit(copy);
            }}
            className="px-6 py-2.5 rounded-lg border border-primary text-primary hover:bg-primary/10 transition-colors font-syne font-semibold"
          >
            Edit this copy
          </button>
          <button 
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg bg-surface-elevated border border-border text-text-primary hover:bg-border transition-colors font-medium"
          >
            Close
          </button>
        </div>

      </div>

      {/* Full-screen Image Preview */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setPreviewImage(null)}
        >
          <button 
            className="absolute top-4 right-4 md:top-6 md:right-6 text-white/70 hover:text-white bg-black/50 hover:bg-black/80 p-2 rounded-full transition-all"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewImage(null);
            }}
          >
            <X size={24} />
          </button>
          <img 
            src={previewImage} 
            alt="Full screen preview" 
            className="max-w-full max-h-full object-contain rounded-md shadow-2xl cursor-default"
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
