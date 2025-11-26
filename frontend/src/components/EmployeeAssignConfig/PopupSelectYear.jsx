import { Box } from '@material-ui/core';
import React, { useEffect, useState } from 'react';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import {
    convertDataListDescription,
    convertDataListDescriptionYear,
    convertPlanningPeriod
} from '@constants/shared';
import CommonDialog from '@newCommon/Dialog';
import { LoadingHelper } from '@helpers/index';
import { checkCreateEmployeeAssignApi } from '@services/apis/employeeAssignConfigApi';
import useToggle from '@newCommon/useToggle';
import OvertimeModify from './OvertimeModify';
import ConfirmEditDraft from './ConfirmEditDraft';

// Schema validation
const schema = yup.object().shape({
    unit: yup.object().nullable().required('Vui lòng chọn đơn vị lập kế hoạch'),
    term: yup.object().nullable().required('Vui lòng chọn kỳ năm'),
    plan: yup.object().nullable().required('Vui lòng chọn kỳ kế hoạch khai báo'),
});

export default function PopupSelectYear(props) {
    const { open, onClose, onSubmit } = props;
    const userInfo = getUserInfoAruze();
    const [isLoading, setIsLoading] = useState(false);
    const [openOvertimeModify, setOpenOvertimeModify] = useToggle();
    const [openConfirmEditDraft, setOpenConfirmEditDraft] = useToggle();
    const [savedApiData, setSavedApiData] = useState(null);
    const [savedFormData, setSavedFormData] = useState(null);

    const {
        formState: { errors },
        control,
        reset,
        getValues,
        watch,
        setValue,
        handleSubmit,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            term: null,
            unit: null,
            plan: null,
        },
    });

    // Lấy giá trị term đã chọn để truyền vào yearly_period_id
    const selectedTerm = watch('term');

    // Reset plan khi selectedTerm thay đổi
    useEffect(() => {
        setValue('plan', null);
    }, [selectedTerm, setValue]);

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        // Reset form về giá trị mặc định khi đóng
        reset({
            term: null,
            unit: null,
            plan: null,
        });
        onClose && onClose();
    };

    // Hàm xử lý khi click button "Tạo"
    const handleCreate = async (formData) => {
        const { term, unit, plan } = formData;

        // Check modify_deadline trước khi tạo
        const modifyDeadline = plan?.data?.modify_deadline;
        if (modifyDeadline) {
            const deadlineDate = new Date(modifyDeadline);
            const currentDate = new Date();
            
            // So sánh chỉ ngày (bỏ qua giờ)
            deadlineDate.setHours(0, 0, 0, 0);
            currentDate.setHours(0, 0, 0, 0);
            
            if (deadlineDate < currentDate) {
                toastFail('Đã quá hạn chỉnh sửa kỳ kế hoạch');
                return;
            }
        }

        setIsLoading(true);
        
        try {
            // Call API kiểm tra
            const response = await checkCreateEmployeeAssignApi({
                login: userInfo?.login,
                params: {
                    department_id: unit?.id,
                    monthly_period_id: plan?.id,
                }
            });

            const result = response?.data?.result;

            // Check nếu API trả về ERROR
            if (result?.RESULT === 'ERROR') {
                const errorMessage = result?.MESSAGE || 'Có lỗi xảy ra khi kiểm tra bảng phân bổ chỉ tiêu cá nhân';
                toastFail(errorMessage);
                setIsLoading(false);
                return; // Không đóng popup
            }

            const apiData = result?.DATA;

            // Xử lý case: 1 - Đã có record_id
            if (apiData?.case === 1 && apiData?.record_id) {
                const modifyDeadline = apiData?.record_id?.monthly_period_id?.modify_deadline;
                
                if (modifyDeadline) {
                    const deadlineDate = new Date(modifyDeadline);
                    const currentDate = new Date();
                    
                    // So sánh chỉ ngày (bỏ qua giờ)
                    deadlineDate.setHours(0, 0, 0, 0);
                    currentDate.setHours(0, 0, 0, 0);
                    
                    // Nếu ngày hiện tại >= modify_deadline → Quá hạn
                    if (currentDate >= deadlineDate) {
                        setIsLoading(false);
                        setOpenOvertimeModify(); // Mở popup thông báo quá hạn
                        return; // Không cho phép tạo mới/chỉnh sửa
                    }
                    
                    // Nếu ngày hiện tại < deadlineDate (còn hạn chỉnh sửa)
                    // Kiểm tra trạng thái "Đang soạn thảo" (TH1.2.1)
                    const recordState = apiData?.record_id?.state || apiData?.record_id?.state_code;
                    if (recordState === 'draft' || recordState === 0) {
                        setIsLoading(false);
                        // Lưu apiData và formData để sử dụng sau khi xác nhận
                        setSavedApiData(apiData);
                        setSavedFormData({ unit, plan });
                        setOpenConfirmEditDraft(); // Mở popup xác nhận
                        return; // Dừng lại để chờ người dùng xác nhận
                    }
                }
            }

            // Nếu thành công và không quá hạn, gọi onSubmit callback nếu có
            if (onSubmit) {
                await onSubmit({
                    department_id: Number(unit?.id),
                    monthly_period_id: Number(plan?.id),
                    checkResult: apiData, // Truyền kết quả check nếu cần
                });
            }
            
            setIsLoading(false);
            // Không đóng popup sau khi gọi API
        } catch (error) {
            console.error('Error checking employee assign config:', error);
            toastFail('Có lỗi xảy ra khi kiểm tra bảng phân bổ chỉ tiêu cá nhân');
            setIsLoading(false);
            // Không đóng popup khi có lỗi
        }
    };

    return (
        <>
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
                    onClick: handleSubmit(handleCreate),
                    width: '138px',
                }}
            >
                <Box display={'flex'} flexDirection={'column'} style={{ gap: 16 }}>
                    <SelectWithPagination
                        name='term'
                        error={errors?.term}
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
                                    keyword: search ? search : ''
                                }
                            }),
                            errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                        }}
                    />
                    <SelectWithPagination
                        key={selectedTerm?.value || selectedTerm?.id || 'no-term-selected'}
                        name='plan'
                        error={errors?.plan || ''}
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
                                const yearlyPeriodId = selectedTerm?.value || selectedTerm?.id || selectedTerm;
                                if (!yearlyPeriodId) {
                                    return null;
                                }
                                return {
                                    yearly_period_id: yearlyPeriodId,
                                };
                            },
                            errorMessage: 'Đã có lỗi khi lấy kỳ kế hoạch'
                        }}
                    />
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
                                }
                            }),
                            errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị'
                        }}
                    />
                </Box>
            </CommonDialog>

            {/* Loading khi call API */}
            <LoadingHelper openDialog={isLoading} />

            {/* Popup thông báo quá hạn */}
            <OvertimeModify
                open={openOvertimeModify}
                onClose={setOpenOvertimeModify}
            />

            {/* Popup xác nhận sửa bản ghi "Đang soạn thảo" */}
            <ConfirmEditDraft
                open={openConfirmEditDraft}
                onClose={() => {
                    setOpenConfirmEditDraft();
                    setSavedApiData(null);
                    setSavedFormData(null);
                    // Đóng popup chính
                    handleCloseDialog();
                }}
                onConfirm={async () => {
                    console.log('TH1.2.1');
                    setOpenConfirmEditDraft();
                    // Tiếp tục xử lý tạo mới/chỉnh sửa
                    if (onSubmit && savedFormData) {
                        await onSubmit({
                            department_id: Number(savedFormData.unit?.id),
                            monthly_period_id: Number(savedFormData.plan?.id),
                            checkResult: savedApiData,
                        });
                    }
                    // Clear saved data
                    setSavedApiData(null);
                    setSavedFormData(null);
                }}
            />
        </>
    );
}

