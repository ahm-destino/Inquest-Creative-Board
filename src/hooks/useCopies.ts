import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

export interface Copy {
  id: string;
  type: string;
  platform: string;
  headline: string;
  body: string;
  flyerCopy: string;
  videoScript: string;
  notes: string;
  status: string;
  tag: string;
  hasImage: boolean;
  imageUrl: string | null;
  imageUrls?: string[];
  createdAt: any;
  updatedAt: any;
}

export function useCopies() {
  const [copies, setCopies] = useState<Copy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'copies'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Copy[];
      setCopies(data);
      setLoading(false);
    }, (err) => {
      console.error("Error fetching copies:", err);
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { copies, loading, error };
}
