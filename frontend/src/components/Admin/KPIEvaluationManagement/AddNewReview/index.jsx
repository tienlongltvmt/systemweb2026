import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { Box } from '@material-ui/core';
import { PATH_ROUTE } from '@constants/pathRoute';

import * as settingCommonAction from '@services/actions/settingCommon';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import useDynamicTableHeight from '@hook/useDynamicTableHeight';
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import { columns } from './Column';
import Footer from './Footer';

import './index.scss';

export default function CreateKPIEvaluation() {
    const {
        formState: { },
        control,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {},
    });

    const dispatch = useDispatch();

    const handleClickRow = () => { };
    const cols = useMemo(() => columns(control), [control]);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Đánh giá KPI', path: PATH_ROUTE.kpiEvaluation },
                { label: 'Tạo mới', path: PATH_ROUTE.createKpiEvaluation },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    const dynamicTableHeight = useDynamicTableHeight({
        headerHeight: 100, // Chiều cao header của MainLayout
        filterHeight: 161, // Chiều cao của FilterTargetList
        //actionHeight: 60, // Chiều cao của ActionTargetList
        //paginationHeight: 52, // Chiều cao của CustomizePagination
        footerHeight: 101, // Fallback height nếu không đo được
        showFooter: true, // MainLayout có showFooter={true}
        footerRef: 100, // Ref để đo chiều cao footer thực tế
        //padding: 40,          // Padding tổng cộng (tăng để đảm bảo footer hiển thị)
        minHeight: 200, // Chiều cao tối thiểu
    });

    const dataSource = [
        {
            id: 1,
            code_cbnv: 'CB001',
            version: 'v1.0',
            target_version: '2025-Q1',
            monthly_goal: 'Hoàn thành 3 dự án lớn',
            kpi: 'Tăng trưởng doanh số',
            assigned_target: '100%',
            unit_of_calculation: '%',
            weight: 20,
            type_of_kpi: 'Thuận',
            results_achieved: 'Đạt 95% kế hoạch',
        },
        {
            id: 2,
            code_cbnv: 'CB002',
            version: 'v1.0',
            target_version: '2025-Q1',
            monthly_goal: 'Hoàn thành 4 dự án lớn',
            kpi: 'Tăng trưởng doanh số',
            assigned_target: '500%',
            unit_of_calculation: '%',
            weight: 10,
            type_of_kpi: 'Thuận',
            results_achieved: 'Đạt 100% kế hoạch',
        },
    ];

    const handleSaveDraft = () => {
        // Lấy tất cả data từ form(chính là value của kết quả đạt được)
        const formData = getValues();

        // Lọc chỉ những bản ghi có chỉnh sửa (có input trong form)
        const modifiedRows = dataSource.filter((row) => {
            const formKey = `results_achieved_${row.id}`;
            const formValue = formData[formKey];
            // Chỉ lấy những row có input trong form và khác với giá trị gốc
            return formValue && formValue.trim() !== '' && formValue !== row.results_achieved;
        });

        // Tạo data cho những bản ghi đã chỉnh sửa
        const payload = modifiedRows.map((row) => {
            const formKey = `results_achieved_${row.id}`;
            return {
                ...row,
                results_achieved: formData[formKey]
            };
        });

        console.log('Dữ liệu chỉ gửi những bản đã chỉnh sửa:', payload);
    }

    const handleApprove = () => {
        // Lấy tất cả data từ form(chính là value của kết quả đạt được)
        const formData = getValues();

        // Lọc chỉ những bản ghi có chỉnh sửa (có input trong form)
        const modifiedRows = dataSource.filter((row) => {
            const formKey = `results_achieved_${row.id}`;
            const formValue = formData[formKey];
            // Chỉ lấy những row có input trong form và khác với giá trị gốc
            return formValue && formValue.trim() !== '' && formValue !== row.results_achieved;
        });

        // Tạo data cho những bản ghi đã chỉnh sửa
        const payload = modifiedRows.map((row) => {
            const formKey = `results_achieved_${row.id}`;
            return {
                ...row,
                results_achieved: formData[formKey]
            };
        });

        console.log('Dữ liệu chỉ gửi những bản đã chỉnh sửa:', payload);
    }

    return (
        <MainLayout>
            <Box className='create-kpi-evaluation'>
                <Header title='Đánh giá KPI Tháng 9' />

                <CustomizedGroupTable
                    defaultCollapse
                    handleClickRow={handleClickRow}
                    isHasCheckbox={false}
                    columns={cols}
                    dataSource={dataSource}
                    hideExpandIcon={true}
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

                <Footer
                    handleApprove={handleApprove}
                    handleSaveDraft={handleSaveDraft}
                />
            </Box>
        </MainLayout>
    );
}
