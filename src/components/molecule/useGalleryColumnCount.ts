import { useSyncExternalStore } from "react";

function getColumnCount() {
  if (window.matchMedia("(min-width: 1024px)").matches) return 4;
  return window.matchMedia("(min-width: 640px)").matches ? 3 : 2;
}

function watchColumns(callback: () => void) {
  const queries = [window.matchMedia("(min-width: 640px)"), window.matchMedia("(min-width: 1024px)")];
  queries.forEach((query) => query.addEventListener("change", callback));
  return () => queries.forEach((query) => query.removeEventListener("change", callback));
}

export function useGalleryColumnCount() {
  return useSyncExternalStore(watchColumns, getColumnCount, () => 4);
}
