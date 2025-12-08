import React, { useCallback, forwardRef, useImperativeHandle, useRef, useEffect, useMemo } from 'react';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import usePaginatedSelect from '@commons/Pagination/hooks/usePaginatedSelect';
import { SELECT_PAGE_SIZE } from '@commons/Pagination/constants/pagination';

/**
 * SelectWithPagination - Component search chung có pagination
 * 
 * @param {Object} props
 * @param {string} props.apiConfig.key - API key (vd: 'res.users', 'hr.department')
 * @param {string} props.apiConfig.method - API method (vd: 'get_users', 'search_read')
 * @param {Function} props.apiConfig.transformData - Function transform data từ API response
 * @param {Function} props.apiConfig.buildParams - Function build params cho API
 * @param {string} props.apiConfig.errorMessage - Error message khi API fail
 * 
 * @example
 * // Dùng cho User select:
 * <SelectWithPagination
 *     name="userId"
 *     control={control}
 *     label="Người dùng"
 *     apiConfig={{
 *         key: 'res.users',
 *         method: 'get_users',
 *         transformData: (records) => records.map(r => ({
 *             id: r.id,
 *             value: r.id,
 *             label: r.name
 *         })),
 *         buildParams: (page, limit, search) => ({
 *             limit, page, name: search
 *         }),
 *         errorMessage: 'Lỗi khi lấy danh sách user'
 *     }}
 * />
 * 
 * // Dùng cho Department select:
 * <SelectWithPagination
 *     name="departmentId"
 *     control={control}
 *     label="Phòng ban"
 *     isMulti
 *     apiConfig={{
 *         key: 'hr.department',
 *         method: 'search_read',
 *         transformData: (records) => records.map(r => ({
 *             id: r.id,
 *             value: r.id,
 *             label: r.name,
 *             description: r.code
 *         })),
 *         buildParams: (page, limit, search) => ({
 *             limit, page, keyword: search
 *         }),
 *         errorMessage: 'Lỗi khi lấy danh sách phòng ban'
 *     }}
 * />
 */
