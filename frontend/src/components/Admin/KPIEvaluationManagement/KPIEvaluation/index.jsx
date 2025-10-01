import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import FilterArea from './FilterArea';
import useDynamicTableHeight from '@hook/useDynamicTableHeight';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';

import ButtonContainer from '@commons/Button/ButtonContainer';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import PopupPlanningPeriod from './PopupPlanningPeriod';

import './index.scss';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useDispatch } from 'react-redux';

export default function KPIEvaluation() {
    const dispatch = useDispatch();
    const handSearch = (filterData) => {
        console.log('Data received from FilterArea:', filterData);
    };

    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [selected, setSelected] = useState([]);
    const cols = useMemo(() => columns(), []);
    const childrenColumns = useMemo(() => getChildrenColumns(), []);
    const handleClickRow = () => {};
    const footerRef = useRef(null);

    const planList = [
        {
            id: 1,
            version: 'v1.0.0',
            target_version: 'v1.1.0',
            type_of_review: 'Cá nhân',
            unit: 'Phòng CNTT',
            assessment_period: 'Tuần',
            evaluation_time: '2025-03-15T08:00:00Z',
            state: 'draft',
            create_uid: { id: 101, email: 'admin@example.com' },
            create_date: '2025-02-20T09:30:00Z',
            children: [
                {
                    id: 1,
                    employee_code: 'NV001',
                    objective_month_item_code: 'MT2025-01',
                    objective_month_item: 'Hoàn thành báo cáo phân tích thị trường tháng 1',
                    request_id: { id: 101, name: 'KPI Doanh số bán hàng' },
                    assigned_target: 120,
                    unit_of_calculation: '%',
                    weight: 20,
                    type_of_kpi: 'Thuận',
                    results_achieved: 'Hoàn thành 100% báo cáo đúng hạn',
                    // actual_results: 'Hoàn tích 100%',
                },
            ],
        },
    ];

    const dynamicTableHeight = useDynamicTableHeight({
        headerHeight: 100, // Chiều cao header của MainLayout
        filterHeight: 134, // Chiều cao của FilterTargetList
        actionHeight: 60, // Chiều cao của ActionTargetList
        paginationHeight: 52, // Chiều cao của CustomizePagination
        footerHeight: 100, // Fallback height nếu không đo được
        showFooter: true, // MainLayout có showFooter={true}
        footerRef: footerRef, // Ref để đo chiều cao footer thực tế
        //padding: 40,          // Padding tổng cộng (tăng để đảm bảo footer hiển thị)
        minHeight: 200, // Chiều cao tối thiểu
    });

    const [openApplyMonth, setOpenApplyMonth] = useToggle();

    const handleCreate = () => {
        console.log('handleCreate');
    };

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Đánh giá KPI CBNV', path: PATH_ROUTE.kpiEvaluation },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    return (
        <MainLayout showFooter footerRef={footerRef}>
            <Box className='kpi-evaluation'>
                <FilterArea handSearch={handSearch} />

                <Box className='kpi-evaluation-header' mb={2}>
                    <Typography component={'h1'} className='kpi-evaluation-title'>
                        Đánh giá KPI CBNV
                    </Typography>

                    <ButtonContainer
                        styleTitle={{ fontWeight: 500, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 0px',
                            height: 'auto',
                            width: '109px',
                        }}
                        title='Tạo mới'
                        onClick={setOpenApplyMonth}
                    />
                </Box>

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
                    height={dynamicTableHeight}
                    styleScrollX={{
                        overflowX: 'auto',
                        overflowY: 'auto',
                        xl: { overflowX: 'auto' },
                    }}
                />

                <CustomizePagination
                    limit={limit}
                    setLimit={setLimit}
                    setPage={setPage}
                    page={page}
                    total={planList.length}
                />
            </Box>

            <PopupPlanningPeriod
                open={openApplyMonth}
                onClose={setOpenApplyMonth}
                onContinue={handleCreate}
            />
        </MainLayout>
    );
}
