import React, { useMemo, useState, useEffect } from 'react';
import { Box, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { getUserInfoAruze } from '@commons/storage';
import CommonDialog from '@newCommon/Dialog';
import { TextFieldDefault } from '@helpers/index';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { useDispatch } from 'react-redux';
import { kpiFollowAction } from '@services/actions/planList';

export default function PopupAddInfor({ open, onClose, onSave, selectedItem }) {
    console.log('selectedItem', selectedItem);
    const {
        formState: { errors },
        handleSubmit,
        control,
        setValue,
        watch,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            kip: selectedItem?.request?.kip || '',
            result: selectedItem?.request?.required_outcome || '',
        },
    });

    // Watch form values để lấy giá trị hiện tại
    const kipValue = watch('kip');
    const resultValue = watch('result');
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

    // Fake data cho KPI và Result
    const kpiOptions = [
        { value: 'kpi1', label: 'KPI - Tăng trưởng doanh thu 20%' },
        { value: 'kpi2', label: 'KPI - Giảm chi phí vận hành 15%' },
        { value: 'kpi3', label: 'KPI - Tăng hiệu suất làm việc 30%' },
        { value: 'kpi4', label: 'KPI - Cải thiện chất lượng dịch vụ' },
        { value: 'kpi5', label: 'KPI - Tăng số lượng khách hàng 25%' },
    ];

    const resultOptions = [
        { value: 'result1', label: 'Kết quả - Hoàn thành 100% tiến độ' },
        { value: 'result2', label: 'Kết quả - Đạt chất lượng yêu cầu' },
        { value: 'result3', label: 'Kết quả - Tiết kiệm chi phí 10%' },
        { value: 'result4', label: 'Kết quả - Tăng hiệu quả 20%' },
        { value: 'result5', label: 'Kết quả - Đáp ứng deadline' },
    ];

    useEffect(() => {
        onLoadDataKpi();
    }, []);

    const onLoadDataKpi = () => {
        const params = {
            login: userInfo.login,
            params: {
                limit: 20,
                page: 1,
                filter_conditions: {
                    // "kpi_category_id": 4,
                    // "valid_from": "2025-08-25",
                    // "valid_to": "2025-08-26",
                    // "kpi_unit_id": 3,
                    // "active": false,
                    keyword: '',
                },
            },
        };
        dispatch(kpiFollowAction(params));
    };

    const onLoadKipFollow = (kpi_id) => {
        const params = {
            login: userInfo.login,
            params: {
                limit: 20,
                page: 1,
                filter_conditions: {
                    kpi_id,
                    keyword: '',
                },
            },
        };
        dispatch(kpiFollowAction(params));
    };

    const handleSaveClick = () => {
        const formData = {
            monthlyGoals: selectedItem?.nameMonthItems || '',
            workName: selectedItem?.request?.name_request || '',
            kip: kipValue || '',
            result: resultValue || '',
            monthId: selectedItem?.monthId || '',
            requestId: selectedItem?.request?.id || '',
            selectedItem: selectedItem,
        };
        onSave && onSave(formData);
    };

    return (
        <CommonDialog
            open={open}
            onClose={onClose}
            nameDialog='Bố sung thông tin'
            title=''
            maxWidth='md'
            paddingTitle='40px 44px 16px 44px'
            contentPadding='16px 44px'
            actionsPadding='0 44px 20px 44px'
            primaryButton={{
                text: 'Lưu',
                variant: 'contained',
                onClick: handleSaveClick,
                width: '128px',
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: onClose,
                width: '128px',
            }}
        >
            <Box style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <TextFieldDefault
                    title='Mục tiêu tháng'
                    control={control}
                    name='monthlyGoals'
                    labelMarginBottom={8}
                    customTitleStyle={{
                        fontWeight: 500,
                        color: '#151515',
                        fontSize: 14,
                    }}
                    textFieldStyle={{
                        border: '1px solid #E3E3E3',
                        borderRadius: 8,
                        padding: '1px 12px',
                    }}
                    titleWrapperStyle={{ marginBottom: 8 }}
                    error={''}
                    defaultValue={selectedItem?.nameMonthItems || ''}
                    disabled
                />

                <TextFieldDefault
                    title='Công việc'
                    control={control}
                    name='workName'
                    labelMarginBottom={8}
                    customTitleStyle={{
                        fontWeight: 500,
                        color: '#151515',
                        fontSize: 14,
                    }}
                    textFieldStyle={{
                        border: '1px solid #E3E3E3',
                        borderRadius: 8,
                        padding: '1px 12px',
                    }}
                    titleWrapperStyle={{ marginBottom: 8 }}
                    error={''}
                    defaultValue={selectedItem?.request?.name_request || ''}
                    disabled
                />

                <SelectFieldSearch
                    name='kip'
                    error=''
                    control={control}
                    label='KPI theo mục tiêu công việc'
                    placeholder='Chọn KPI theo mục tiêu công việc'
                    value={kipValue}
                    dataOption={kpiOptions}
                    labelMarginBottom={8}
                    require
                />

                <SelectFieldSearch
                    name='result'
                    error=''
                    control={control}
                    label='Tiêu chí kết quả cần đạt được'
                    placeholder='Chọn tiêu chí kết quả cần đạt được'
                    value={resultValue}
                    dataOption={resultOptions}
                    labelMarginBottom={8}
                    require
                />
            </Box>
        </CommonDialog>
    );
}
