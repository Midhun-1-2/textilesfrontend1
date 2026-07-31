// Minimal pub/sub so admin master pages (Category/Section/Announcement/Product)
// can tell every already-mounted consumer (Header nav, Sidebar, Home, Shop,
// AnnouncementBar) to refetch — without it, toggling something off in a
// master page only updates that page's own local state, and everywhere else
// keeps showing stale data until a full reload.
const listeners = new Set();

export function subscribeCatalog(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notifyCatalogChange() {
  listeners.forEach((fn) => fn());
}
