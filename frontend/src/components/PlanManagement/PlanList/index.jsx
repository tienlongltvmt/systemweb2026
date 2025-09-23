import React, { useState, useEffect } from 'react';

import MainLayout from '@commons/MainLayout';
import FilterPlan from './FilterPlan'
import ActionsComponent from './ActionsComponent'
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';

import {
    getPlanListAction,
} from '@services/actions/planList';

import './index.scss';

export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    // Filter
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        planningYear: new Date(new Date().getFullYear(), 0, 1),
        unit: '',
        status: ''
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
    const loading = useSelector((state) => state?.planList?.status?.loading);

    // Handle click row
    const handleClickRow = (row) => {
        console.log('row', row);
    }

    // Handle thêm mới
    const handAddNew = () => {
        console.log('Thêm mới kế hoạch')
    }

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
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText,
                    year: searchParams.planningYear.getFullYear(),
                    department_ids: searchParams.unit?.id
                        ? [String(searchParams.unit?.id || '')]
                        : null,
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
                        : null,
                },
                page,
                limit,
            },
        };
        dispatch(getPlanListAction(params));
    }

    // Fake data table
    const dummyData = [
        {
            id: 1,
            version_code: "KH.2025.1001.001",
            submission_code: "HS.25.10.20.005",
            status: "0",
            create_uid: {
                name: "SangNQ",
                avatar: "https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043",
            },
            create_date: "2025-09-10 10:07:54",
            children: [
                {
                    id: 1,
                    department_id: "Hạ tầng CNTT",
                    month_objective_code: "HCNS.25.001",
                    monthly_goal: "Chức năng nhiệm vụ được tư vấn hoàn thiện",
                    work: "Đặt lịch họp với từng phòng ban",
                    effect: "",
                    year_objective_name: "Doanh thu sau thuế đạt 60%",
                    result: "Chức năng nhiệm vụ được tư vấn hoàn thiện",
                    list_job: [
                        {
                            id: 1,
                            job_code: "HS.25.10.20.005",
                            job_name: "Tên công việc",
                        }
                    ],
                }
            ]
        },
        {
            id: 11,
            version_code: "KH.2025.1001.001",
            submission_code: "HS.25.10.20.005",
            status: "1",
            create_uid: {
                name: "SangNQ",
                avatar: "https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043",
            },
            create_date: "2025-09-10 10:07:54",
            children: []
        }
    ]

    useEffect(() => {
        handleSearch();
    }, []);

    return (
        <MainLayout
            showFooter={true}
        >
            <FilterPlan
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
                isHasCheckbox={true}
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
    )
}