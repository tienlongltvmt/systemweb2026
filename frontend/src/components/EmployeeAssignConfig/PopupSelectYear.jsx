import { Box } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    convertDataListDescription,
    convertDataListDescriptionYear,
    convertPlanningPeriod
} from '@constants/shared';
import CommonDialog from '@newCommon/Dialog';
import { LoadingHelper } from '@helpers/index';
import { checkCreateEmployeeAssignApi, updateLatestEmployeeReportApi } from '@services/apis/employeeAssignConfigApi';
import useToggle from '@newCommon/useToggle';
import OvertimeModify from './OvertimeModify';
import ConfirmEditDraft from './ConfirmEditDraft';
import ConfirmCreateNewVersion from './ConfirmCreateNewVersion';
import ConfirmInProgressAssign from './ConfirmInProgressAssign';
import ConfirmUpdateDialog from './ConfirmUpdateDialog';

import DialogRequestAssign from '@newCommon/DialogRequestAssign';

// Schema validation
const schema = yup.object().shape({
    unit: yup.object().nullable().required('Vui lòng chọn đơn vị lập kế hoạch'),
    term: yup.object().nullable().required('Vui lòng chọn kỳ năm'),
    plan: yup.object().nullable().required('Vui lòng chọn kỳ kế hoạch khai báo'),
});

