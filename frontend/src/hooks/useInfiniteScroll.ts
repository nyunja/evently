import { useEffect, useRef } from 'react';

/**
 * Calls `loadMore` when the sentinel element scrolls into view.
 * Uses IntersectionObserver — no scroll event listeners.
 */
export function useInfiniteScroll(
  sentinelRef: React.RefObject<HTMLDivElement | null>,
  loadMore: () => void,
  hasMore: boolean,
  isLoading: boolean
): void {
  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMoreRef.current();
        }
      },
      { rootMargin: '200px' } // trigger 200px before the sentinel is visible
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sentinelRef, hasMore, isLoading]);
}
