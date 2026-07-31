import { useEffect, useState } from 'react';
import { listAnnouncements } from '../api/catalog';
import { subscribeCatalog } from '../lib/catalogBus';

export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => subscribeCatalog(() => setRefreshIndex((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    listAnnouncements()
      .then((data) => {
        if (!cancelled) setAnnouncements(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshIndex]);

  return announcements;
}
