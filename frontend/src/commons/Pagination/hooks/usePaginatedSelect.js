import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import debounce from 'lodash/debounce';
import uniqBy from 'lodash/uniqBy';
import { SELECT_PAGE_SIZE, SEARCH_DEBOUNCE_TIME } from '@commons/Pagination/constants/pagination';

const DEFAULT_PAGE = 1;

const defaultTransform = (items) => items ?? [];

const buildParamsKey = (params) => {
    if (!params) return '';
    try {
        return JSON.stringify(params);
    } catch (error) {
        console.warn('[usePaginatedSelect] Params is not serializable', error);
        return String(params);
    }
};

/**
 * Generic hook to handle async paginated select behaviours (initial load, search, load more).
 *
 * @param {Object} options
 * @param {Function} options.fetcher - async function returning { data: [], total: number, raw?: any }
 * @param {Object} [options.initialParams] - default params forwarded to fetcher
 * @param {number} [options.pageSize=20] - page size to request
 * @param {boolean} [options.immediate=true] - auto fetch on mount / dependencies change
 * @param {Array} [options.dependencies=[]] - trigger refetch when these dependencies change
 * @param {Function} [options.transform] - map raw data before storing
 * @param {Function} [options.onSuccess] - callback invoked after each successful fetch
 * @param {Function} [options.onError] - callback invoked when fetcher throws
 * @param {string} [options.mergeKey='value'] - key used to deduplicate options when appending
 * @param {number} [options.debounceTime=400] - debounce duration for search (ms)
 */
