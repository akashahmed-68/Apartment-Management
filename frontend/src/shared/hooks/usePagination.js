import { useState } from 'react';

/**
 * Hook for managing pagination state.
 * Usage: const { page, perPage, setPage, resetPage } = usePagination();
 */
const usePagination = (initialPage = 1, initialPerPage = 15) => {
  const [page, setPage] = useState(initialPage);
  const [perPage] = useState(initialPerPage);

  const resetPage = () => setPage(1);

  const getOffset = () => (page - 1) * perPage;

  return { page, perPage, setPage, resetPage, getOffset };
};

export default usePagination;
