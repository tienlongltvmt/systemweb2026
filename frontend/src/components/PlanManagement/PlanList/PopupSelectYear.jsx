import { Box } from '@material-ui/core';
import React, { useEffect, useState } from 'react';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    convertDataListDescription,
    convertDataListDescriptionYear,
    convertPlanningPeriod
} from '@constants/shared';
import CommonDialog from '@newCommon/Dialog';
import useToggle from '@newCommon/useToggle';
import { checkCreatePlanApi, createNewVersionPlanApi } from '@services/apis/planListApi';
import { useHistory } from 'react-router-dom';
import { COMPONENT_TYPE } from '../constant';
import PopupConfirm1 from './PopupConfirm1';
import PopupConfirm2 from './PopupConfirm2';
import PopupConfirm3 from './PopupConfirm3';
import { LoadingHelper } from '@helpers/index';
import { toastSuccess } from '@commons/utils';
import DialogRequestAssign from '@newCommon/DialogRequestAssign';

// Schema validation
const schema = yup.object().shape({
    unit: yup.object().nullable().required('Vui lòng chọn đơn vị lập kế hoạch'),
    term: yup.object().nullable().required('Vui lòng chọn kỳ năm'),
    plan: yup.object().nullable().required('Vui lòng chọn kỳ kế hoạch khai báo'),
});