const usePaginatedSelect = ({
    fetcher,
    initialParams = {},
    pageSize = SELECT_PAGE_SIZE,
    immediate = true,
    dependencies = [],
    transform = defaultTransform,
    onSuccess,
    onError,
    mergeKey = 'value',
    debounceTime = SEARCH_DEBOUNCE_TIME,
} = {}) => {
    const paramsRef = useRef(initialParams || {});
    const optionsRef = useRef([]);
    const [options, setOptions] = useState([]);
    const [meta, setMeta] = useState({
        page: DEFAULT_PAGE,
        total: 0,
        search: '',
        lastBatchSize: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const requestIdRef = useRef(0);
    const isMountedRef = useRef(true);

    const handleError = useCallback(
        (error) => {
            if (onError) {
                onError(error);
            } else {
                // eslint-disable-next-line no-console
                console.error('[usePaginatedSelect]', error);
            }
        },
        [onError]
    );

    const mergeData = useCallback(
        (prev, next, append) => {
            if (!append) {
                return next || [];
            }
            if (!next || next.length === 0) {
                return prev || [];
            }
            if (!prev || prev.length === 0) {
                return next || [];
            }
            
            // Filter out empty objects and invalid items
            const validNext = next.filter(item => item && typeof item === 'object' && Object.keys(item).length > 0);
            
            if (!mergeKey) {
                return [...(prev || []), ...validNext];
            }
            
            // Merge và loại bỏ duplicate
            const merged = uniqBy([...(prev || []), ...validNext], mergeKey);
            
            // Filter lại để chắc chắn không có empty object
            return merged.filter(item => item && typeof item === 'object' && Object.keys(item).length > 0);
        },
        [mergeKey]
    );

    const load = useCallback(
        async ({ targetPage = DEFAULT_PAGE, term = '', append = false, overrideParams } = {}) => {
            if (!fetcher) {
                return;
            }

            const effectiveParams = overrideParams
                ? { ...paramsRef.current, ...overrideParams }
                : paramsRef.current;

            const currentRequestId = ++requestIdRef.current;

            if (append) {
                setIsLoadingMore(true);
            } else {
                // Clear options ngay khi bắt đầu search/load mới để tránh hiển thị data cũ
                optionsRef.current = [];
                setOptions([]);
                setIsLoading(true);
                setIsSearching(Boolean(term));
            }

            try {
                const response = await fetcher({
                    page: targetPage,
                    limit: pageSize,
                    search: term,
                    params: effectiveParams,
                });

                if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
                    return;
                }

                const { data = [], total, raw } = response || {};
                const mapped = transform(data) || [];

                const mergedOptions = mergeData(optionsRef.current, mapped, append);
                
                // Luôn update state khi có data mới
                optionsRef.current = mergedOptions;
                setOptions(mergedOptions);

                const parsedTotal = total === undefined || total === null || total === '' ? undefined : Number(total);
                let safeTotal;
                if (parsedTotal !== undefined && Number.isFinite(parsedTotal) && parsedTotal >= 0) {
                    // Có total hợp lệ từ API
                    safeTotal = parsedTotal;
                } else if (!append && mapped.length < pageSize) {
                    // Load đầu và nhận ít hơn pageSize → hết data
                    safeTotal = mapped.length;
                } else if (append && mapped.length < pageSize) {
                    // Load more và nhận ít hơn pageSize → hết data
                    safeTotal = mergedOptions.length;
                } else {
                    // Không có total, nhưng nhận đủ pageSize → có thể còn more
                    // Set total = -1 để hasMore logic biết phải dùng lastBatchSize
                    safeTotal = -1;
                }

                setMeta({
                    page: targetPage,
                    total: safeTotal,
                    search: term,
                    lastBatchSize: mapped.length,
                });

                if (onSuccess) {
                    onSuccess({
                        data: mapped,
                        total: safeTotal,
                        append,
                        page: targetPage,
                        search: term,
                        params: effectiveParams,
                        raw,
                    });
                }
            } catch (error) {
                if (currentRequestId === requestIdRef.current) {
                    handleError(error);
                }
            } finally {
                if (currentRequestId === requestIdRef.current && isMountedRef.current) {
                    setIsLoading(false);
                    setIsLoadingMore(false);
                    setIsSearching(false);
                }
            }
        },
        [fetcher, handleError, mergeData, onSuccess, pageSize, transform]
    );

    const debouncedSearchHandler = useMemo(
        () =>
            debounce((term) => {
                load({ targetPage: DEFAULT_PAGE, term, append: false });
            }, debounceTime),
        [load, debounceTime]
    );

    const search = useCallback(
        (term, { debounce: useDebounce = false } = {}) => {
            const normalized = term || '';
            if (useDebounce) {
                debouncedSearchHandler(normalized);
                return;
            }
            debouncedSearchHandler.cancel();
            load({ targetPage: DEFAULT_PAGE, term: normalized, append: false });
        },
        [debouncedSearchHandler, load]
    );

    const loadMore = useCallback(() => {
        if (isLoading || isLoadingMore) {
            return;
        }
        const { page, total, lastBatchSize } = meta;
        
        // Có total hợp lệ → check theo total
        if (total > 0 && optionsRef.current.length >= total) {
            return;
        }
        
        // Batch cuối < pageSize → hết data
        if (lastBatchSize < pageSize) {
            return;
        }
        
        // OK → load more
        const nextPage = page + 1;
        load({ targetPage: nextPage, term: meta.search, append: true });
    }, [isLoading, isLoadingMore, load, meta, pageSize]);

    const refresh = useCallback(() => {
        debouncedSearchHandler.cancel();
        load({ targetPage: DEFAULT_PAGE, term: meta.search, append: false });
    }, [debouncedSearchHandler, load, meta.search]);

    const reset = useCallback(
        ({ reload = true } = {}) => {
            debouncedSearchHandler.cancel();
            optionsRef.current = [];
            setOptions([]);
            setMeta({ page: DEFAULT_PAGE, total: 0, search: '', lastBatchSize: 0 });
            if (reload) {
                load({ targetPage: DEFAULT_PAGE, term: '', append: false });
            }
        },
        [debouncedSearchHandler, load]
    );

    const setParams = useCallback(
        (updater, { merge = true, reload = true, resetSearch = false } = {}) => {
            const nextValue = typeof updater === 'function' ? updater(paramsRef.current) : updater;
            const nextParams = merge ? { ...paramsRef.current, ...(nextValue || {}) } : { ...(nextValue || {}) };
            paramsRef.current = nextParams;
            if (reload) {
                const term = resetSearch ? '' : meta.search;
                search(term, { debounce: false });
            }
            return paramsRef.current;
        },
        [meta.search, search]
    );

    const hasMore = useMemo(() => {
        if (meta.total > 0) {
            // Có total hợp lệ → check theo total
            return options.length < meta.total;
        }
        if (meta.total === -1) {
            // Không có total, dựa vào lastBatchSize
            // Nếu batch cuối = pageSize → có thể còn more
            return meta.lastBatchSize >= pageSize;
        }
        // meta.total === 0 → hết data
        return false;
    }, [meta.lastBatchSize, meta.total, options.length, pageSize]);

    const initialParamsKey = useMemo(() => buildParamsKey(initialParams), [initialParams]);

    useEffect(() => {
        paramsRef.current = initialParams || {};
    }, [initialParamsKey]);

    useEffect(() => {
        if (!immediate) {
            return;
        }
        load({ targetPage: DEFAULT_PAGE, term: '', append: false });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [immediate, load, initialParamsKey, ...dependencies]);

    useEffect(
        () => () => {
            isMountedRef.current = false;
            debouncedSearchHandler.cancel();
        },
        [debouncedSearchHandler]
    );

    return {
        options,
        isLoading,
        isLoadingMore,
        isSearching,
        hasMore,
        loadMore,
        search,
        refresh,
        reset,
        setParams,
        meta,
    };
};

export default usePaginatedSelect;

