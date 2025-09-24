import React, { useState, useEffect } from 'react';

import MainLayout from '@commons/MainLayout';
import FilterKpi from './FilterKpi'
import ActionsComponent from './ActionsComponent'
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    getKpiListAction,
} from '@services/actions/kpiList';
import PopupPlanningPeriod from './PopupPlanningPeriod';

import './index.scss';



export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    
    // Filter
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        status: '',
        planning: new Date()
    });

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);


    // Table
    const cols = React.useMemo(() => columns(handleSearch), []);
    const childrenColumns = React.useMemo(() => getChildrenColumns(), []);
    const [selected, setSelected] = useState([]);

    const totalDataTable = useSelector((state) => state?.kpiList?.totalData);
    const kpiList = useSelector((state) => state?.kpiList?.kpiList);
    console.log(kpiList, kpiList);
    
    const loading = useSelector((state) => state?.kpiList?.status?.loading);

    // Handle click row
    const handleClickRow = (row) => {
        console.log('row', row);
    }

    // Handle thêm mới
    const [openApplyMonth, setOpenApplyMonth] = useState(false);
    const handAddNew = () => setOpenApplyMonth(true);
    const handleClosePopup = () => setOpenApplyMonth(false);
    const handleContinueProcessing = ({ year, month }) => {
        console.log('Selected:', { year, month });
        setOpenApplyMonth(false);
    };

    // Handle export
    const handExportExcell = () => {
        console.log('Export')
    }

    // Handle import
    const handImportExcel = () => {
        console.log('Import excel')
    }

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
                    department_ids: searchParams.unit?.id
                        ? [searchParams.unit?.id]
                        : null,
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

        dispatch(getKpiListAction(params));
    }

    useEffect(() => {
        handleSearch();
    }, []);

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWH', path: '/home-page' },
            { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
            { label: 'Khai báo', path: PATH_ROUTE.planConfig }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    return (
        <MainLayout
            showFooter={true}
        >
            <FilterKpi
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
            />

            <ActionsComponent
                handAddNew={handAddNew}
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
                dataSource={kpiList}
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

            <PopupPlanningPeriod
                open={openApplyMonth}
                onClose={handleClosePopup}
                onContinue={handleContinueProcessing}
            />
        </MainLayout>
    )
}