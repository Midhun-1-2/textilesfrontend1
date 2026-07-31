import { useEffect, useState } from 'react';
import { listSections } from '../api/catalog';
import { subscribeCatalog } from '../lib/catalogBus';

export function useSections() {
  const [sections, setSections] = useState([]);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => subscribeCatalog(() => setRefreshIndex((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    listSections()
      .then((data) => {
        if (!cancelled) setSections(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshIndex]);

  return sections;
}
