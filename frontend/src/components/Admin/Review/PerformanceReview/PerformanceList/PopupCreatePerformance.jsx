import React, { useEffect, useMemo, useState } from 'react';
import { Box } from '@material-ui/core';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { useHistory } from 'react-router-dom';
import * as yup from 'yup';
import CommonDialog from '@newCommon/Dialog';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import { checkCreatePerformanceApi } from '@services/apis/performanceReview';
import {
    convertDataListDescriptionYear,
    convertPlanningPeriod,
} from '@constants/shared';
import PopupWarningUnits from './PopupWarningUnits';
import PopupConfirmCase2 from './PopupConfirmCase2';
import DialogRequestAssign from '@newCommon/DialogRequestAssign';

// Convert riêng cho kỳ báo cáo - không hiển thị số thứ tự
const convertReportPeriodWithoutNumber = (data) => {
    return data.map((item) => ({
        id: item.id,
        value: item.id,
        label: item.description || item.name || '',
        data: item,
    }));
};

export default function PopupCreatePerformance(props) {
    const { open, onClose, onSubmit } = props;
    const userInfo = getUserInfoAruze();
    const history = useHistory();

    // State cho popup cảnh báo
    const [openWarningPopup, setOpenWarningPopup] = useState(false);
    const [warningData, setWarningData] = useState({
        unreportedUnits: [],
        reportedUnits: [],
    });

    // State cho popup confirm case 1
    const [openConfirmCase1, setOpenConfirmCase1] = useState(false);
    const [case1Data, setCase1Data] = useState(null);

    // Validation schema
    const schema = yup.object().shape({
        yearPeriod: yup.mixed().nullable().test('required', 'Vui lòng chọn kỳ năm', (value) => {
            return value !== null && value !== undefined;
        }),
        planPeriod: yup.mixed().nullable().test('required', 'Vui lòng chọn kỳ kế hoạch', (value) => {
            return value !== null && value !== undefined;
        }),
        reportPeriod: yup.mixed().nullable().test('required', 'Vui lòng chọn kỳ báo cáo', (value) => {
            return value !== null && value !== undefined;
        }),
        block: yup.mixed().nullable().test('required', 'Vui lòng chọn khối', (value) => {
            return value !== null && value !== undefined;
        }),
    });

    const {
        formState: { errors },
        control,
        reset,
        watch,
        handleSubmit,
        setValue,
    } = useForm({
        mode: 'onSubmit',
        reValidateMode: 'onChange',
        resolver: yupResolver(schema),
        defaultValues: {
            yearPeriod: null,
            planPeriod: null,
            reportPeriod: null,
            block: userInfo?.department_org_level === 3 ? {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            } : null,
        },
    });

    // Watch các giá trị để tạo dependent dropdowns
    const selectedYearPeriod = watch('yearPeriod');
    const selectedPlanPeriod = watch('planPeriod');

    // Ref và state cho việc set default năm hiện tại
    const hasSetDefaultYear = React.useRef(false);
    const hasSetDefaultBlock = React.useRef(false);
    const [planKey, setPlanKey] = useState(0);
    const [reportKey, setReportKey] = useState(0);
    const [defaultUnit, setDefaultUnit] = useState(null);

    // useEffect để reset hasSetDefaultYear khi đóng popup
    useEffect(() => {
        if (!open) {
            hasSetDefaultYear.current = false;
            hasSetDefaultBlock.current = false;
            setDefaultUnit(null);
        }
    }, [open]);

    // useEffect để reset các field khi kỳ năm thay đổi
    useEffect(() => {
        setValue('planPeriod', null);
        setValue('reportPeriod', null);
        setPlanKey(prev => prev + 1);
        setReportKey(prev => prev + 1);
    }, [selectedYearPeriod?.id, setValue]);

    // useEffect để reset kỳ báo cáo khi thay đổi kỳ kế hoạch
    useEffect(() => {
        setValue('reportPeriod', null);
        setReportKey(prev => prev + 1);
    }, [selectedPlanPeriod?.id, setValue]);

    // Build params cho Kỳ kế hoạch (monthly period)
    const buildPlanParams = useMemo(() => {
        const yearlyPeriodId = selectedYearPeriod?.value || selectedYearPeriod?.id;
        return (page, limit, search) => {
            if (!yearlyPeriodId) {
                return null;
            }
            return {
                yearly_period_id: yearlyPeriodId,
            };
        };
    }, [selectedYearPeriod?.value, selectedYearPeriod?.id]);

    // Build params cho Kỳ báo cáo
    const buildReportParams = useMemo(() => {
        const monthlyPeriodId = selectedPlanPeriod?.value || selectedPlanPeriod?.id;
        return (page, limit, search) => {
            if (!monthlyPeriodId) {
                return null;
            }
            return {
                monthly_period_id: monthlyPeriodId,
            };
        };
    }, [selectedPlanPeriod?.value, selectedPlanPeriod?.id]);

    // Hàm xử lý khi đồng ý trong dialog case 1
    const handleConfirmCase1 = () => {
        setOpenConfirmCase1(false);
        handleCloseDialog();
        history.push('/request/kpi-review', {
            kpiReviewData: case1Data
        });
    };

    // Hàm xử lý khi không đồng ý trong dialog case 1
    const handleCancelCase1 = () => {
        setOpenConfirmCase1(false);
        setCase1Data(null);
    };

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        // Reset form về giá trị mặc định khi đóng
        reset({
            yearPeriod: null,
            planPeriod: null,
            reportPeriod: null,
            block: userInfo?.department_org_level === 3 ? {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            } : null,
        });
        onClose && onClose();
    };

    // const formatDate = (date) => date?.replace(/-/g, "/");

    // Hàm xử lý khi click button "Tạo"
    const handleCreate = async (data) => {
        console.log('formdata', data)
        
        const { yearPeriod, planPeriod, reportPeriod, block } = data;
        
        // Lấy block_name và loại bỏ phần [code] - ở đầu
        let blockName = block.label || block.data?.name || block.name;
        if (blockName && typeof blockName === 'string') {
            blockName = blockName.replace(/^\[.*?\]\s*-\s*/, '');
        }
        
        // const nameEvaluation = `Đánh giá chỉ tiêu ${blockName}, từ ${formatDate(reportPeriod?.data?.start_date)} - ${formatDate(reportPeriod?.data?.to_date)}`;
        const planPeriodName = planPeriod?.data?.description || planPeriod?.label;
        const nameEvaluation = `Đánh giá chỉ tiêu ${blockName} ${planPeriodName}/${yearPeriod?.data?.description}`;
        const departmentCode = block?.data?.department_code || block?.data?.code || defaultUnit?.code;
        const codeEvaluation = `DGCT.${departmentCode}.${yearPeriod?.data?.year}.${String(planPeriod?.data?.code).slice(-2).padStart(2, '0')}.${String(reportPeriod?.data?.sequence+1).slice(-2).padStart(2, '0')}`;
        try {
            // Gọi API kiểm tra trạng thái báo cáo của các đơn vị
            const payload = {
                params: {
                    department_id: Number(block.id),
                    // department_id: 666,
                    name: nameEvaluation,
                    code: codeEvaluation,
                    // code: 'DG001',
                    report_period_id: Number(reportPeriod.id)
                }

                // params: {
                //     department_id: 666,
                //     name: `Đánh gia 1`,
                //     code: 'DG001',
                //     report_period_id: 2
                // }
            };

            const response = await checkCreatePerformanceApi(payload);
            const result = response?.data?.result;
            
            // Kiểm tra lỗi từ API
            if (result?.RESULT === 'ERROR' && result?.MESSAGE) {
                toastFail(result.MESSAGE);
                return;
            }
            
            // Kiểm tra case 1 - Hiển thị dialog xác nhận
            if (result?.DATA?.case === 1) {
                const recordData = result?.DATA?.record_data;
                setCase1Data(recordData);
                setOpenConfirmCase1(true);
                return;
            }

            // Kiểm tra case 3 và case_type error
            if (result?.DATA?.case === 3 && result?.DATA?.case_type === 'error') {
                const childDepartments = result?.DATA?.child_departments_reports_summary || [];
                
                // Phân loại các đơn vị
                const unreportedUnits = [];
                const reportedUnits = [];

                childDepartments.forEach(dept => {
                    if (dept.report_state === '') {
                        // Đơn vị chưa báo cáo
                        unreportedUnits.push({
                            name: dept.department_name
                        });
                    } else if (dept.report_state === 'draft') {
                        // Đang soạn thảo - không hiển thị (theo yêu cầu chỉ hiển thị sent và approve)
                    } else if (dept.report_state === 'sent') {
                        // Chờ phê duyệt
                        reportedUnits.push({
                            name: dept.department_name,
                            status: 'pending',
                            statusLabel: 'Chờ phê duyệt'
                        });
                    } else if (dept.report_state === 'approve') {
                        // Đã duyệt
                        reportedUnits.push({
                            name: dept.department_name,
                            status: 'approved',
                            statusLabel: 'Đã duyệt'
                        });
                    }
                });

                // Hiển thị popup cảnh báo
                setWarningData({
                    unreportedUnits,
                    reportedUnits
                });
                setOpenWarningPopup(true);
                return;
            }

            // Kiểm tra case 3 và case_type create
            if (result?.DATA?.case === 3 && result?.DATA?.case_type === 'create') {
                const recordData = result?.DATA?.record_data;
                const caseType = result?.DATA?.case_type;
                history.push('/request/kpi-review', {
                    kpiReviewData: recordData,
                    caseType
                });
                return;
            }

            if (result?.DATA?.case === 2) {
                const submitData = {
                    yearly_period_id: Number(yearPeriod.id),
                    yearly_period_year: yearPeriod.data?.year,
                    monthly_period_id: Number(planPeriod.id),
                    monthly_period_name: planPeriod.label || planPeriod.data?.name,
                    report_period_id: Number(reportPeriod.id),
                    report_period_name: reportPeriod.label || reportPeriod.data?.name,
                    block_id: Number(block.id),
                    block_name: blockName,
                    block_code: block.data?.code || block.code || defaultUnit?.code,
                };
                onSubmit && onSubmit(submitData);
            }
        } catch (error) {
            console.error('Error checking create performance:', error);
            // Có thể thêm thông báo lỗi cho user ở đây
        }
    };

    return (
        <DialogRequestAssign
            open={open}
            onClose={handleCloseDialog}
            nameDialog='Kỳ đánh giá'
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
                {/* Dropdown 1: Kỳ năm */}
                <SelectWithPagination
                    name='yearPeriod'
                    error={errors?.yearPeriod || ''}
                    control={control}
                    label='Kỳ năm'
                    placeholder='Chọn kỳ năm'
                    require
                    labelMarginBottom={12}
                    apiConfig={{
                        key: 'kpi.masterdata.yearly.period',
                        method: 'get_list',
                        transformData: (response) => {
                            const records = response?.data?.result?.DATA.records || [];
                            const defaults = response?.data?.result?.DATA?.defaults;
                            const convertedData = convertDataListDescriptionYear(records);
                            
                            // Lưu default_unit để sử dụng cho dropdown khối
                            if (defaults?.default_unit) {
                                setDefaultUnit(defaults.default_unit);
                            }
                            
                            if (!hasSetDefaultYear.current && convertedData.length > 0) {
                                const currentYear = new Date().getFullYear();
                                const currentYearOption = convertedData.find(
                                    (item) => item.data?.year === currentYear && item.data?.code === String(currentYear)
                                );
                                
                                if (currentYearOption) {
                                    setTimeout(() => {
                                        setValue('yearPeriod', currentYearOption);
                                        hasSetDefaultYear.current = true;
                                    }, 0);
                                }
                            }
                            
                            return convertedData;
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

                {/* Dropdown 2: Kỳ kế hoạch */}
                <SelectWithPagination
                    key={`plan-${planKey}`}
                    name='planPeriod'
                    error={errors?.planPeriod || ''}
                    control={control}
                    label='Kỳ kế hoạch'
                    placeholder='Chọn kỳ kế hoạch'
                    require
                    labelMarginBottom={12}
                    disabled={!selectedYearPeriod}
                    apiConfig={{
                        key: 'kpi.masterdata.monthly.period',
                        method: 'get_list',
                        transformData: (response) => {
                            const records = response?.data?.result?.DATA.records || [];
                            return convertPlanningPeriod(records);
                        },
                        buildParams: buildPlanParams,
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ kế hoạch',
                    }}
                />

                {/* Dropdown 3: Kỳ báo cáo */}
                <SelectWithPagination
                    key={`report-${reportKey}`}
                    name='reportPeriod'
                    error={errors?.reportPeriod || ''}
                    control={control}
                    label='Kỳ báo cáo'
                    placeholder='Chọn kỳ báo cáo'
                    require
                    labelMarginBottom={12}
                    disabled={!selectedPlanPeriod}
                    apiConfig={{
                        key: 'kpi.masterdata.report.period',
                        method: 'get_list',
                        transformData: (response) => {
                            const records = response?.data?.result?.DATA?.records || [];
                            return convertReportPeriodWithoutNumber(records);
                        },
                        buildParams: buildReportParams,
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ báo cáo',
                    }}
                />

                {/* Dropdown 4: Chọn khối */}
                <SelectWithPagination
                    name='block'
                    error={errors?.block || ''}
                    control={control}
                    label='Chọn khối'
                    placeholder='Chọn khối'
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
                            const convertedData = dataDepartment.map((item) => ({
                                id: item.id,
                                value: item.id,
                                label: `[${item.code}] - ${item.name}`,
                                data: item,
                            }));
                            
                            // Set giá trị mặc định nếu có default_unit và chưa set
                            if (!hasSetDefaultBlock.current && defaultUnit && convertedData.length > 0 && userInfo?.department_org_level !== 3) {
                                const defaultBlock = convertedData.find(item => item.id === defaultUnit.id);
                                if (defaultBlock) {
                                    setTimeout(() => {
                                        setValue('block', defaultBlock);
                                        hasSetDefaultBlock.current = true;
                                    }, 0);
                                }
                            }
                            
                            return convertedData;
                        },
                        buildParams: (page, limit, search) => ({
                            limit,
                            page,
                            filter_conditions: {
                                keyword: search ? search : '',
                                org_level: 3,
                            },
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách khối',
                    }}
                />
            </Box>

            {/* Popup cảnh báo các đơn vị chưa báo cáo */}
            <PopupWarningUnits
                open={openWarningPopup}
                onClose={() => setOpenWarningPopup(false)}
                data={warningData}
            />

            {/* Popup confirm case 1 */}
            <PopupConfirmCase2
                open={openConfirmCase1}
                onClose={handleCancelCase1}
                messageCase2="Đang tồn tại đánh giá chỉ tiêu đang soạn thảo, bạn có muốn sửa không?"
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleConfirmCase1,
                    width: '160px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCancelCase1,
                    width: '160px',
                }}
            />
        </DialogRequestAssign>
    );
}
