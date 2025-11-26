import React from 'react';
import { Box } from '@material-ui/core';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

import CommonDialog from '@newCommon/Dialog';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getServiceInfoApi } from '@services/apis/config';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDetail,
    convertDataListDescriptionYear,
} from '@constants/shared';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import { getMonthlyPeriodListApi } from '@services/apis/targetListApi';

export default function PopupSelectYear(props) {
    const { open, onClose, onOpenConfirm, onSubmit } = props;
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
    } = useForm({
        mode: 'onSubmit',
        reValidateMode: 'onChange',
        resolver: yupResolver(schema),
        defaultValues: {
            term: null,
            unit: null,
            monthly_period_id: null,
        },
    });

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        // Reset form về giá trị mặc định khi đóng
        reset({
            term: null,
            unit: null,
            monthly_period_id: null,
        });
        onClose && onClose();
    };

    // Hàm xử lý khi click button "Tạo" - với validation
    const handleCreate = async (data) => {
        const { term, unit, monthly_period_id } = data;

        // Truyền đầy đủ thông tin về component cha để generate code/name/version
        onSubmit &&
            onSubmit({
                department_id: Number(unit.id),
                department_name: unit.data?.name || unit.label || unit.name,
                department_code: unit.data?.code || unit.code || 'CNTT',
                yearly_period_id: Number(term.id),
                yearly_period_year: term.data?.year || new Date().getFullYear(),
                yearly_period_description: term.label || term.data?.description, // Thêm description
                monthly_period_id: Number(monthly_period_id.id),
                monthly_period_description:
                    monthly_period_id.label || monthly_period_id.data?.description,
            });

        // Đóng dialog hiện tại
        handleCloseDialog();
    };

    return (
        <CommonDialog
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
                    name='term'
                    error={errors?.term || ''}
                    control={control}
                    label='Chọn kỳ năm'
                    placeholder='Chọn kỳ năm'
                    require
                    labelMarginBottom={12}
                    // menuPortalTarget={document.body}
                    // menuPosition="fixed"
                    // styles={{
                    //     menuPortal: (base) => ({ ...base, zIndex: 99999 })
                    // }}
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
                    name='unit'
                    error={errors?.unit || ''}
                    control={control}
                    label='Đơn vị'
                    placeholder='Chọn đơn vị'
                    require
                    labelMarginBottom={12}
                    // menuPortalTarget={document.body}
                    // menuPosition="fixed"
                    // styles={{
                    //     menuPortal: (base) => ({ ...base, zIndex: 99999 })
                    // }}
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
                                org_level: 3,
                            },
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị',
                    }}
                />

                <SelectWithPagination
                    require
                    name='monthly_period_id'
                    error={errors?.monthly_period_id || ''}
                    control={control}
                    label='Chọn kỳ kế hoạch'
                    placeholder='Chọn kỳ kế hoạch'
                    labelMarginBottom={12}
                    apiConfig={{
                        customApi: getMonthlyPeriodListApi,
                        transformData: (response) => {
                            const records = response?.data?.result?.DATA.records || [];
                            return convertDataListDescriptionYear(records);
                        },
                        buildParams: () => ({
                            login: userInfo.login,
                            params: {
                                yearly_period_id: getValues('term')?.id,
                            },
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ kế hoạch',
                    }}
                />
            </Box>
        </CommonDialog>
    );
}
