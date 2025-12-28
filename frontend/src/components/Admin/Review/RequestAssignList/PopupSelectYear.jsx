import React, { useEffect } from 'react';
import { Box } from '@material-ui/core';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

import DialogRequestAssign from '@newCommon/DialogRequestAssign';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import {
    convertDataListDescription,
    convertDataListDescriptionYear,
    convertPlanningPeriod,
} from '@constants/shared';
import { getUserInfoAruze } from '@commons/storage';

export default function PopupSelectYear(props) {
    const { open, onClose, onSubmit } = props;
    const userInfo = getUserInfoAruze();

    // Validation schema
    const schema = yup.object().shape({
        term: yup
            .mixed()
            .nullable()
            .test('required', 'Vui lòng chọn kỳ năm', (value) => {
                return value !== null && value !== undefined;
            }),
        unit: yup
            .mixed()
            .nullable()
            .test('required', 'Vui lòng chọn đơn vị', (value) => {
                return value !== null && value !== undefined;
            }),
        monthly_period_id: yup
            .mixed()
            .nullable()
            .test('required', 'Vui lòng chọn kỳ kế hoạch', (value) => {
                return value !== null && value !== undefined;
            }),
    });

    const {
        formState: { errors },
        control,
        reset,
        getValues,
        handleSubmit,
        trigger,
        watch,
        setValue,
    } = useForm({
        mode: 'onSubmit',
        reValidateMode: 'onChange',
        resolver: yupResolver(schema),
        defaultValues: {
            term: null,
            unit: {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            },
            monthly_period_id: null,
        },
    });

    const selectedTerm = watch('term');

    useEffect(() => {
        setValue('monthly_period_id', null);
    }, [selectedTerm, setValue]);
    // Hàm đóng dialog
    const handleCloseDialog = () => {
        reset({
            term: null,
            unit: {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            },
            monthly_period_id: null,
        });
        onClose && onClose();
    };

    // Hàm xử lý khi click button "Tạo" - với validation
    const handleCreate = async (data) => {
        const { term, unit, monthly_period_id } = data;
        
        // Lấy department_name và loại bỏ phần [code] - ở đầu
        let departmentName = unit.label || unit.data?.name || unit.name;
        if (departmentName && typeof departmentName === 'string') {
            departmentName = departmentName.replace(/^\[.*?\]\s*-\s*/, '');
        }
        
        onSubmit &&
            onSubmit({
                department_id: Number(unit.id),
                department_name: departmentName,
                department_code: unit.data?.code || unit.code || 'CNTT',
                yearly_period_id: Number(term.id),
                yearly_period_year: term.data?.year || new Date().getFullYear(),
                yearly_period_description: term.label || term.data?.description, // Thêm description
                monthly_period_id: Number(monthly_period_id.id),
                monthly_period_description:
                    monthly_period_id.label || monthly_period_id.data?.description,
                monthly_period_data: monthly_period_id.data, // Thêm dữ liệu đầy đủ của kỳ kế hoạch
            });
    };

    return (
        <DialogRequestAssign
            open={open}
            onClose={handleCloseDialog}
            nameDialog='Thông tin khai báo'
            title=''
            maxWidth='xs'
            paddingTitle='20px'
            contentPadding='0px 20px 20px 20px'
            secondaryButton={{
                text: 'Đóng',
                variant: 'outlined',
                onClick: handleCloseDialog,
                width: '138px',
            }}
            primaryButton={{
                text: 'Tạo',
                variant: 'contained',
                onClick: handleSubmit(handleCreate),
                width: '138px',
            }}
        >
            <Box display={'flex'} flexDirection={'column'} style={{ gap: 16 }}>
                <SelectWithPagination
                    name='unit'
                    error={errors?.unit}
                    control={control}
                    label='Đơn vị'
                    placeholder='Chọn đơn vị'
                    require
                    labelMarginBottom={12}
                    filter_conditions={{
                        hierarchy: true,
                    }}
                    apiConfig={{
                        key: 'hr.department',
                        method: 'get_contact_department_list',
                        transformData: (response) => {
                            const { data = {} } = response;
                            const dataDepartment = data?.result?.DATA?.records || [];
                            return convertDataListDescription(dataDepartment);
                        },
                        buildParams: (page, limit, search) => ({
                            limit,
                            page,
                            filter_conditions: {
                                keyword: search ? search : '',
                                // has_child: false
                                from_kpi_assign: true
                            },
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị',
                    }}
                />

                <SelectWithPagination
                    name='term'
                    error={errors?.term || ''}
                    control={control}
                    label='Chọn kỳ năm'
                    placeholder='Chọn kỳ năm'
                    require
                    labelMarginBottom={12}
                    apiConfig={{
                        key: 'kpi.masterdata.yearly.period',
                        method: 'get_list',
                        transformData: (response) => {
                            const records = response?.data?.result?.DATA.records || [];
                            return convertDataListDescriptionYear(records);
                        },
                        buildParams: (page, limit, search) => ({
                            limit: limit,
                            page: page,
                            filter_conditions: {
                                keyword: search ? search : '',
                                get_past: false,
                            },
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm',
                    }}
                />

                <SelectWithPagination
                    key={selectedTerm?.value || selectedTerm?.id || 'no-term-selected'}
                    name='monthly_period_id'
                    error={errors?.monthly_period_id || ''}
                    control={control}
                    label='Kỳ kế hoạch'
                    placeholder='Chọn kỳ kế hoạch'
                    require
                    labelMarginBottom={12}
                    apiConfig={{
                        key: 'kpi.masterdata.monthly.period',
                        method: 'get_list',
                        transformData: (response) => {
                            const records = response?.data?.result?.DATA.records || [];
                            return convertPlanningPeriod(records);
                        },
                        buildParams: (page, limit, search) => {
                            const yearlyPeriodId =
                                selectedTerm?.value || selectedTerm?.id || selectedTerm;
                            if (!yearlyPeriodId) {
                                return null;
                            }
                            return {
                                yearly_period_id: yearlyPeriodId,
                            };
                        },
                        errorMessage: 'Đã có lỗi khi lấy kỳ kế hoạch',
                    }}
                />
            </Box>
        </DialogRequestAssign>
    );
}
