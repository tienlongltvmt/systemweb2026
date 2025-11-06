import React from 'react';
import { Box } from '@material-ui/core';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { useForm } from 'react-hook-form';

import CommonDialog from '@newCommon/Dialog';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';

export default function PopupSelectYear(props) {
    const { open, onClose, onOpenConfirm } = props;

    const {
        formState: { errors },
        control,
        reset,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            term: null,
            unit: null,
            group_task: []
        },
    });

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        // Reset form về giá trị mặc định khi đóng
        reset({
            term: null,
            unit: null,
            group_task: []
        });
        onClose && onClose();
    };

    // Hàm xử lý khi click button "Tạo"
    const handleCreate = () => {
        // Đóng dialog hiện tại
        handleCloseDialog();
        // Mở dialog xác nhận
        onOpenConfirm && onOpenConfirm();
    };


    return (
        <CommonDialog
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
                    name='term'
                    error={errors?.term?.message || ''}
                    control={control}
                    label='Chọn kỳ năm'
                    placeholder='Chọn kỳ năm'
                    require
                    labelMarginBottom={12}
                    apiConfig={{
                        // customApi: getListDepartmentApi,
                        transformData: (response) => {
                            const records = response?.data?.result?.list_department || [];
                            return convertDataListDescription(records);
                        },
                        buildParams: (page, limit, search) => ({
                            // login: userInfo.login,
                            // limit,
                            // page,
                            ...(search ? { key_word: search, keyword: search } : {}),
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                    }}
                />

                <SelectWithPagination
                    name='unit'
                    error={errors?.unit?.message || ''}
                    control={control}
                    label='Đơn vị'
                    placeholder='Chọn đơn vị'
                    require
                    labelMarginBottom={12}
                    apiConfig={{
                        // customApi: getListDepartmentApi,
                        transformData: (response) => {
                            const records = response?.data?.result?.list_department || [];
                            return convertDataListDescription(records);
                        },
                        buildParams: (page, limit, search) => ({
                            // login: userInfo.login,
                            // limit,
                            // page,
                            ...(search ? { key_word: search, keyword: search } : {}),
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị'
                    }}
                />

                <SelectWithPagination
                    isMulti
                    name='group_task'
                    error={errors?.group_cnnv?.message || ''}
                    control={control}
                    label='Nhóm CNNV'
                    placeholder='Chọn 1 hoặc nhiều nhóm CNNV'
                    labelMarginBottom={12}
                    apiConfig={{
                        // customApi: getListDepartmentApi,
                        transformData: (response) => {
                            const records = response?.data?.result?.list_department || [];
                            return convertDataListDescription(records);
                        },
                        buildParams: (page, limit, search) => ({
                            // login: userInfo.login,
                            // limit,
                            // page,
                            ...(search ? { key_word: search, keyword: search } : {}),
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách nhóm CNNV'
                    }}
                />
            </Box>
        </CommonDialog>
    );
}