export default function PopupSelectYear(props) {
    const { open, onClose, onOpenConfirm, onSubmit } = props;
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const [openConfirm1, setOpenConfirm1] = useToggle();
    const [openConfirm2, setOpenConfirm2] = useToggle();
    const [openConfirm3, setOpenConfirm3] = useToggle();
    const [existingPlanData, setExistingPlanData] = useState(null);
    const [subordinateUnitsData, setSubordinateUnitsData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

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
                data: userInfo
            },
            plan: null,
            service_id: []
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
                data: userInfo
            },
            plan: null,
            service_id: []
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

        /**
         * Map API response case và case_type sang status
         * API Response structure:
         * {
         *   result: {
         *     DATA: {
         *       case: number,
         *       case_type: string,
         *       record_id: { id, version, state, ... }, // Case 1: DRAFT
         *       current_version_data: { id, version, state, ... }, // Case can_upgrade
         *       child_department_plans_summary: { has_plan: [], no_plan: [] },
         *       objectives_data: []
         *     }
         *   }
         * }
         * 
         * Mapping:
         * - case: 1 → DRAFT (có record_id.id để navigate đến trang edit)
         * - case: 2, case_type: 'success' → NO_UNIT_SUB hoặc ALL_APPROVE_UNIT
         * - case: 2, case_type: 'can_upgrade' → CAN_UPGRADE (mở PopupConfirm2)
         * - case: 2, case_type: 'error' → HAVECHILD (mở PopupConfirm3)
         * - case: 3, case_type: 'error' → HAVECHILD (mở PopupConfirm3)
         * - case: 3, case_type: 'create' → CREATE_NEW (navigate với query params)
         * - case: 4, case_type: 'error' → OVERTIME_EDIT
         */
        const mapApiResponseToStatus = (apiData) => {
            const caseNum = apiData?.case;
            const caseType = apiData?.case_type;
            if (caseNum === 1) {
                return 'DRAFT';
            } else if (caseNum === 2 && caseType === 'success') {
                // Kiểm tra xem có child_department không
                const childSummary = apiData?.child_department_plans_summary;
                const hasChildren = childSummary &&
                    (childSummary.has_plan?.length > 0 || childSummary.no_plan?.length > 0);

                return hasChildren ? 'ALL_APPROVE_UNIT' : 'NO_UNIT_SUB';
            } else if (caseNum === 2 && caseType === 'can_upgrade') {
                return 'CAN_UPGRADE';
            } else if (caseNum === 2 && caseType === 'error') {
                return 'HAVECHILD';
            } else if (caseNum === 3 && caseType === 'error') {
                return 'HAVECHILD';
            } else if (caseNum === 3 && caseType === 'create') {
                return 'CREATE_NEW';
            } else if (caseNum === 4 && caseType === 'error') {
                return 'OVERTIME_EDIT';
            }

            return null;
        };

        setIsLoading(true);
        
        try {
            // Call API kiểm tra
            const response = await checkCreatePlanApi({
                login: userInfo?.login,
                params: {
                    department_id: unit?.id,
                    monthly_period_id: plan?.id,
                    // department_id: 4837,
                    // monthly_period_id: 41,
                }
            });

            const result = response?.data?.result;

            // Check nếu API trả về ERROR
            if (result?.RESULT === 'ERROR') {
                const errorMessage = result?.MESSAGE || 'Có lỗi xảy ra khi kiểm tra kế hoạch';
                toastFail(errorMessage);
                setIsLoading(false);
                return;
            }

            const apiData = result?.DATA;

            if (!apiData) {
                console.error('Invalid API response:', response);
                toastFail('Có lỗi xảy ra khi kiểm tra kế hoạch');
                setIsLoading(false);
                return;
            }

            const status = mapApiResponseToStatus(apiData);

            // Lấy planId từ record_id.id (case DRAFT), current_version_data.id (case CAN_UPGRADE), hoặc plan_id
            const planId = apiData?.record_id?.id 
                || apiData?.current_version_data?.id 
                || apiData?.plan_id;

            // Chuẩn bị data để lưu vào state
            const checkResult = {
                exists: true,
                status: status,
                planId: planId,
                data: apiData,
            };

            if (checkResult.exists) {
                setExistingPlanData(checkResult);
                setIsLoading(false);
                if (checkResult.status === 'DRAFT') {
                    // Case 1: Đã có kế hoạch đang soạn thảo → Mở PopupConfirm1
                    setOpenConfirm1();
                } else if (checkResult.status === 'NO_UNIT_SUB') {
                    // Case 2: Đơn vị không có đơn vị cấp dưới → Mở PopupConfirm2
                    setOpenConfirm2();
                } else if (checkResult.status === 'ALL_APPROVE_UNIT') {
                    // Case 3: Tất cả kế hoạch cấp dưới đã được duyệt → Mở PopupConfirm2
                    setOpenConfirm2();
                } else if (checkResult.status === 'CAN_UPGRADE') {
                    // Case 4: Kế hoạch có thể nâng cấp phiên bản
                    const hasChildDepartment = apiData?.has_child_department || false;
                    const lastestDivisionObjectiveData = apiData?.lastest_division_objective_data || {};
                    const hasLastestData = lastestDivisionObjectiveData && 
                        Object.keys(lastestDivisionObjectiveData).length > 0 &&
                        lastestDivisionObjectiveData.objectives_data &&
                        Array.isArray(lastestDivisionObjectiveData.objectives_data) &&
                        lastestDivisionObjectiveData.objectives_data.length > 0;
                    if (!hasChildDepartment) {
                        // Case 4.1: Không có đơn vị con
                        if (hasLastestData) {
                            // Case 4.1.1: Có lastest_division_objective_data → Navigate đến trang create với objectives_data và upgrade=true
                            const planTime = plan?.label || plan?.data?.description || '';
                            
                            // Extract department name
                            const rawDeptName = unit?.label || unit?.name || '';
                            const departmentName = rawDeptName.includes(' - ') 
                                ? rawDeptName.split(' - ').slice(1).join(' - ').trim()
                                : rawDeptName;
                            
                            // Extract department code
                            const departmentCode = unit?.data?.code || '';
                            
                            // Extract monthly_period_name
                            const monthlyPeriodName = plan?.label || plan?.data?.description || plan?.data?.name || '';
                            
                            // Extract yearly_period_name
                            const yearlyPeriodName = term?.label || term?.data?.description || term?.data?.name || '';
                            
                            // Extract monthly_period_code
                            const monthlyPeriodCode = plan?.data?.code || '';
                            
                            // Extract objective_month_main_id
                            const objectiveMonthMainId = lastestDivisionObjectiveData?.objective_month_main_id || '';

                            const queryString = new URLSearchParams({
                                department_id: unit?.id,
                                monthly_period_id: plan?.id,
                                department_name: departmentName,
                                department_code: departmentCode,
                                plan_time: planTime,
                                monthly_period_name: monthlyPeriodName,
                                monthly_period_code: monthlyPeriodCode,
                                yearly_period_name: yearlyPeriodName,
                                upgrade: 'true',
                                objective_month_main_id: objectiveMonthMainId,
                            }).toString();
                            
                            // Lưu objectives_data vào state để truyền sang trang create
                            history.push({
                                pathname: PATH_ROUTE.createPlanConfig,
                                search: `?${queryString}`,
                                state: { 
                                    componentType: COMPONENT_TYPE.CREATE,
                                    objectives_data: lastestDivisionObjectiveData.objectives_data,
                                    upgrade: true
                                }
                            });
                            handleCloseDialog();
                        } else {
                            // Case 4.1.2: Không có lastest_division_objective_data → Mở PopupConfirm2 (logic hiện tại)
                            setOpenConfirm2();
                        }
                    } else {
                        // Case 4.2: Có đơn vị con → Kiểm tra objective_month_main_state
                        const childSummary = apiData?.child_department_plans_summary || {};
                        const hasPlan = childSummary.has_plan || [];
                        
                        // Kiểm tra xem có bất kỳ objective_month_main_state nào là "inactive" không
                        const hasInactiveState = hasPlan.some(item => 
                          item?.objective_month_main_state === 'inactive'
                        );
                        if (hasInactiveState) {
                            // Hiển thị lỗi
                            toastFail(
                                'Bảng mục tiêu/kế hoạch năm đã nâng cấp phiên bản, bạn cần nâng cấp phiên bản kế hoạch và trình duyệt lại'
                            );
                            setIsLoading(false);
                            return;
                        } else {
                            // Không có inactive state → Mở PopupConfirm2
                            setOpenConfirm2();
                        }
                    }
                } else if (checkResult.status === 'CREATE_NEW') {
                    // Case 5: Tạo mới với query params → Navigate trực tiếp
                    // Giữ nguyên plan_time từ API, không format lại
                    const planTime = plan?.label || plan?.data?.description || '';
                    
                    // Extract department name: "[30000002] - [A] Văn phòng TĐ" → "[A] Văn phòng TĐ"
                    const rawDeptName = unit?.label || unit?.name || '';
                    const departmentName = rawDeptName.includes(' - ') 
                        ? rawDeptName.split(' - ').slice(1).join(' - ').trim()
                        : rawDeptName;
                    
                    // Extract department code từ data gốc
                    const departmentCode = unit?.data?.code || '';
                    
                    // Extract monthly_period_name từ plan.label hoặc plan.data
                    const monthlyPeriodName = plan?.label || plan?.data?.description || plan?.data?.name || '';
                    
                    // Extract yearly_period_name từ term.label hoặc term.data
                    const yearlyPeriodName = term?.label || term?.data?.description || term?.data?.name || '';
                    const yearlyPeriodCode = term?.data?.code || '';
                    // Extract monthly_period_code từ plan.data.code
                    const monthlyPeriodCode = plan?.data?.code || '';
                    
                    const queryString = new URLSearchParams({
                        department_id: unit?.id,
                        monthly_period_id: plan?.id,
                        department_name: departmentName,
                        department_code: departmentCode,
                        plan_time: planTime,
                        monthly_period_name: monthlyPeriodName,
                        monthly_period_code: monthlyPeriodCode,
                        yearly_period_name: yearlyPeriodName,
                        yearly_period_code: yearlyPeriodCode,
                    }).toString();
                    
                    history.push({
                        pathname: PATH_ROUTE.createPlanConfig,
                        search: `?${queryString}`,
                        state: { componentType: COMPONENT_TYPE.CREATE }
                    });
                    handleCloseDialog();
                } else if (checkResult.status === 'HAVECHILD') {
                    // Case 6: Đơn vị cấp dưới chưa khai báo/chưa duyệt → Mở PopupConfirm3
                    const childSummary = apiData?.child_department_plans_summary || {};

                    // Parse data từ API - chưa khai báo
                    const unitsNotDeclared = (childSummary.no_plan || []).map(item => ({
                        name: item?.department?.name || ''
                    }));

                    // Parse data từ API - đã khai báo (giữ nguyên plan_state và plan_id)
                    const unitsDeclared = (childSummary.has_plan || []).map(item => ({
                        name: item?.department?.name || '',
                        status: item?.plan_state || '',
                        plan_id: item?.plan_id || 0
                    }));

                    setSubordinateUnitsData({
                        unitsNotDeclared: unitsNotDeclared,
                        unitsDeclared: unitsDeclared
                    });
                    setOpenConfirm3();
                } else if (checkResult.status === 'OVERTIME_EDIT') {
                    // Case 7: Đã quá hạn chỉnh sửa → Hiển thị toast
                    toastFail('Đã quá hạn chỉnh sửa kế hoạch');
                    handleCloseDialog();
                }
            }
        } catch (error) {
            console.error('Error checking existing plan:', error);
            toastFail('Có lỗi xảy ra khi kiểm tra kế hoạch');
            setIsLoading(false);
        }
    };

    // Xử lý khi user chọn "Tiếp tục sửa" từ PopupConfirm1
    const handleEditExisting = () => {
        if (existingPlanData?.planId) {
            // Navigate đến trang edit với planId từ API
            history.push({
                pathname: `${PATH_ROUTE.createPlanConfig}/${existingPlanData.planId}`,
                state: { componentType: COMPONENT_TYPE.EDIT }
            });

            // Đóng cả 2 popup
            handleCloseDialog();
        }
    };

    // Xử lý khi click "Không" trong PopupConfirm1
    const handleCancelConfirm = () => {
        setOpenConfirm1(); // Đóng PopupConfirm1
    };

    // Xử lý khi click "Đồng ý" từ PopupConfirm2
    const handleAgreeCreate = async () => {
        const formValues = getValues();
        const unit = formValues.unit;
        const plan = formValues.plan;

        // Case: CAN_UPGRADE → Call API create_new_version
        if (existingPlanData?.status === 'CAN_UPGRADE') {
            const currentVersionData = existingPlanData?.data?.current_version_data;
            
            if (!currentVersionData) {
                toastFail('Không tìm thấy thông tin phiên bản hiện tại');
                return;
            }

            // Lấy thông tin từ plan đã chọn
            const monthlyPeriodCode = plan?.data?.code || ''; // Ví dụ: "2027.00.01"
            const lastTwoDigits = monthlyPeriodCode.slice(-2); // "01"
            
            // Lấy năm từ start_date hoặc code
            const startDate = plan?.data?.start_date || ''; // "2027-01-01"
            const year = startDate ? startDate.split('-')[0] : monthlyPeriodCode.split('.')[0]; // "2027"
            
            // Tạo code mới: KH.{department_code}.{2 ký tự cuối code kỳ kế hoạch}
            const departmentCode = unit?.data?.code || unit?.id || '';
            const newCode = `KH.${departmentCode}.${lastTwoDigits}`;
            
            // Tính version mới: KH.{2 ký tự cuối code kỳ kế hoạch}{năm}.{số phiên bản}
            const oldVersion = currentVersionData.version || '';
            const versionMatch = oldVersion.match(/^KH\.(\d+)\.(\d+)$/);
            const versionNumber = versionMatch ? parseInt(versionMatch[2]) + 1 : 1;
            const newVersion = `KH.${lastTwoDigits}${year}.${String(versionNumber).padStart(2, '0')}`;

            setIsLoading(true);
            
            try {
                const params = {
                    login: userInfo.login,
                    id: currentVersionData.id,
                    params: {
                        code: newCode,
                        name: currentVersionData.name,
                        version: newVersion
                    }
                };

                const response = await createNewVersionPlanApi(params);
                
                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    const newPlanId = response?.data?.result?.DATA?.record?.id;
                    toastSuccess('Tạo phiên bản mới thành công!');
                    
                    // Navigate đến trang edit với planId mới
                    if (newPlanId) {
                        history.push({
                            pathname: `${PATH_ROUTE.createPlanConfig}/${newPlanId}`,
                            state: { componentType: COMPONENT_TYPE.EDIT }
                        });
                    }
                    
                    // Đóng cả 2 popup
                    setOpenConfirm2();
                } else {
                    toastFail('Tạo phiên bản mới thất bại!');
                }
                
                setIsLoading(false);
            } catch (error) {
                console.error('Create new version error:', error);
                toastFail('Có lỗi xảy ra khi tạo phiên bản mới!');
                setIsLoading(false);
            }
        } else {
            // Case khác (NO_UNIT_SUB, ALL_APPROVE_UNIT): Gọi onSubmit để tạo plan
            onSubmit && onSubmit({
                department_id: Number(unit?.id),
                monthly_period_id: Number(plan?.id),
            });

            // Đóng cả 2 popup
            setOpenConfirm2();
        }
    };

    // Xử lý khi click "Không" trong PopupConfirm2
    const handleCancelConfirm2 = () => {
        setOpenConfirm2(); // Đóng PopupConfirm2
    };

    // Xử lý khi đóng PopupConfirm3 (đơn vị cấp dưới chưa khai báo)
    const handleCloseConfirm3 = () => {
        setOpenConfirm3(); // Đóng PopupConfirm3
        // Không đóng PopupSelectYear để user có thể thử lại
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
                        label='Đơn vị lập kế hoạch'
                        placeholder='Chọn đơn vị lập kế hoạch'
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
                                // ...(search ? { key_word: search, keyword: search } : {}),
                                filter_conditions: {
                                    keyword: search ? search : '',
                                }
                            }),
                            errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị lập kế hoạch'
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
                        // customApi: getListDepartmentApi,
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
                            // limit,
                            // page,
                                // // ...(search ? { key_word: search, keyword: search } : {}),
                                // filter_conditions : {
                                //     keyword: search ? search : '',
                                // }
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                    }}
                />
                <SelectWithPagination
                        key={selectedTerm?.value || selectedTerm?.id || 'no-term-selected'}
                        name='plan'
                        error={errors?.plan || ''}
                    control={control}
                        label='Kỳ kế hoạch khai báo'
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

            {/* Popup confirm khi đã có kế hoạch đang soạn thảo (DRAFT) */}
            <PopupConfirm1
                open={openConfirm1}
                onClose={handleCancelConfirm}
                onEdit={handleEditExisting}
                planId={existingPlanData?.planId}
            />

            {/* 
            Popup confirm khi:
            - Đơn vị không có đơn vị con (NO_UNIT_SUB)
            - Tất cả cấp dưới đã duyệt (ALL_APPROVE_UNIT)
            - Có thể nâng cấp phiên bản (CAN_UPGRADE)
        */}
            <PopupConfirm2
                open={openConfirm2}
                onClose={handleCancelConfirm2}
                onAgree={handleAgreeCreate}
                existingData={existingPlanData}
            />

            {/* Popup thông báo đơn vị cấp dưới chưa khai báo */}
            <PopupConfirm3
                open={openConfirm3}
                onClose={handleCloseConfirm3}
                unitsNotDeclared={subordinateUnitsData?.unitsNotDeclared}
                unitsDeclared={subordinateUnitsData?.unitsDeclared}
            />

            {/* Loading khi call API */}
            <LoadingHelper openDialog={isLoading} />
        </>
    );
}
