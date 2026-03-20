import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export function useAdminPassword() {
  const [passwordHash, setPasswordHash] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [exists, setExists] = useState<boolean | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'admin'), (docSnap) => {
      if (docSnap.exists()) {
        setPasswordHash(docSnap.data().passwordHash);
        setExists(true);
      } else {
        setPasswordHash(null);
        setExists(false);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching admin password:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { passwordHash, loading, exists };
}
