import { useState, useEffect, useCallback, useRef } from 'react';
import { Product, Category } from '../types';
import { productAPI } from '../services/api';

interface ProductsState {
  products: Product[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  refreshing: boolean;
}

export function useProducts(
  searchQuery: string = '',
  selectedCategory: string = ''
) {
  const [state, setState] = useState<ProductsState>({
    products: [],
    loading: true,
    error: null,
    hasMore: true,
    refreshing: false,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [page, setPage] = useState(0);
  const mountedRef = useRef(true);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    fetchCategories();
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await productAPI.getCategories();
      if (mountedRef.current) {
        setCategories(data);
        setCategoriesLoading(false);
      }
    } catch {
      if (mountedRef.current) {
        setCategoriesLoading(false);
      }
    }
  };

  const fetchProducts = useCallback(
    async (pageNum: number, reset: boolean = false) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(async () => {
        if (!mountedRef.current) return;

        if (reset) {
          setState((prev) => ({ ...prev, loading: true, error: null }));
        }

        try {
          const limit = 20;
          const skip = pageNum * limit;
          let response;

          if (searchQuery) {
            response = await productAPI.search(searchQuery, limit, skip);
          } else if (selectedCategory) {
            response = await productAPI.getByCategory(selectedCategory, limit, skip);
          } else {
            response = await productAPI.getAll(limit, skip);
          }

          if (mountedRef.current) {
            setState((prev) => ({
              products: reset
                ? response.products
                : [...prev.products, ...response.products],
              loading: false,
              error: null,
              hasMore: skip + limit < response.total,
              refreshing: false,
            }));
          }
        } catch (err) {
          if (mountedRef.current) {
            const message = err instanceof Error ? err.message : 'Gagal memuat data';
            setState((prev) => ({
              ...prev,
              loading: false,
              error: reset ? message : prev.error,
              refreshing: false,
            }));
          }
        }
      }, reset ? 0 : 300);
    },
    [searchQuery, selectedCategory]
  );

  useEffect(() => {
    setPage(0);
    fetchProducts(0, true);
  }, [searchQuery, selectedCategory, fetchProducts]);

  const loadMore = useCallback(() => {
    if (!state.loading && state.hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProducts(nextPage, false);
    }
  }, [state.loading, state.hasMore, page, fetchProducts]);

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, refreshing: true }));
    setPage(0);
    await fetchProducts(0, true);
  }, [fetchProducts]);

  return {
    products: state.products,
    loading: state.loading,
    error: state.error,
    hasMore: state.hasMore,
    refreshing: state.refreshing,
    categories,
    categoriesLoading,
    loadMore,
    refresh,
  };
}
