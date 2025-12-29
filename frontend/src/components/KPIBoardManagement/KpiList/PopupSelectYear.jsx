import React, { useEffect } from 'react';
import { Box } from '@material-ui/core';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';

import {
    convertDataListDescription,
    convertDataListDescriptionYear,
    convertPlanningPeriod
} from '@constants/shared';

import CommonDialog from '@newCommon/Dialog';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getUserInfoAruze } from '@commons/storage';
import { toastSuccess } from '@commons/utils';
import DialogRequestAssign from '@newCommon/DialogRequestAssign';

// Schema validation
const validateSchema = Yup.object().shape({
    unit: Yup.mixed()
        .nullable()
        .required('Vui lòng chọn đơn vị lập kế hoạch'),
    term: Yup.mixed()
        .nullable()
        .required('Vui lòng chọn kỳ năm'),
    planning_period: Yup.mixed()
        .nullable()
        .required('Vui lòng chọn kỳ kế hoạch khai báo'),
});

export default function PopupSelectYear(props) {
    const { open, onClose, onSubmit } = props;
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        control,
        reset,
        watch,
        setValue,
        handleSubmit,
    } = useForm({
        resolver: yupResolver(validateSchema),
        mode: 'onSubmit',
        reValidateMode: 'onChange',
        defaultValues: {
            term: null,
            unit: {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            },
            planning_period: null
        },
    });

    // Lấy giá trị term đã chọn để truyền vào yearly_period_id
    const selectedTerm = watch('term');

    // Reset planning_period khi selectedTerm thay đổi
    useEffect(() => {
        setValue('planning_period', null);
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
            planning_period: null
        });
        onClose && onClose();
    };

    // Hàm xử lý khi click button "Tạo"
    const handleCreate = handleSubmit((data) => {
        // Xử lý department_name và department_code từ unit
        const { unit } = data;
        const departmentName = (unit.label || unit.data?.name || unit.name || '').replace(/^\[.*?\]\s*-\s*/, '');
        const departmentCode = unit.data?.code || unit.code || '';

        // Cập nhật data.unit.data với thông tin đã xử lý
        const processedData = {
            ...data,
            unit: {
                ...unit,
                data: {
                    ...unit.data,
                    name: departmentName,
                    code: departmentCode
                }
            }
        };
        // Truyền data ra component cha
        if (onSubmit) {
            onSubmit(processedData);
        }
        
        // Đóng dialog hiện tại
        // handleCloseDialog();
    });


    return (
        <DialogRequestAssign
            open={open}
            onClose={handleCloseDialog}
            nameDialog='Thông tin khai báo'
            title=""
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
                onClick: handleCreate,
                width: '138px',
            }}
        >
            <Box display={'flex'} flexDirection={'column'} style={{ gap: 16 }}>
                <SelectWithPagination
                    name='unit'
                    error={errors?.unit?.message || ''}
                    control={control}
                    label='Đơn vị lập bảng giao'
                    placeholder='Chọn đơn vị lập bảng giao'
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
                            filter_conditions : {
                                keyword: search ? search : '',
                            }
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị'
                    }}
                />

                <SelectWithPagination
                    name='term'
                    error={errors?.term?.message || ''}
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
                            limit,
                            page,
                            filter_conditions: {
                                keyword: search ? search : ''
                            }
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                    }}
                />

                <SelectWithPagination
                    key={selectedTerm?.value || 'no-term-selected'}
                    name='planning_period'
                    error={errors?.planning_period?.message || ''}
                    control={control}
                    label='Kỳ kế hoạch khai báo'
                    placeholder='Chọn kỳ kế hoạch khai báo'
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
                            const yearlyPeriodId = selectedTerm?.value || selectedTerm;
                            // Chỉ gọi API khi đã chọn kỳ năm
                            if (!yearlyPeriodId) {
                                return null; // Return null để skip API call
                            }
                            return {
                                yearly_period_id: yearlyPeriodId,
                            };
                        },
                        errorMessage: 'Đã có lỗi khi lấy kỳ kế hoạch'
                    }}
                />
            </Box>
        </DialogRequestAssign>
    );
}
