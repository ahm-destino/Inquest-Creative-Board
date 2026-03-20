import { useState } from 'react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { sha256 } from '../utils/hash';
import { Copy } from '../hooks/useCopies';
import { Loader2, AlertTriangle } from 'lucide-react';

interface DeleteModalProps {
  copy: Copy;
  passwordHash: string | null;
  onClose: () => void;
}

export default function DeleteModal({ copy, passwordHash, onClose }: DeleteModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setDeleting(true);

    try {
      const hash = await sha256(password);
      if (hash !== passwordHash) {
        setError('Incorrect password. Try again.');
        setDeleting(false);
        return;
      }

      await deleteDoc(doc(db, 'copies', copy.id));
      
      onClose();
    } catch (err) {
      console.error("Error deleting copy:", err);
      setError('Failed to delete. Check console.');
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity" onClick={onClose} />
      <div className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface border border-border rounded-xl p-6 w-[90%] max-w-[400px] shadow-2xl">
        <div className="flex items-center gap-3 mb-4 text-red-400">
          <AlertTriangle size={24} />
          <h2 className="font-syne text-xl font-semibold text-text-primary">Delete this copy?</h2>
        </div>
        
        <div className="bg-surface-elevated border border-border rounded-lg p-3 mb-4">
          <p className="font-medium text-text-primary truncate">{copy.headline || 'Untitled'}</p>
          <p className="text-xs text-text-secondary">{copy.platform} • {copy.type}</p>
        </div>

        <p className="text-text-secondary text-sm mb-4">
          This cannot be undone. Enter the admin password to confirm.
        </p>

        <form onSubmit={handleDelete} className="flex flex-col gap-4">
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Admin password"
            className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:border-red-400 text-sm"
            required
            autoFocus
          />

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex items-center gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="flex-1 px-4 py-2 rounded-lg border border-border text-text-secondary hover:bg-surface-elevated transition-colors font-medium text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={deleting}
              className="flex-1 bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 font-medium px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {deleting && <Loader2 size={16} className="animate-spin" />}
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
