import { useState, useEffect, useRef } from 'react';
import { X, Upload, Loader2, Trash2 } from 'lucide-react';
import { Copy } from '../hooks/useCopies';
import { db, storage } from '../firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface CopyModalProps {
  copy: Copy | null;
  onClose: () => void;
}

const TYPES = ['Social media', 'Ad copy', 'Email', 'Announcement'];
const PLATFORMS = ['Instagram', 'LinkedIn', 'X / Twitter', 'Meta Ads', 'Google Ads', 'Email', 'WhatsApp', 'TikTok'];
const STATUSES = ['Draft', 'Ready', 'Live'];

export default function CopyModal({ copy, onClose }: CopyModalProps) {
  const [type, setType] = useState(copy?.type || TYPES[0]);
  const [platform, setPlatform] = useState(copy?.platform || PLATFORMS[0]);
  const [headline, setHeadline] = useState(copy?.headline || '');
  const [body, setBody] = useState(copy?.body || '');
  const [flyerCopy, setFlyerCopy] = useState(copy?.flyerCopy || '');
  const [videoScript, setVideoScript] = useState(copy?.videoScript || '');
  const [notes, setNotes] = useState(copy?.notes || '');
  const [status, setStatus] = useState(copy?.status || STATUSES[0]);
  const [tag, setTag] = useState(copy?.tag || '');
  
  const [existingImages, setExistingImages] = useState<string[]>(
    copy?.imageUrls ? copy.imageUrls : (copy?.imageUrl ? [copy.imageUrl] : [])
  );
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const [saving, setSaving] = useState(false);
  const objectUrlsRef = useRef<string[]>([]);

  // Cleanup object URLs to prevent memory leaks on unmount
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newFiles = files;
      const newPreviews = files.map(file => {
        const url = URL.createObjectURL(file);
        objectUrlsRef.current.push(url);
        return url;
      });
      
      setNewImages(prev => [...prev, ...newFiles]);
      setNewImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let finalImageUrls = [...existingImages];

      // Upload new images to Firebase Storage
      if (newImages.length > 0) {
        for (const file of newImages) {
          const fileRef = ref(storage, `copies/${Date.now()}_${file.name}`);
          const snapshot = await uploadBytes(fileRef, file);
          const downloadUrl = await getDownloadURL(snapshot.ref);
          finalImageUrls.push(downloadUrl);
        }
      }

      const hasImage = finalImageUrls.length > 0;
      const imageUrl = finalImageUrls.length > 0 ? finalImageUrls[0] : null;

      const copyData = {
        type,
        platform,
        headline,
        body,
        flyerCopy,
        videoScript,
        notes,
        status,
        tag,
        hasImage,
        imageUrl,
        imageUrls: finalImageUrls,
        updatedAt: serverTimestamp(),
      };

      if (copy) {
        const docRef = doc(db, 'copies', copy.id);
        await updateDoc(docRef, copyData);
      } else {
        await addDoc(collection(db, 'copies'), {
          ...copyData,
          createdAt: serverTimestamp(),
        });
      }
      onClose();
    } catch (error) {
      console.error("Error saving copy:", error);
      alert("Failed to save. Check console for details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity" onClick={onClose} />
      <div className="fixed z-50 bg-surface flex flex-col shadow-2xl transition-transform duration-300 md:inset-y-0 md:right-0 md:w-[520px] md:h-full inset-x-0 bottom-0 w-full h-[90vh] rounded-t-2xl md:rounded-none md:border-l border-t md:border-t-0 border-border">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border bg-surface-elevated shrink-0">
          <h2 className="font-syne text-xl font-semibold text-text-primary">
            {copy ? 'Edit copy' : 'New copy'}
          </h2>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Form */}
        <form id="copy-form" onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 flex flex-col gap-8">
          
          {/* Section 1 - Details */}
          <div className="flex flex-col gap-5">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-secondary">Type</label>
                <select value={type} onChange={e => setType(e.target.value)} className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary text-sm">
                  {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-secondary">Platform</label>
                <select value={platform} onChange={e => setPlatform(e.target.value)} className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary text-sm">
                  {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-secondary">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)} className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary text-sm">
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-text-secondary">Campaign / Tag</label>
                <input 
                  type="text" 
                  value={tag} 
                  onChange={e => setTag(e.target.value)} 
                  className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary text-sm"
                  placeholder="e.g. March launch"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-border w-full" />

          {/* Section 2 - Copy fields */}
          <div className="flex flex-col gap-6">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">Copy Fields</h3>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text-secondary">Headline / Subject line</label>
              <input 
                type="text" 
                value={headline} 
                onChange={e => setHeadline(e.target.value)} 
                className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary text-sm"
                placeholder="The main line e.g. When safety matters most — Choose Inquest"
              />
              <div className="text-right text-xs text-text-muted">{headline.length} chars</div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text-secondary">Body copy (caption / main text) *</label>
              <textarea 
                required
                value={body} 
                onChange={e => setBody(e.target.value)} 
                className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary min-h-[120px] resize-y text-sm"
                placeholder="The full caption or body copy your team will use..."
              />
              <div className="text-right text-xs text-text-muted">{body.length} chars</div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-text-secondary">Flyer copy</label>
                <span className="bg-blue-500/20 text-blue-300 text-[10px] px-1.5 py-0.5 rounded border border-blue-500/30 font-medium">For designer</span>
              </div>
              <p className="text-xs text-text-muted">The exact words that appear ON the designed graphic. Keep it short — flyers die with too much text.</p>
              <textarea 
                value={flyerCopy} 
                onChange={e => setFlyerCopy(e.target.value)} 
                className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary min-h-[120px] resize-y text-sm"
                placeholder="Headline (big, bold):&#10;When safety and comfort matter most —&#10;&#10;Sub-headline:&#10;Choose Inquest.&#10;&#10;Supporting line:&#10;Verified drivers. Insured rides. Real-time tracking.&#10;&#10;CTA:&#10;Download the app now"
              />
              <div className="text-right text-xs text-text-muted">{flyerCopy.length} chars</div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-text-secondary">Video script</label>
                <span className="bg-purple-500/20 text-purple-300 text-[10px] px-1.5 py-0.5 rounded border border-purple-500/30 font-medium">For videographer</span>
              </div>
              <p className="text-xs text-text-muted">The full spoken script for a reel, ad, or brand video. Include scene directions in [brackets].</p>
              <div className="relative flex bg-surface-elevated border border-border rounded-lg overflow-hidden focus-within:border-primary">
                {/* Simple line numbers simulation */}
                <div className="w-8 bg-surface border-r border-border flex flex-col items-center py-2 text-xs text-text-muted font-mono select-none overflow-hidden" aria-hidden="true">
                  {Array.from({ length: Math.max(10, videoScript.split('\n').length) }).map((_, i) => (
                    <div key={i} className="leading-[1.25rem]">{i + 1}</div>
                  ))}
                </div>
                <textarea 
                  value={videoScript} 
                  onChange={e => setVideoScript(e.target.value)} 
                  className="flex-1 bg-transparent px-3 py-2 text-text-primary focus:outline-none min-h-[200px] resize-y text-sm font-mono leading-[1.25rem]"
                  placeholder="[SCENE: Passenger walks to keke, calm morning light]&#10;&#10;VOICEOVER:&#10;Every day, millions of Lagosians get on a keke&#10;and hope for the best.&#10;&#10;[CUT TO: Phone screen showing Inquest app]&#10;&#10;VOICEOVER:&#10;With Inquest, you don't have to hope."
                />
              </div>
              <div className="text-right text-xs text-text-muted">{videoScript.length} chars</div>
            </div>
          </div>

          <div className="h-px bg-border w-full" />

          {/* Section 3 - Production notes */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">Production Notes</h3>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text-secondary">Notes for team</label>
              <p className="text-xs text-text-muted">Guidance for your designer and videographer — lighting, angles, colours, mood.</p>
              <input 
                type="text" 
                value={notes} 
                onChange={e => setNotes(e.target.value)} 
                className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-primary text-sm"
                placeholder="e.g. Use warm golden hour light, shoot from outside the keke looking in"
              />
            </div>
          </div>

          <div className="h-px bg-border w-full" />

          {/* Section 4 - Images */}
          <div className="flex flex-col gap-4 pb-8">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">Images</h3>
            <div className="flex flex-col gap-4">
              
              {/* Image Previews Grid */}
              {(existingImages.length > 0 || newImagePreviews.length > 0) && (
                <div className="grid grid-cols-2 gap-3">
                  {existingImages.map((url, i) => (
                    <div key={`existing-${i}`} className="relative aspect-video rounded-lg overflow-hidden border border-border bg-surface-elevated group">
                      <img 
                        src={url} 
                        alt={`Existing preview ${i}`} 
                        className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity" 
                        referrerPolicy="no-referrer" 
                        onClick={() => setPreviewImage(url)}
                      />
                      <button 
                        type="button"
                        onClick={() => removeExistingImage(i)}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-red-500/80 text-white rounded-md backdrop-blur-sm transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  {newImagePreviews.map((url, i) => (
                    <div key={`new-${i}`} className="relative aspect-video rounded-lg overflow-hidden border border-border bg-surface-elevated group">
                      <img 
                        src={url} 
                        alt={`New preview ${i}`} 
                        className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity" 
                        referrerPolicy="no-referrer" 
                        onClick={() => setPreviewImage(url)}
                      />
                      <button 
                        type="button"
                        onClick={() => removeNewImage(i)}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-red-500/80 text-white rounded-md backdrop-blur-sm transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Button */}
              <label className="w-full py-8 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center text-text-muted hover:border-primary hover:text-primary transition-colors cursor-pointer bg-surface-elevated">
                <Upload size={24} className="mb-2" />
                <span className="text-sm font-medium">Upload reference images (JPG, PNG, WebP)</span>
                <span className="text-xs opacity-70 mt-1">You can select multiple files</span>
                <input type="file" multiple accept="image/jpeg, image/png, image/webp" onChange={handleImageChange} className="hidden" />
              </label>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-5 border-t border-border bg-surface-elevated shrink-0 flex items-center gap-3">
          <button 
            type="button" 
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-border text-text-secondary hover:bg-surface transition-colors font-medium"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            form="copy-form"
            disabled={saving}
            className="flex-1 bg-primary text-background font-syne font-semibold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving && <Loader2 size={18} className="animate-spin" />}
            {saving ? 'Saving...' : 'Save copy'}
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
