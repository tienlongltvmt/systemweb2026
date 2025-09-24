import React, { useState, useEffect } from 'react';
import MainLayout from '@commons/MainLayout';
import FilterPlan from './FilterPlan';
import ActionsComponent from './ActionsComponent';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getDetailPlanAction, getPlanListAction } from '@services/actions/planList';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';

export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const history = useHistory();

    // Filter
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        status: '',
        planning: new Date(),
    });

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);

    // Table
    const cols = React.useMemo(() => columns(handleSearch), []);
    const childrenColumns = React.useMemo(() => getChildrenColumns(), []);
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

    // Handle filter
    const handleSearch = () => {
        const d = new Date(searchParams.planning);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;

        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText,
                    department_ids: searchParams.unit?.id ? [searchParams.unit?.id] : null,
                    year: year,
                    month: month,
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
                        : null,
                },
                page,
                limit,
            },
        };

        dispatch(getPlanListAction(params));
    };

    useEffect(() => {
        handleSearch();
    }, []);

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

    return (
        <MainLayout showFooter={true}>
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
                checkboxHeaderAlign={'center'}
                checkboxCellAlign={'center'}
                checkboxHeaderWidth={'56px'}
                checkboxCellWidth={'56px'}
                checkboxHeaderStyle={{ padding: '0' }}
                checkboxCellStyle={{ padding: '0' }}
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
