import React, { useState, useEffect } from 'react';
import { Box } from '@material-ui/core';
import ActionJobLookup from './ActionJobLookup';
import FilterJobLookup from './FilterJobLookup';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import { getIdTasksSummary, getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { getListSubTaskNewV2 } from '@services/apis/work';
import { getColumns } from './colums';
import { toastFail } from '@commons/utils';
import axios from 'axios';
import { API_END_POINT, API_REQUEST_REQUEST_FILE } from '@services/types/apiEndPoint';
import ReassignDialogComponent from './ReassignDialogComponent';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import queryString from 'query-string';
import { useTranslation } from 'react-i18next';
import * as settingCommonAction from '@actions/settingCommon';
import { natureOptions } from '@constants/options';
import MainLayout from '@commons/MainLayout';
import ColumnSelectorDialog from './ColumnSelectorDialog';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';


const JobLookup = props => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    //translation

    const { t } = useTranslation();

    const [loading, setLoading] = useState(false);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);
    const location = useLocation();
    const schedule_id = new URLSearchParams(location.search).get('schedule_id');
    const isKpiRequests = location.pathname === PATH_ROUTE.kpiRequests;

    // Param dùng trong redirect từ công việc chung / Dashboard
    const params = queryString.parse(location?.search);
    //Filter
    const [filterCondition, setFilterCondition] = useState({});
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('create_date');
    // Các cột cố định không cho phép ẩn (cột action, cột ưu tiên)
    const fixedColumnIds = React.useMemo(() => [1, 2], []); // id: 1 = Sao chép, id: 2 = Ưu tiên
    
    const allColumns = React.useMemo(() => getColumns(t, natureOptions), [t, natureOptions]);
    
    // Các cột có thể tùy chỉnh (loại bỏ các cột cố định)
    const customizableColumns = React.useMemo(() => 
        allColumns.filter(col => !fixedColumnIds.includes(col.id)), 
        [allColumns, fixedColumnIds]
    );
    
    // Key localStorage theo user
    const localStorageKey = `jobLookup_columns_${userInfo?.id || 'default'}`;
    
    // Column selector
    const [selectedColumnIds, setSelectedColumnIds] = useState([]);
    const [openColumnSelector, setOpenColumnSelector] = useState(false);
    
    // Khởi tạo selectedColumnIds từ localStorage hoặc mặc định
    const isInitialized = React.useRef(false);
    React.useEffect(() => {
        if (!isInitialized.current && customizableColumns.length > 0) {
            try {
                const saved = localStorage.getItem(localStorageKey);
                let initialIds = customizableColumns.map(col => col.id);
                
                if (saved) {
                    const parsed = JSON.parse(saved);
                    // Validate: chỉ giữ lại các cột còn tồn tại
                    const validIds = parsed.filter(id => 
                        customizableColumns.some(col => col.id === id)
                    );
                    if (validIds.length > 0) {
                        initialIds = validIds;
                    }
                }
                
                setSelectedColumnIds(initialIds);
                isInitialized.current = true;
            } catch (error) {
                console.error('Error loading column config:', error);
                setSelectedColumnIds(customizableColumns.map(col => col.id));
                isInitialized.current = true;
            }
        }
    }, [customizableColumns, localStorageKey]);
    
    // Lưu vào localStorage mỗi khi selectedColumnIds thay đổi
    React.useEffect(() => {
        if (selectedColumnIds.length > 0) {
            try {
                localStorage.setItem(localStorageKey, JSON.stringify(selectedColumnIds));
            } catch (error) {
                console.error('Error saving column config:', error);
            }
        }
    }, [selectedColumnIds, localStorageKey]);
    
    // Columns hiển thị = cột cố định + cột được chọn
    const cols = React.useMemo(() => {
        const fixedCols = allColumns.filter(col => fixedColumnIds.includes(col.id));
        const selectedCols = allColumns.filter(col => selectedColumnIds.includes(col.id));
        let result = [...fixedCols, ...selectedCols];
        
        // Nếu isKpiRequests = true, sắp xếp lại để cột "Người thực hiện" (id: 21) đứng sau cột "Loại công việc" (id: 6)
        if (isKpiRequests) {
            const categoryColIndex = result.findIndex(col => col.id === 6); // Loại công việc
            const implementColIndex = result.findIndex(col => col.id === 21); // Người thực hiện
            
            if (categoryColIndex !== -1 && implementColIndex !== -1 && implementColIndex !== categoryColIndex + 1) {
                // Lấy cột "Người thực hiện" ra
                const implementCol = result[implementColIndex];
                result = result.filter((_, index) => index !== implementColIndex);
                
                // Chèn vào sau cột "Loại công việc"
                const newCategoryColIndex = result.findIndex(col => col.id === 6);
                result.splice(newCategoryColIndex + 1, 0, implementCol);
            }
        }
        
        return result;
    }, [allColumns, selectedColumnIds, fixedColumnIds, isKpiRequests]);

    // Columns cho bản ghi con: dùng lại cấu hình cột hiện tại
    const childrenColumns = React.useMemo(() => {
        return cols;
    }, [cols]);
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    //Dialog
    const [openReassign, setOpenReassign] = React.useState(false);

    // Height table
    const scrollContainerRef = React.useRef(null);
    const [maxHeight, setMaxHeight] = React.useState('calc(100vh - 350px)');

    // Saga
    const statusWork = useSelector(state => state.work.status);
    const errors = useSelector(state => state.work.errors);

    // Refs để theo dõi thay đổi của Phân loại thông tin và Hình thức
    const isFirstRender = React.useRef(true);
    const prevCriticalLevel = React.useRef(filterCondition.default_impact);
    const prevWorkType = React.useRef(filterCondition.type);
    const prevStatus = React.useRef(filterCondition.status);

    ///////////////Get data//////////////////////////////////////////
    const filters = schedule_id ? {
        active_to_noti: schedule_id ? 'all' : true,
        schedule_id: schedule_id ? +schedule_id : '',
        group_parent: true,
    } : {
        active_to_noti: schedule_id ? 'all' : true,
        group_parent: true,
    };
    const ids = getIdTasksSummary();
    const filter_conditions = {
        ...filters,
        status: !params?.redirectSummary ? [] : undefined,
        ...filterCondition,
        request_ids: params && params?.redirectSummary ? ids || [] : undefined,
        redirectSummary: params?.redirectSummary ? true : undefined
    };

    const fetData = () => {
        setLoading(true);
        let param = {};
        switch (orderBy) {
            case 'category_id':
                param = {
                    login: userInfo?.login,
                    params: {
                        limit: limit,
                        page: page,
                        sort: order ? `rc.name ${order}` : 'create_date desc',
                        sort_by: orderBy ? orderBy : undefined,
                        filter_conditions
                    }
                };
                break;
            case 'user_id':
                param = {
                    login: userInfo?.login,
                    params: {
                        limit: limit,
                        page: page,
                        sort: order ? `rp1.name ${order}` : 'create_date desc',
                        sort_by: orderBy ? orderBy : undefined,
                        filter_conditions
                    }
                };
                break;
            case 'create_uid':
                param = {
                    login: userInfo?.login,
                    params: {
                        limit: limit,
                        page: page,
                        sort: order ? `rp2.name ${order}` : 'create_date desc',
                        sort_by: orderBy ? orderBy : undefined,
                        filter_conditions
                    }
                };
                break;
        
            default:
                param = {
                    login: userInfo?.login,
                    params: {
                        limit: limit,
                        page: page,
                        // sort: order ? `${orderBy} ${order}` : 'create_date desc',
                        // sort_by: orderBy ? orderBy : undefined,
                        sort: 'write_date desc',
                        sort_by: 'write_date',
                        filter_conditions
                    }
                };
                break;
        }
        
        getListSubTaskNewV2(param).then(response => {
            const { status, data } = response;
            const lst = data?.result;
            if (lst?.RESULT === 'SUCCESS') {
                const total = lst?.DATA?.total_record;
                setTotal(total);
                if (Array.isArray(lst?.DATA?.data)) setDataSource(lst?.DATA?.data);
            } else {
                setDataSource([]);
            }
            setSelected([]);
            setLoading(false);
        }).catch(err => setLoading(false));
    };
    const handSearch = () => {
        if (page === 1) {
            fetData();
        }
        setPage(1);
    };

    useEffect(() => {
        if (statusWork.isWorkReassign) {
            handSearch();
        }
        setLoading(false);
    }, [statusWork]);

    // Ref để đánh dấu đã gọi API lần đầu cho KPI requests
    const hasCalledInitialFetchForKpi = React.useRef(false);
    
    useEffect(() => {
        // Nếu là màn KPI requests và category_ids chưa có, đợi category_ids được set
        if (isKpiRequests && !filterCondition.category_ids && !hasCalledInitialFetchForKpi.current) {
            return; // Bỏ qua lần gọi đầu tiên, đợi category_ids được set
        }
        
        // Đánh dấu đã gọi API lần đầu cho KPI requests
        if (isKpiRequests && filterCondition.category_ids && !hasCalledInitialFetchForKpi.current) {
            hasCalledInitialFetchForKpi.current = true;
        }
        
        fetData();
    }, [limit, page, orderBy, order]);

    // Tự động gọi search khi Phân loại thông tin hoặc Hình thức thay đổi
    useEffect(() => {
        // Bỏ qua lần render đầu tiên
        if (isFirstRender.current) {
            isFirstRender.current = false;
            prevCriticalLevel.current = filterCondition.default_impact;
            prevWorkType.current = filterCondition.type;
            prevStatus.current = filterCondition.status;
            return;
        }

        // Kiểm tra xem default_impact hoặc type có thay đổi không
        const criticalLevelChanged = prevCriticalLevel.current !== filterCondition.default_impact;
        const workTypeChanged = prevWorkType.current !== filterCondition.type;
        const statusChanged = JSON.stringify(prevStatus.current) !== JSON.stringify(filterCondition.status);

        if (criticalLevelChanged || workTypeChanged) {
            handSearch();
        }
        
        // Tự động gọi search khi status thay đổi (từ CheckListField "Áp dụng")
        if (statusChanged && filterCondition.status !== undefined) {
            handSearch();
        }

        // Cập nhật giá trị prev
        prevCriticalLevel.current = filterCondition.default_impact;
        prevWorkType.current = filterCondition.type;
        prevStatus.current = filterCondition.status;
    }, [filterCondition.default_impact, filterCondition.type, filterCondition.status]);

    // Tự động gọi search khi category_ids thay đổi (cho KPI requests)
    // Chỉ gọi khi category_ids thay đổi từ undefined/null sang có giá trị (lần đầu)
    const prevCategoryIds = React.useRef(undefined);
    const isFirstCategoryIdsSet = React.useRef(true);
    useEffect(() => {
        if (!isKpiRequests) return;
        
        const currentCategoryIds = filterCondition.category_ids;
        
        // Lần đầu category_ids được set (từ undefined sang có giá trị)
        if (isFirstCategoryIdsSet.current) {
            if (currentCategoryIds && Array.isArray(currentCategoryIds) && currentCategoryIds.length > 0) {
                isFirstCategoryIdsSet.current = false;
                prevCategoryIds.current = currentCategoryIds;
                // Gọi search lần đầu khi category_ids được set
                handSearch();
            }
            return;
        }
        
        // Các lần sau: chỉ gọi khi category_ids thay đổi (user chọn category khác)
        const categoryIdsChanged = JSON.stringify(prevCategoryIds.current) !== JSON.stringify(currentCategoryIds);
        if (categoryIdsChanged && currentCategoryIds && Array.isArray(currentCategoryIds) && currentCategoryIds.length > 0) {
            handSearch();
        }
        
        prevCategoryIds.current = currentCategoryIds;
    }, [filterCondition.category_ids, isKpiRequests]);

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWG', path: '/home-page' },
            { label: 'Công việc', path: PATH_ROUTE.dashboard },
            { label: 'Tra cứu công việc', path: PATH_ROUTE.businessCompleted }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? (headerPageEl.getBoundingClientRect().height + 20)
                : 0;
            
            const filterArreaEl = document.querySelector('.filter-area');
            const filterArreaHeight = filterArreaEl 
                ? filterArreaEl.getBoundingClientRect().height
                : 0;
            const headerActionEl = document.querySelector('.header-action');
            const headerActionHeight = headerActionEl
                ? headerActionEl.getBoundingClientRect().height
                : 0;
            const footerEl = document.querySelector('.wrap-footer');
            const footerHeight = footerEl
                ? footerEl.getBoundingClientRect().height
                : 0;
            const paginationEl = document.querySelector('.pagination-wrapper');
            const paginationHeight = paginationEl
                ? paginationEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + filterArreaHeight + headerActionHeight + footerHeight + paginationHeight;
            let calculatedMaxHeight = viewportHeightPx - totalOffset - 30;
            
            const scrollContainerEl = scrollContainerRef.current;
            if (scrollContainerEl && calculatedMaxHeight > 0) {
                setMaxHeight(`${calculatedMaxHeight}px`);
                
                setTimeout(() => {
                    const actualHeight = scrollContainerEl.getBoundingClientRect().height;
                    const ratio = actualHeight / calculatedMaxHeight;
                    
                    if (ratio > 0 && ratio < 1) {
                        const adjustedMaxHeight = calculatedMaxHeight / ratio;
                        setMaxHeight(`${adjustedMaxHeight}px`);
                    }
                }, 1000);
            } else {
                setMaxHeight(`${calculatedMaxHeight}px`);
            }
        };
        const timeoutId = setTimeout(calculateMaxHeight, 0);
        
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const filterArreaEl = document.querySelector('.filter-area');
        const headerActionEl = document.querySelector('.header-action');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) {
            resizeObserver.observe(headerPageEl);
        }
        if (filterArreaEl) {
            resizeObserver.observe(filterArreaEl);
        }
        if (headerActionEl) {
            resizeObserver.observe(headerActionEl);
        }
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    // Chỉ sort mode flat
    // useEffect(() => {
    //     if(typeTable === TypeTable.tree) return;
    //     fetData();
    // }, [orderBy, order])

    ///////////////Action//////////////////////////////////////////
    async function handExportExcell({ attributes }) {
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login);
        const params = {
            limit: limit,
            page: 1,
            sort: order ? `${orderBy} ${order}` : 'create_date desc',
            sort_by: orderBy ? orderBy : undefined,
            filter_conditions: {
                ...filter_conditions,
            },
            attribute_ids: attributes?.length > 0 ? attributes : []
        };
        formData.append('params', JSON.stringify(params));
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/request.request/export_request_request_excel`,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        }).then(r => {
            const now = new Date();
            const day = String(now.getDate()).padStart(2, '0');
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const year = now.getFullYear();
            const formattedDate = `${day}${month}${year}`;
            const fileName = `Tra_cuu_cong_viec_${formattedDate}.xlsx`;

            const url = window.URL.createObjectURL(new Blob([r.data]));
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            setLoadingExportExcell(false);
        })
            .catch(err => {
                setLoadingExportExcell(false);
                toastFail(t('da_co_loi_xay_ra_khi_tai_file_xuong'));
            });
    }
    const handReassign = () => {
        if (selected.length === 0) toastFail('Vui lòng chọn ít nhất một công việc để phân công lại!');
        else {
            setOpenReassign(true);
        }
    };

    const handleClickRow = id => {
        const rowData = dataSource?.find(ele => ele.id == id);
        const displayType = rowData?.display_type || '';
        
        // Tạo query params
        const queryParams = new URLSearchParams();
        if (Number(rowData?.default_impact?.code) == 3) {
            queryParams.set('required', 'true');
        }
        if (displayType) {
            queryParams.set('display_type', displayType);
        }
        const queryString = queryParams.toString();
        const url = `${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${id}${queryString ? '?' + queryString : ''}`;
        
        window.open(url, '_blank');
    };

    const handleCloseReAssignButton = () => {
        setOpenReassign(false);
    };

    const handleOpenColumnSelector = () => {
        setOpenColumnSelector(true);
    };

    const handleCloseColumnSelector = () => {
        setOpenColumnSelector(false);
    };

    const handleApplyColumns = (newSelectedIds) => {
        setSelectedColumnIds(newSelectedIds);
    };

    return (
        <>
            <MainLayout showFooter={true}>
                <FilterJobLookup
                    handSearch={handSearch}
                    setFilterCondition={setFilterCondition}
                    isRedirectSummary={params?.redirectSummary}
                    selectedColumnIds={selectedColumnIds}
                    setSelectedColumnIds={setSelectedColumnIds}
                />
                <ActionJobLookup
                    loadingExportExcell={loadingExportExcell}
                    handExportExcell={handExportExcell}
                    handReassign={handReassign}
                    selected={selected}
                    handleOpenColumnSelector={handleOpenColumnSelector}
                />
                <Box ref={scrollContainerRef}>
                    <CustomizedGroupTable 
                        columns={cols}
                        childrenColumns={childrenColumns}
                        // Khi redirect từ Dashboard (redirectSummary=true) thì expand all
                        // Ngược lại, giữ behavior cũ: collapse mặc định
                        defaultCollapse={!params?.redirectSummary}
                        showChildrenHeader={false}
                        handleClickRow={handleClickRow}
                        isLoading={loading}
                        dataSource={dataSource}
                        isHasCheckbox={false}
                        selected={selected}
                        setSelected={setSelected}
                        order={order}
                        orderBy={orderBy}
                        setOrderBy={setOrderBy}
                        setOrder={setOrder}
                        defaultOrder={'desc'}
                        defaultOrderBy={'create_date'}
                        checkboxHeaderWidth="56px"
                        checkboxHeaderAlign="center"
                        {...(Array.isArray(dataSource) && dataSource.length > 0 && {
                            styleScrollX: {
                                overflowX: 'auto',
                                overflowY: 'auto',
                                xl: { overflowX: 'auto' },
                            }
                        })}
                        height={maxHeight}
                    />
                </Box>
                <CustomizePagination
                    limit={limit}
                    setLimit={setLimit}
                    setPage={setPage}
                    page={page}
                    total={total}
                />
            </MainLayout>
            <ReassignDialogComponent
                typeDialog={'action_reassign'}
                openDialog={openReassign}
                closeDialog={handleCloseReAssignButton}
                id={selected}
                setLoading={setLoading}
                dataNew={selected.length > 0 ? dataSource.find(item => item.id === selected[0]) : null}
            />
            <ColumnSelectorDialog
                open={openColumnSelector}
                onClose={handleCloseColumnSelector}
                allColumns={customizableColumns}
                selectedColumns={selectedColumnIds}
                onApply={handleApplyColumns}
            />
        </>
    );
};

export default JobLookup;