const SelectWithPagination = (props, ref) => {
    const { apiConfig, params, filter_conditions, immediate = true, ...other } = props;
    const userInfo = getUserInfoAruze();

    const {
        key: apiKey,
        method: apiMethod,
        transformData,
        buildParams,
        errorMessage = 'Đã có lỗi xảy ra',
        customApi, // Custom API function (optional)
    } = apiConfig || {};

    // Dùng ref để lưu TẤT CẢ unstable values
    const buildParamsRef = useRef(buildParams);
    const transformDataRef = useRef(transformData);
    const paramsRef = useRef(params);
    const filterConditionsRef = useRef(filter_conditions);
    const customApiRef = useRef(customApi);
    const apiKeyRef = useRef(apiKey);
    const apiMethodRef = useRef(apiMethod);
    
    // Update refs khi props thay đổi
useEffect(() => {
        buildParamsRef.current = buildParams;
        transformDataRef.current = transformData;
        paramsRef.current = params;
        filterConditionsRef.current = filter_conditions;
        customApiRef.current = customApi;
        apiKeyRef.current = apiKey;
        apiMethodRef.current = apiMethod;
    });

    // 100% Stable fetcher - KHÔNG depend vào BẤT CỨ unstable value nào
    const fetcher = useCallback(
        async ({ page, limit, search }) => {
            // Lấy TẤT CẢ từ ref - luôn là latest value
            const currentBuildParams = buildParamsRef.current;
            const currentTransformData = transformDataRef.current;
            const currentParams = paramsRef.current;
            const currentFilterConditions = filterConditionsRef.current;
            const currentCustomApi = customApiRef.current;
            const currentApiKey = apiKeyRef.current;
            const currentApiMethod = apiMethodRef.current;
            
            const apiParams = currentBuildParams 
                ? currentBuildParams(page, limit, search, currentParams, currentFilterConditions)
                : { 
                    limit, 
                    page, 
                    ...(search ? { keyword: search } : {}),
                    ...(currentParams || {}),
                    ...(currentFilterConditions || {})
                };
            
            // SelectWithPagination vẫn gọi API khi buildParams trả về null
            // Nếu buildParams trả về null, skip API call và trả về empty data
            if (apiParams === null) {
                return {
                    data: [],
                    total: 0,
                };
            }

            const payload = currentApiKey && currentApiMethod ? {
                data: {
                    login: userInfo.login,
                    params: apiParams,
                },
                key: currentApiKey,
                method: currentApiMethod,
            } : apiParams;

            try {
                const response = currentCustomApi 
                    ? await currentCustomApi(payload)
                    : await commonApi(payload);
                
                // Transform chỉ dùng để transform records, không ảnh hưởng total
                const records = currentTransformData 
                    ? currentTransformData(response)
                    : response?.data?.result?.DATA?.records || [];
                
                // Lấy total từ nhiều paths có thể có
                const result = response?.data?.result || {};
                const total = result.DATA?.total_record 
                    ?? result.DATA?.total_records
                    ?? result?.info_request?.total_record
                    ?? result.total_record
                    ?? result.total_records
                    ?? undefined; // undefined để hasMore logic tự tính

                return {
                    data: records,
                    total: total === undefined ? records.length : total,
                };
            } catch (error) {
                console.error('[SelectWithPagination] Fetch error:', error);
                throw error;
            }
        },
        // CHỈ depend vào userInfo.login - STABLE
        [userInfo.login]
    );

    const handleError = useCallback((error) => {
        toastFail(errorMessage);
    }, [errorMessage]);

    const {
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
    } = usePaginatedSelect({
        fetcher,
        pageSize: SELECT_PAGE_SIZE,
        onError: handleError,
        mergeKey: 'value',
        immediate, // Có thể tắt auto fetch khi mount
    });
    console.log('options',options)
    // Auto reload khi params hoặc filter_conditions thay đổi
    // Chỉ reload khi params hoặc filter_conditions thực sự thay đổi (không phải undefined)
    const paramsKey = useMemo(() => {
        // Nếu cả params và filter_conditions đều undefined, trả về empty string để không trigger reload
        if (params === undefined && filter_conditions === undefined) {
            return '';
        }
        return JSON.stringify({ params, filter_conditions });
    }, [params, filter_conditions]);

    const prevParamsKeyRef = useRef(paramsKey);
    const refreshRef = useRef(refresh);
    const isMountedRef = useRef(false);
    const hasFetchedRef = useRef(false); // Track xem đã fetch chưa
    
    // Luôn cập nhật refreshRef với latest refresh function
    useEffect(() => {
        refreshRef.current = refresh;
    }, [refresh]);
    
    // Track khi đã fetch data (khi options có data hoặc khi refresh được gọi)
    useEffect(() => {
        if (options.length > 0) {
            hasFetchedRef.current = true;
        }
    }, [options]);
    
    useEffect(() => {
        // Skip lần đầu (đã có immediate: true)
        if (!isMountedRef.current) {
            isMountedRef.current = true;
            prevParamsKeyRef.current = paramsKey;
            return;
        }
        // Nếu paramsKey là empty string (cả params và filter_conditions đều undefined), không refresh
        if (paramsKey === '') {
            return;
        }
        // Chỉ refresh khi paramsKey thực sự thay đổi (không phải do refresh function thay đổi)
        if (prevParamsKeyRef.current !== paramsKey) {
            refreshRef.current();
            prevParamsKeyRef.current = paramsKey;
        }
    }, [paramsKey]);

    useImperativeHandle(
        ref,
        () => ({
            reload: refresh,  // Alias for consistency
            refresh,
            reset,
            setParams,
        }),
        [refresh, reset, setParams]
    );

    const handleSearch = useCallback(
        ({ inputValue = '' }) => {
            search(inputValue, { debounce: true });
        },
        [search]
    );

    // Fetch data khi user focus vào select lần đầu (nếu chưa có data)
    const handleFocus = useCallback(() => {
        // Nếu chưa fetch và không đang loading, thì fetch
        if (!hasFetchedRef.current && !isLoading && options.length === 0 && !immediate) {
            refreshRef.current();
            hasFetchedRef.current = true;
        }
    }, [isLoading, options.length, immediate]);

    //comment
    const handleOnBlur = () => {
        reset();
    }

    const customFilterOption = useCallback((option, rawInput) => {
        const input = rawInput.toLowerCase().trim();
        if (!input) return true;
        
        // Kiểm tra xem buildParams có sử dụng search param không
        // Nếu có → search theo BE → không filter FE (return true để hiển thị tất cả kết quả từ API)
        const currentBuildParams = buildParamsRef.current;
        if (currentBuildParams) {
            // Test xem buildParams có sử dụng search param không
            const testParams = currentBuildParams(1, 20, 'test_search_keyword');
            if (testParams && (
                testParams.filter_conditions?.keyword !== undefined ||
                testParams.keyword !== undefined ||
                testParams.name !== undefined ||
                testParams.search !== undefined
            )) {
                // Search theo BE → không filter FE
                return true;
            }
        }
        
        // Search theo FE → filter local với logic: match substring trong label
        const label = option.label?.toLowerCase() || '';
        const description = option.data?.description?.toLowerCase() || '';
        
        // Match nếu input xuất hiện trong label hoặc description
        return label.includes(input) || description.includes(input);
    }, []);

    return (
        <SelectFieldSearch
            {...other}
            dataOption={options}
            onChangeSearch={handleSearch}
            isSearching={isSearching}
            isLoadMore={isLoadingMore}
            loadMore={loadMore}
            hasMore={hasMore}
            isLoading={isLoading}
            showEndMessage
            onBlur={handleOnBlur}
            handleFocus={handleFocus}
            filterOption={customFilterOption}
        />
    );
};

export default forwardRef(SelectWithPagination);