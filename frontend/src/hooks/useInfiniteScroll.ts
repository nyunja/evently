import { useEffect, useRef } from 'react';

/**
 * Calls `loadMore` when the sentinel element scrolls into view.
 * Uses IntersectionObserver — no scroll event listeners.
 *
 * The effect re-runs whenever the sentinel DOM node itself changes
 * (e.g. when the sentinel is conditionally mounted/unmounted as `hasMore`
 * toggles), ensuring the observer is always attached to the live element.
 */
export function useInfiniteScroll(
  sentinelRef: React.RefObject<HTMLDivElement | null>,
  loadMore: () => void,
  hasMore: boolean,
  isLoading: boolean
): void {
  const loadMoreRef = useRef(loadMore);
  const hasMoreRef = useRef(hasMore);
  const isLoadingRef = useRef(isLoading);

  // Keep refs pointing at the latest values so the observer callback
  // never closes over stale state.
  loadMoreRef.current = loadMore;
  hasMoreRef.current = hasMore;
  isLoadingRef.current = isLoading;

  // Track the actual DOM node so we can re-attach the observer when the
  // sentinel mounts (conditional rendering based on hasMore).
  const nodeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || sentinel === nodeRef.current) return;
    nodeRef.current = sentinel;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreRef.current && !isLoadingRef.current) {
          loadMoreRef.current();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }); // Run after every render — cheap, and correctly handles conditional sentinel
}
