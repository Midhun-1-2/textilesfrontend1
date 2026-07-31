import { useEffect, useState } from 'react';
import { listPromoBanners } from '../api/catalog';
import { subscribeCatalog } from '../lib/catalogBus';

export function usePromoBanners() {
  const [banners, setBanners] = useState([]);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => subscribeCatalog(() => setRefreshIndex((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    listPromoBanners()
      .then((data) => {
        if (!cancelled) setBanners(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshIndex]);

  return banners;
}
