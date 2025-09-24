import React, { useState, useEffect, useMemo, useCallback } from 'react';
import MainLayout from '@commons/MainLayout';
import FilterPlan from './FilterPlan';
import ActionsComponent from './ActionsComponent';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import { useDispatch, useSelector } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getDetailPlanAction, getPlanListAction } from '@services/actions/planList';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';

export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const history = useHistory();

    // -------- Filter --------
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        status: '',
        planning: new Date(), // Date hiện tại
    });

    // -------- Paging --------
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);

    // -------- Store selects --------

    // Table
    const cols = useMemo(() => columns(handleSearch), []);
    const childrenColumns = useMemo(() => getChildrenColumns(), []);
    const [selected, setSelected] = useState([]);

    const totalDataTable = useSelector((state) => state?.planList?.totalData);
    const planList = useSelector((state) => state?.planList?.planList);
    const isLoadingCreate = useSelector((state) => state?.planList?.status?.isLoadingCreate);
    const isLoadingDetail = useSelector((state) => state?.planList?.status?.isLoadingDetail);
    const isLoadingClone = useSelector((state) => state?.planList?.status?.isLoadingClone);
    const isLoadingSearch = useSelector((state) => state?.planList?.status?.isLoading);

    const getRootElement = (data, id) => {
        return data.find((item) => item.id === id) || null;
    };

    // Handle click row
    const handleClickRow = (id) => {
        const params = {
            login: userInfo.login,
            id,
        };

        const callback = () => {
            history.push({
                pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
                state: {
                    componentType: COMPONENT_TYPE.VIEW_DETAIL,
                    rootElement: getRootElement(planList, id),
                },
            });
        };

        dispatch(getDetailPlanAction({ params, callback }));
    };

    // Handle export
    const handExportExcell = () => {
        console.log('Export');
    };

    // Handle import
    const handImportExcel = () => {
        console.log('Import excel');
    };

    // -------- Helpers --------
    // planning có thể là Date hoặc chuỗi 'MM/YYYY' -> chuẩn hóa {year, month}
    const getYearMonthFromPlanning = (planning) => {
        if (planning instanceof Date && !isNaN(planning)) {
            return { year: planning.getFullYear(), month: planning.getMonth() + 1 };
        }
        const str = String(planning || '').trim();
        if (str.includes('/')) {
            const [m, y] = str.split('/').map((x) => Number(x));
            if (Number.isFinite(m) && Number.isFinite(y)) return { year: y, month: m };
        }
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth() + 1 };
    };

    // -------- Search --------
    const handleSearch = useCallback(() => {
        const { year, month } = getYearMonthFromPlanning(searchParams.planning);

        // KHÔNG để login ở cấp 1 → tránh lỗi unexpected keyword 'login'
        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams?.unit?.id ? [searchParams.unit.id] : null,
                    year,
                    month,
                    state_list: searchParams?.status?.code
                        ? [String(searchParams.status.code)]
                        : null,
                },
                page,
                limit,
            },
        };

        // Saga planList đang expect action.payload.params
        dispatch(getPlanListAction(req));
    }, [dispatch, searchParams, page, limit]);

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
                { label: 'Khai báo', path: PATH_ROUTE.planConfig },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Kế hoạch công việc', path: PATH_ROUTE.planConfig },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    return (
        <MainLayout showFooter>
            <LoadingHelper
                openDialog={isLoadingSearch || isLoadingCreate || isLoadingDetail || isLoadingClone}
            />
            <FilterPlan
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
            />

            <ActionsComponent
                handExportExcell={handExportExcell}
                handImportExcel={handImportExcel}
            />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                isHasCheckbox={false}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                childrenColumns={childrenColumns}
                dataSource={planList}
                checkboxHeaderAlign='center'
                checkboxCellAlign='center'
                checkboxHeaderWidth='56px'
                checkboxCellWidth='56px'
                checkboxHeaderStyle={{ padding: 0 }}
                checkboxCellStyle={{ padding: 0 }}
                height={420}
                styleScrollX={{
                    overflowX: 'auto',
                    overflowY: 'auto',
                    xl: { overflowX: 'hidden' },
                }}
            />

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />
        </MainLayout>
    );
}
