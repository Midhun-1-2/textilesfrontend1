import { useEffect, useState } from 'react';
import { listHeroSlides } from '../api/catalog';
import { subscribeCatalog } from '../lib/catalogBus';

export function useHeroSlides() {
  const [slides, setSlides] = useState([]);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => subscribeCatalog(() => setRefreshIndex((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    listHeroSlides()
      .then((data) => {
        if (!cancelled) setSlides(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshIndex]);

  return slides;
}