export default function PopupSelectYear(props) {
    const { open, onClose, onSubmit } = props;
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const [isLoading, setIsLoading] = useState(false);
    const [openOvertimeModify, setOpenOvertimeModify] = useToggle();
    const [openConfirmEditDraft, setOpenConfirmEditDraft] = useToggle();
    const [openConfirmNewVersion, setOpenConfirmNewVersion] = useToggle();
    const [openConfirmInProgressAssign, setOpenConfirmInProgressAssign] = useToggle();
    const [openConfirmUpdate, setOpenConfirmUpdate] = useToggle();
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
            unit: {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                code: userInfo.department_code,
                name: userInfo.department_name,
                data: userInfo
            },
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
            unit: {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                code: userInfo.department_code,
                name: userInfo.department_name,
                data: userInfo
            },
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
                toastFail('Đã quá hạn phân bổ chỉ tiêu cá nhân');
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

                    if (apiData?.upgrade_available === true) {
                        setIsLoading(false);
                        const versionCode = apiData?.lastest_kpi_assign?.version || '';
                        setSavedApiData(apiData);
                        setSavedFormData({ unit, plan, versionCode });
                        setOpenConfirmUpdate();
                        return;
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

            // Xử lý case: 2 - Đã có bản ghi ở trạng thái "Đã xác nhận" (active)
            if (apiData?.case === 2 && apiData?.current_version_data) {
                const currentVersion = apiData.current_version_data;
                const departmentName = currentVersion?.department_id?.name || '';
                const periodName = currentVersion?.monthly_period_id?.description || '';
                const versionName = currentVersion?.version || '';
                
                // Lấy thông tin kỳ năm từ form
                // label thường là code (ví dụ: "2025.01")
                // Ưu tiên lấy từ data.code nếu có, sau đó từ label hoặc code
                const yearlyPeriodName = 
                    term?.data?.code || term?.code || term?.label || term?.name || term?.description || '';
                const yearlyPeriodId = term?.id || term?.value || term?.data?.id || '';
                setIsLoading(false);
                // Lưu apiData và formData để sử dụng sau khi xác nhận
                setSavedApiData(apiData);
                setSavedFormData({ 
                    unit, 
                    plan, 
                    term, 
                    departmentName, 
                    periodName, 
                    versionName, 
                    yearlyPeriodName, 
                    yearlyPeriodId 
                });
                setOpenConfirmNewVersion(); // Mở popup xác nhận
                return; // Dừng lại để chờ người dùng xác nhận
            }

            // Xử lý case: 3 - Redirect đến màn tạo mới với kpi_assign_id và các thông tin khác
            if (apiData?.case === 3 && apiData?.kpi_assign_id) {
                // Kiểm tra nếu có inprogress_assign_record thì hiển thị popup confirm
                if (apiData?.inprogress_assign_record && apiData?.inprogress_assign_record?.id !== 0) {
                    setIsLoading(false);
                    // Lấy tên kỳ kế hoạch từ inprogress_assign_record
                    const inProgressPeriodName = 
                        apiData?.inprogress_assign_record?.yearly_period_id?.description || 
                        apiData?.inprogress_assign_record?.monthly_period_id?.description || 
                        '';
                    // Lưu apiData và formData để sử dụng sau khi xác nhận
                    setSavedApiData(apiData);
                    setSavedFormData({ unit, plan, term, inProgressPeriodName });
                    setOpenConfirmInProgressAssign(); // Mở popup xác nhận
                    return; // Dừng lại để chờ người dùng xác nhận
                }
                
                setIsLoading(false);
                // Lấy thông tin từ form
                const departmentId = unit?.id || '';
                const monthlyPeriodId = plan?.id || '';
                const monthlyPeriodCode = plan?.data?.code || '';
                const periodName = plan?.label || plan?.name || plan?.description || '';
                const departmentName = unit?.name || unit?.data?.department_name || unit?.label;
                const monthlyPeriodDescription = plan?.data?.description || '';
                const yearlyPeriodDescription = term?.data?.description || '';
                
                // Lấy thông tin kỳ năm từ form
                // label thường là code (ví dụ: "2025.01")
                // Ưu tiên lấy từ data.code nếu có, sau đó từ label hoặc code
                const yearlyPeriodName = 
                    term?.data?.code || term?.code || term?.label || term?.name || term?.description || '';
                const yearlyPeriodId = term?.id || term?.value || term?.data?.id || '';
                // Tạo query params
                const queryParams = new URLSearchParams({
                    kpi_assign_id: apiData.kpi_assign_id,
                    department_id: departmentId,
                    monthly_period_id: monthlyPeriodId,
                });
                
                // Thêm tên kỳ kế hoạch và tên đơn vị nếu có
                if (periodName) {
                    queryParams.append('period_name', periodName);
                }
                if (departmentName) {
                    queryParams.append('department_name', departmentName);
                }

                if (monthlyPeriodDescription) {
                    queryParams.append('monthly_period_description', monthlyPeriodDescription);
                }
                if (yearlyPeriodDescription) {
                    queryParams.append('yearly_period_description', yearlyPeriodDescription);
                }
                
                // Thêm tên kỳ năm và id kỳ năm nếu có (cho case tạo mới)
                if (yearlyPeriodName) {
                    queryParams.append('yearly_period_name', yearlyPeriodName);
                }
                if (yearlyPeriodId) {
                    queryParams.append('yearly_period_id', String(yearlyPeriodId));
                }

                const planCode = plan?.data?.code || '';
                const termCode = term?.data?.code || '';
                if (planCode) {
                    queryParams.append('plan_code', planCode);
                }
                if (termCode) {
                    queryParams.append('term_code', termCode);
                }
                if (monthlyPeriodCode) {
                    queryParams.append('monthly_period_code', monthlyPeriodCode);
                }
                
                // Đóng popup
                handleCloseDialog();
                // Redirect đến màn tạo mới với các query params
                history.push({
                    pathname: PATH_ROUTE.createEmployeeAssignConfig,
                    search: `?${queryParams.toString()}`,
                });
                return;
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
                                }
                            }),
                            errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị'
                        }}
                    />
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
                </Box>
            </DialogRequestAssign>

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
                }}
                onConfirm={async () => {
                    setOpenConfirmEditDraft();
                    
                    // Lấy record_id.id từ API response và redirect đến detail page với edit mode
                    const recordId = savedApiData?.record_id?.id;
                    if (recordId) {
                        // Redirect đến detail page với query parameter edit=true để tự động vào edit mode
                        history.push(`${PATH_ROUTE.createEmployeeAssignConfig}/${recordId}?edit=true`);
                    } else {
                        // Fallback: nếu không có id, tiếp tục xử lý tạo mới/chỉnh sửa
                        if (onSubmit && savedFormData) {
                            await onSubmit({
                                department_id: Number(savedFormData.unit?.id),
                                monthly_period_id: Number(savedFormData.plan?.id),
                                checkResult: savedApiData,
                            });
                        }
                    }
                    
                    // Clear saved data
                    setSavedApiData(null);
                    setSavedFormData(null);
                    // Đóng popup chính
                    handleCloseDialog();
                }}
            />

            {/* Popup xác nhận tạo phiên bản mới khi đã có bản ghi "Đã xác nhận" */}
            <ConfirmCreateNewVersion
                open={openConfirmNewVersion}
                departmentName={savedFormData?.departmentName || ''}
                periodName={savedFormData?.periodName || ''}
                versionName={savedFormData?.versionName || ''}
                onClose={() => {
                    setOpenConfirmNewVersion();
                    setSavedApiData(null);
                    setSavedFormData(null);
                }}
                onConfirm={async () => {
                    setOpenConfirmNewVersion();
                    // Redirect đến màn tạo mới với isUpgrade=1
                    if (savedFormData && savedApiData) {
                        const departmentId = savedFormData.unit?.id || '';
                        const monthlyPeriodId = savedFormData.plan?.id || '';
                        const monthlyPeriodCode = savedFormData.plan?.data?.code || '';
                        const periodName = savedFormData.periodName || '';
                        const departmentName = savedFormData.departmentName || '';
                        const yearlyPeriodName = savedFormData.yearlyPeriodName || '';
                        const yearlyPeriodId = savedFormData.yearlyPeriodId || '';
                        const monthlyPeriodDescription = savedFormData?.plan?.data?.description || '';
                        const yearlyPeriodDescription = savedFormData?.term?.data?.description || '';
                        
                        // Lấy kpi_assign_id từ API response
                        // Ưu tiên từ DATA.kpi_assign_id, sau đó từ current_version_data.kpi_assign_id
                        const kpiAssignId = 
                            savedApiData?.kpi_assign_id ||
                            savedApiData?.current_version_data?.kpi_assign_id;
                        
                        // Tạo query params với isUpgrade=1
                        const queryParams = new URLSearchParams({
                            department_id: departmentId,
                            monthly_period_id: monthlyPeriodId,
                            isUpgrade: '1',
                        });
                        
                        // Thêm kpi_assign_id nếu có
                        if (kpiAssignId) {
                            queryParams.append('kpi_assign_id', String(kpiAssignId));
                        }
                        
                        // Thêm tên kỳ kế hoạch và tên đơn vị nếu có
                        if (periodName) {
                            queryParams.append('period_name', periodName);
                        }
                        if (departmentName) {
                            queryParams.append('department_name', departmentName);
                        }
                        if (monthlyPeriodDescription) {
                            queryParams.append('monthly_period_description', monthlyPeriodDescription);
                        }
                        if (yearlyPeriodDescription) {
                            queryParams.append('yearly_period_description', yearlyPeriodDescription);
                        }

                        // Thêm tên kỳ năm và id kỳ năm nếu có (cho case nâng version)
                        if (yearlyPeriodName) {
                            queryParams.append('yearly_period_name', yearlyPeriodName);
                        }
                        if (yearlyPeriodId) {
                            queryParams.append('yearly_period_id', String(yearlyPeriodId));
                        }
                        
                        // Thêm plan_code và term_code để generate version code
                        const planCode = savedFormData.plan?.data?.code || '';
                        const termCode = savedFormData.term?.data?.code || '';
                        if (planCode) {
                            queryParams.append('plan_code', planCode);
                        }
                        if (termCode) {
                            queryParams.append('term_code', termCode);
                        }
                        if (monthlyPeriodCode) {
                            queryParams.append('monthly_period_code', monthlyPeriodCode);
                        }
                        
                        // Đóng popup chính
                        handleCloseDialog();
                        // Redirect đến màn tạo mới với các query params
                        history.push({
                            pathname: PATH_ROUTE.createEmployeeAssignConfig,
                            search: `?${queryParams.toString()}`,
                        });
                    }
                    // Clear saved data
                    setSavedApiData(null);
                    setSavedFormData(null);
                }}
            />

            {/* Popup xác nhận khi có bảng giao chỉ tiêu đơn vị chờ duyệt phiên bản mới */}
            <ConfirmInProgressAssign
                open={openConfirmInProgressAssign}
                periodName={savedFormData?.inProgressPeriodName || ''}
                onClose={() => {
                    setOpenConfirmInProgressAssign();
                    setSavedApiData(null);
                    setSavedFormData(null);
                }}
                onConfirm={() => {
                    setOpenConfirmInProgressAssign();
                    // Tiếp tục thực hiện logic case 3: redirect đến màn tạo mới
                    if (savedFormData && savedApiData) {
                        const departmentId = savedFormData.unit?.id || '';
                        const monthlyPeriodId = savedFormData.plan?.id || '';
                        const monthlyPeriodCode = savedFormData.plan?.data?.code || '';
                        const periodName = savedFormData.plan?.label || savedFormData.plan?.name || savedFormData.plan?.description || '';
                        const departmentName = savedFormData.unit?.label || savedFormData.unit?.name || '';
                        const yearlyPeriodName = 
                            savedFormData.term?.data?.code || savedFormData.term?.code || savedFormData.term?.label || savedFormData.term?.name || savedFormData.term?.description || '';
                        const yearlyPeriodId = savedFormData.term?.id || savedFormData.term?.value || savedFormData.term?.data?.id || '';
                        const monthlyPeriodDescription = savedFormData?.plan?.data?.description || '';
                        const yearlyPeriodDescription = savedFormData?.term?.data?.description || '';
                        // Tạo query params
                        const queryParams = new URLSearchParams({
                            kpi_assign_id: savedApiData.kpi_assign_id,
                            department_id: departmentId,
                            monthly_period_id: monthlyPeriodId,
                        });
                        
                        // Thêm tên kỳ kế hoạch và tên đơn vị nếu có
                        if (periodName) {
                            queryParams.append('period_name', periodName);
                        }
                        if (departmentName) {
                            queryParams.append('department_name', departmentName);
                        }
                        
                        // Thêm tên kỳ năm và id kỳ năm nếu có (cho case tạo mới)
                        if (yearlyPeriodName) {
                            queryParams.append('yearly_period_name', yearlyPeriodName);
                        }
                        if (yearlyPeriodId) {
                            queryParams.append('yearly_period_id', String(yearlyPeriodId));
                        }

                        if (monthlyPeriodDescription) {
                            queryParams.append('monthly_period_description', monthlyPeriodDescription);
                        }
                        if (yearlyPeriodDescription) {
                            queryParams.append('yearly_period_description', yearlyPeriodDescription);
                        }

                        const planCode = savedFormData.plan?.data?.code || '';
                        const termCode = savedFormData.term?.data?.code || '';
                        if (planCode) {
                            queryParams.append('plan_code', planCode);
                        }
                        if (termCode) {
                            queryParams.append('term_code', termCode);
                        }
                        if (monthlyPeriodCode) {
                            queryParams.append('monthly_period_code', monthlyPeriodCode);
                        }
                        
                        // Đóng popup chính
                        handleCloseDialog();
                        // Redirect đến màn tạo mới với các query params
                        history.push({
                            pathname: PATH_ROUTE.createEmployeeAssignConfig,
                            search: `?${queryParams.toString()}`,
                        });
                    }
                    // Clear saved data
                    setSavedApiData(null);
                    setSavedFormData(null);
                }}
            />

            {/* Popup xác nhận cập nhật khi upgrade_available = true */}
            <ConfirmUpdateDialog
                open={openConfirmUpdate}
                versionCode={savedFormData?.versionCode || ''}
                onClose={() => {
                    setOpenConfirmUpdate();
                    setSavedApiData(null);
                    setSavedFormData(null);
                }}
                onConfirm={async () => {
                    setOpenConfirmUpdate();
                    setIsLoading(true);
                    
                    try {
                        const recordId = savedApiData?.record_id?.id;
                        if (!recordId) {
                            toastFail('Không tìm thấy thông tin bản ghi');
                            setIsLoading(false);
                            return;
                        }

                        const updateParams = {
                            login: userInfo.login,
                            id: recordId,
                            params: {
                                record_id: recordId,
                                lastest_kpi_assign_id: savedApiData?.lastest_kpi_assign?.id,
                            }
                        };

                        const updateRes = await updateLatestEmployeeReportApi(updateParams);

                        if (updateRes?.data?.result?.RESULT === 'SUCCESS') {
                            toastSuccess('Cập nhật thành công');
                            history.push(`${PATH_ROUTE.createEmployeeAssignConfig}/${recordId}?edit=true`);
                        } else {
                            toastFail(updateRes?.data?.result?.MESSAGE || 'Cập nhật thất bại');
                        }
                    } catch (error) {
                        toastFail('Đã có lỗi xảy ra');
                    } finally {
                        setIsLoading(false);
                        setSavedApiData(null);
                        setSavedFormData(null);
                        handleCloseDialog();
                    }
                }}
            />
        </>
    );
}

