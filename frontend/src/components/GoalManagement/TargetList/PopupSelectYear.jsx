import React, { useEffect, useState } from 'react';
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
    convertDataListDescriptionYear
} from '@constants/shared';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import DialogRequestAssign from '@newCommon/DialogRequestAssign';
import { getYearlyPeriodListTargetApi } from '@services/apis/targetListApi';

export default function PopupSelectYear(props) {
    const { open, onClose, onOpenConfirm, onSubmit } = props;
    const userInfo = getUserInfoAruze();
    const [defaultDepartmentCode, setDefaultDepartmentCode] = useState('CNTT');

    // Validation schema
    const schema = yup.object().shape({
        term: yup.mixed().nullable().test('required', 'Vui lòng chọn kỳ năm', (value) => {
            return value !== null && value !== undefined;
        }),
        unit: yup.mixed().nullable().test('required', 'Vui lòng chọn đơn vị', (value) => {
            return value !== null && value !== undefined;
        }),
        service_id: yup.mixed().nullable().test('required', 'Vui lòng chọn nhóm chức năng', (value) => {
            // Hỗ trợ cả single và multi select
            if (Array.isArray(value)) {
                return value.length > 0;
            }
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
            unit: userInfo?.department_org_level === 3 ? {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            } : null,
            service_id: null
        },
    });

    // Lấy default department code từ API khi component mount
    useEffect(() => {
        const fetchDefaultDepartmentCode = async () => {
            try {
                const response = await getYearlyPeriodListTargetApi({
                    login: userInfo.login,
                    params: {
                        limit: 1,
                        page: 1,
                        filter_conditions: {
                            keyword: '',
                            get_past: false,
                        }
                    },
                });
                
                const defaultUnit = response?.data?.result?.DATA?.defaults?.default_unit;
                if (defaultUnit?.code) {
                    setDefaultDepartmentCode(defaultUnit.code);
                }
            } catch (error) {
                console.error('Error fetching default department code:', error);
            }
        };

        if (userInfo?.login) {
            fetchDefaultDepartmentCode();
        }
    }, [userInfo?.login]);

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        // Reset form về giá trị mặc định khi đóng
        reset({
            term: null,
            unit: userInfo?.department_org_level === 3 ? {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            } : null,
            service_id: null
        });
        onClose && onClose();
    };

    // Hàm xử lý khi click button "Tạo" - với validation
    const handleCreate = async (data) => {

        const { term, unit, service_id } = data;

        // service_id có thể là mảng (multi select) hoặc object (single select)
        console.log('[PopupSelectYear] handleCreate - service_id from form:', service_id);
        
        let serviceIds = [];
        if (Array.isArray(service_id)) {
            // Multi select: [{id: 1, label: 'A'}, {id: 2, label: 'B'}]
            serviceIds = service_id.map(item => Number(item.id));
        } else if (service_id?.id) {
            // Single select: {id: 1, label: 'A'}
            serviceIds = [Number(service_id.id)];
        }
        
        console.log('[PopupSelectYear] handleCreate - serviceIds parsed:', serviceIds);

        // Lấy department_name và loại bỏ phần [code] - ở đầu
        let departmentName = unit.label || unit.data?.name || unit.name;
        if (departmentName && typeof departmentName === 'string') {
            departmentName = departmentName.replace(/^\[.*?\]\s*-\s*/, '');
        }

        // Truyền đầy đủ thông tin về component cha để generate code/name/version
        onSubmit && onSubmit({
            department_id: Number(unit.id),
            department_name: departmentName,
            department_code: unit.data?.code || unit.code || defaultDepartmentCode,
            yearly_period_id: Number(term.id),
            yearly_period_year: term.data?.year || new Date().getFullYear(),
            yearly_period_description: term.label || term.data?.description, // Thêm description
            service_ids: serviceIds, // Gửi mảng
        });

        // Đóng dialog hiện tại
        // handleCloseDialog();
    };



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
                                get_past: false
                            }
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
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
                            filter_conditions : {
                                keyword: search ? search : '',
                                org_level: 3
                            }
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị'
                    }}
                />

                <SelectWithPagination
                    require
                    name='service_id'
                    id="service_id"
                    error={errors?.service_id || ''}
                    control={control}
                    label='Nhóm chức năng'
                    placeholder='Chọn nhóm chức năng'
                    labelMarginBottom={12}
                    isMulti={true}
                    // menuPortalTarget={document.body}
                    // menuPosition="fixed"
                    // styles={{
                    //     menuPortal: (base) => ({ ...base, zIndex: 99999 })
                    // }}
                    apiConfig={{
                        customApi: getServiceInfoApi,
                        transformData: (response) => {
                            const records = response?.data?.result?.list_service || [];
                            return convertDataList(records);
                        },
                        buildParams: (page, limit, search) => ({
                            login: userInfo.login,
                            limit,
                            page,
                            department_id: userInfo?.department_id,
                            ...(search ? { key_word: search, keyword: search } : {}),
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách nhóm chức năng'
                    }}
                />
            </Box>
        </DialogRequestAssign>
    );
}
