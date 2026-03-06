import React, { useMemo, useEffect } from 'react';
import { Box } from '@material-ui/core';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import CommonDialog from '@newCommon/Dialog';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDescriptionYear,
    convertPlanningPeriod,
    convertReportPeriod,
    convertEmployeeList,
} from '@constants/shared';
import { getReportPeriodListApi } from '@services/apis/workReport';
import { makeStyles } from '@material-ui/styles';

// Mock data cho loại báo cáo
const reportTypes = [
    { id: 1, value: 'department', label: 'Đơn vị', code: 'department' },
    { id: 2, value: 'personal', label: 'Cá nhân', code: 'personal' },
];

const useStyles = makeStyles(() => ({
    overFlowVisible:{
        overflow: 'visible !important',
    },
}));

export default function PopupCreateWorkReport(props) {
    const { open, onClose, onSubmit, defaultValues } = props;
    const userInfo = getUserInfoAruze();
    const classes = useStyles();


    // Validation schema - dynamic dựa vào loại báo cáo
    const schema = yup.object().shape({
        reportType: yup.mixed().nullable().test('required', 'Vui lòng chọn loại báo cáo', (value) => {
            return value !== null && value !== undefined;
        }),
        reportPeriod: yup.mixed().nullable().test('required', 'Vui lòng chọn kỳ báo cáo', (value) => {
            return value !== null && value !== undefined;
        }),
        yearPeriod: yup.mixed().nullable().test('required', 'Vui lòng chọn kỳ năm', (value) => {
            return value !== null && value !== undefined;
        }),
        planPeriod: yup.mixed().nullable().test('required', 'Vui lòng chọn kỳ kế hoạch', (value) => {
            return value !== null && value !== undefined;
        }),
        unit: yup.mixed().nullable().test('required-if-department', 'Vui lòng chọn đơn vị', function(value) {
            const reportType = this.parent.reportType;
            if (reportType?.code === 'department') {
                return value !== null && value !== undefined;
            }
            return true;
        }),
        employee: yup.mixed().nullable().test('required-if-personal', 'Vui lòng chọn cá nhân', function(value) {
            const reportType = this.parent.reportType;
            if (reportType?.code === 'personal') {
                return value !== null && value !== undefined;
            }
            return true;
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
            reportType: null,
            reportPeriod: null,
            yearPeriod: null,
            planPeriod: null,
            unit: {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            },
            employee: null,
        },
    });

    // Ref cho SelectWithPagination của Kỳ năm
    const yearPeriodRef = React.useRef(null);
    const [yearPeriodOptions, setYearPeriodOptions] = React.useState([]);
    const [planPeriodKey, setPlanPeriodKey] = React.useState(0);
    const hasSetDefaultYear = React.useRef(false);
    const hasSetDefaultPlan = React.useRef(false);
    const hasSetDefaultReport = React.useRef(false);

    // Watch các giá trị để tạo dependent dropdowns
    const selectedReportType = watch('reportType');
    const selectedYearPeriod = watch('yearPeriod');
    const selectedPlanPeriod = watch('planPeriod');

    // Lọc reportTypes dựa vào is_manager
    const filteredReportTypes = useMemo(() => {
        if (!defaultValues) return reportTypes;
        if (defaultValues.is_manager === false) {
            return reportTypes.filter(r => r.code === 'personal');
        }
        return reportTypes;
    }, [defaultValues]);

    // useEffect để set default value cho Kỳ năm là năm hiện tại
    useEffect(() => {
        if (!open) {
            hasSetDefaultYear.current = false;
            hasSetDefaultPlan.current = false;
            hasSetDefaultReport.current = false;
            hasSetDefaultUnit.current = false;
            setYearPeriodOptions([]);
            return;
        }
        
        // Set default report type từ defaultValues
        if (defaultValues?.is_manager === true) {
            const departmentType = filteredReportTypes.find(r => r.code === 'department');
            if (departmentType) {
                setValue('reportType', departmentType);
            }
        } else if (defaultValues?.default_report_type) {
            const reportType = filteredReportTypes.find(r => r.code === defaultValues.default_report_type);
            if (reportType) {
                setValue('reportType', reportType);
            }
        }
    }, [open, defaultValues, filteredReportTypes, setValue]);

    // useEffect để reset các field khi kỳ năm thay đổi
    useEffect(() => {
        if (!selectedYearPeriod?.id) return;
        // Reset kỳ kế hoạch và kỳ báo cáo khi thay đổi kỳ năm
        setValue('planPeriod', null);
        setValue('reportPeriod', null);
        hasSetDefaultPlan.current = false;
        hasSetDefaultReport.current = false;
        setPlanPeriodKey(prev => prev + 1);
    }, [selectedYearPeriod?.id, setValue]);

    useEffect(() => {
        setValue('reportPeriod', null);
        hasSetDefaultReport.current = false;
    }, [selectedPlanPeriod?.id, setValue]);

    // Ref để theo dõi việc đã set default unit/employee
    const hasSetDefaultUnit = React.useRef(false);

    // useEffect để reset field đơn vị/cá nhân khi thay đổi loại báo cáo
    useEffect(() => {
        if (!selectedReportType?.code) return;
        
        if (selectedReportType?.code === 'department') {
            if (!hasSetDefaultUnit.current) {
                setValue('unit', {
                    id: userInfo.department_id,
                    value: userInfo.department_id,
                    label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                    description: userInfo.parent_department?.name || '',
                    data: userInfo
                });
                hasSetDefaultUnit.current = true;
            }
            setValue('employee', null);
        } else if (selectedReportType?.code === 'personal') {
            const personalEmail =
                userInfo.employee_id?.work_email ||
                userInfo.employee_id?.email ||
                userInfo.employee_id?.workEmail ||
                userInfo.employee_id?.mail ||
                userInfo.work_email ||
                userInfo.workEmail ||
                userInfo.mail ||
                userInfo.email ||
                '';
            const personalLabel =
                userInfo.employee_id?.name && personalEmail
                    ? `${userInfo.employee_id?.name} (${personalEmail})`
                    : userInfo.employee_id?.name || '';

            setValue('unit', null);
            if (!hasSetDefaultUnit.current) {
                setValue('employee', {
                    id: userInfo.employee_id?.id,
                    value: userInfo.employee_id?.id,
                    label: personalLabel,
                    email: personalEmail,
                    data: {
                        name: userInfo.employee_id?.name,
                        code: userInfo.employee_id?.code,
                        work_email: personalEmail,
                    }
                });
                hasSetDefaultUnit.current = true;
            }
        } else {
            setValue('unit', null);
            setValue('employee', null);
        }
    }, [selectedReportType?.code, setValue, userInfo]);

    // Build params cho Kỳ kế hoạch (monthly period) - theo format FilterKpi.jsx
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

    // Build params cho API kpi.masterdata.report.period dựa vào planPeriod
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

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        // Reset form về giá trị mặc định khi đóng
        reset({
            reportType: null,
            reportPeriod: null,
            yearPeriod: null,
            planPeriod: null,
            unit: {
                id: userInfo.department_id,
                value: userInfo.department_id,
                label: `[${userInfo.department_code}] - ${userInfo.department_name}`,
                description: userInfo.parent_department?.name || '',
                data: userInfo
            },
            employee: null,
        });
        onClose && onClose();
    };

    // Hàm xử lý khi click button "Tạo"
    const handleCreate = async (data) => {
        const { reportType, reportPeriod, yearPeriod, planPeriod, unit, employee } = data;
        // Truyền đầy đủ thông tin về component cha
        const submitData = {
            report_type: reportType.code,
            report_type_label: reportType.label,
            report_period_id: Number(reportPeriod.id),
            report_period_name: reportPeriod.label || reportPeriod.data?.name,
            report_period_start_date: reportPeriod.data?.start_date || null,
            report_period_to_date: reportPeriod.data?.to_date || null,
            yearly_period_id: Number(yearPeriod.id),
            yearly_period_year: yearPeriod.data?.year,
            monthly_period_id: Number(planPeriod.id),
            monthly_period_name: planPeriod.data?.description || planPeriod.label || planPeriod.data?.name,
            monthly_period_code: {
                code: planPeriod?.data?.code
            },
            report_period_description: reportPeriod?.data?.description,
            yearly_period_description: yearPeriod?.data?.description,
            report_period_sequence: {
                sequence: reportPeriod?.data?.sequence,
            }
        };

        // Thêm thông tin đơn vị nếu loại báo cáo là "Đơn vị"
        if (reportType.code === 'department' && unit) {
            submitData.department_id = Number(unit.id);
            submitData.department_name = (unit.label || unit.data?.department_name || unit.data?.name || '').replace(/^\[.*?\]\s*-\s*/, '');
            submitData.department_code = unit.data?.department_code || unit.data?.code;
        }

        // Thêm thông tin cá nhân nếu loại báo cáo là "Cá nhân"
        if (reportType.code === 'personal' && employee) {
            submitData.employee_id = Number(employee.id);
            submitData.employee_name = employee.data?.name || employee.label;
            submitData.employee_code = employee.data?.code || employee.code;
            submitData.department_id =  employee.data?.department_id ?? employee.data?.department_id?.id;
            submitData.department_code =  employee.data?.department_id?.code ?? userInfo.department_code;
            submitData.department_name =  employee.data?.department_id?.name ?? userInfo.department_name;
        }

        // Thêm 2 trường mới
        submitData.monthly_period_code = {
            code: planPeriod?.data?.code
        };
        submitData.report_period_sequence = {
            sequence: reportPeriod?.data?.sequence,
        };

        onSubmit && onSubmit(submitData);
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
            actionsPadding='0px 24px 20px'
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
            appendDialogContentStyle={classes.overFlowVisible}
            appendPaperStyle={classes.overFlowVisible}
        >
            <Box display={'flex'} flexDirection={'column'} style={{ gap: 16 }}>
                {/* Loại báo cáo */}
                <SelectFieldSearch
                    name='reportType'
                    error={errors?.reportType || ''}
                    control={control}
                    label='Loại báo cáo'
                    placeholder='Chọn loại báo cáo'
                    require
                    labelMarginBottom={12}
                    dataOption={filteredReportTypes}
                />

                {/* Kỳ năm */}
                <SelectWithPagination
                    ref={yearPeriodRef}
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
                            const convertedData = convertDataListDescriptionYear(records);
                            
                            setYearPeriodOptions(convertedData);
                            
                            if (!hasSetDefaultYear.current && convertedData.length > 0) {
                                const currentYear = new Date().getFullYear();
                                // Tìm kỳ năm có code chính xác bằng năm hiện tại (ví dụ: "2025")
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

                {/* Kỳ kế hoạch */}
                <SelectWithPagination
                    key={`plan-${planPeriodKey}`}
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
                            const convertedData = convertPlanningPeriod(records);
                            
                            // Set default từ defaultValues chỉ khi chưa set
                            if (!hasSetDefaultPlan.current && defaultValues?.default_monthly_period?.id && convertedData.length > 0) {
                                const defaultOption = convertedData.find(
                                    (item) => item.id === defaultValues.default_monthly_period.id
                                );
                                if (defaultOption) {
                                    setTimeout(() => {
                                        setValue('planPeriod', defaultOption);
                                        hasSetDefaultPlan.current = true;
                                    }, 0);
                                }
                            }
                            
                            return convertedData;
                        },
                        buildParams: buildPlanParams,
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ kế hoạch',
                    }}
                />

                {/* Kỳ báo cáo */}
                <SelectWithPagination
                    key={selectedPlanPeriod?.value || selectedPlanPeriod?.id || 'no-plan-selected'}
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
                            const convertedData = convertReportPeriod(records);
                            
                            // Set default từ defaultValues chỉ khi chưa set
                            if (!hasSetDefaultReport.current && defaultValues?.default_report_period?.id && convertedData.length > 0) {
                                const defaultOption = convertedData.find(
                                    (item) => item.id === defaultValues.default_report_period.id
                                );
                                if (defaultOption) {
                                    setTimeout(() => {
                                        setValue('reportPeriod', defaultOption);
                                        hasSetDefaultReport.current = true;
                                    }, 0);
                                }
                            }
                            
                            return convertedData;
                        },
                        buildParams: buildReportParams,
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ báo cáo',
                    }}
                />

                {/* Đơn vị (chỉ hiển thị khi chọn loại báo cáo "Đơn vị") */}
                {selectedReportType?.code === 'department' && (
                    <SelectWithPagination
                        name='unit'
                        error={errors?.unit || ''}
                        control={control}
                        label='Chọn đơn vị'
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
                                },
                            }),
                            errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị',
                        }}
                    />
                )}

                {/* Cá nhân (chỉ hiển thị khi chọn loại báo cáo "Cá nhân") */}
                {selectedReportType?.code === 'personal' && (
                    <SelectWithPagination
                        name='employee'
                        error={errors?.employee || ''}
                        control={control}
                        label='Cá nhân'
                        placeholder='Chọn cá nhân'
                        require
                        labelMarginBottom={12}
                        apiConfig={{
                            key: 'hr.employee',
                            method: 'get_list',
                            transformData: (response) => {
                                const records = response?.data?.result?.DATA?.records || [];
                                return records.map((item) => {
                                    const email = item.work_email || item.email || '';
                                    const label =
                                        item.name && email ? `${item.name} (${email})` : item.name || '';
                                    return {
                                        id: item.id,
                                        value: item.id,
                                        label,
                                        email,
                                        data: item,
                                    };
                                });
                            },
                            buildParams: (page, limit, search) => ({
                                limit,
                                page,
                                filter_conditions: {
                                    keyword: search ? search : '',
                                    user_id: userInfo?.uid,
                                    from_kpi_report: true,
                                    exclude_managers: true
                                },
                            }),
                            errorMessage: 'Đã có lỗi khi lấy danh sách cá nhân',
                        }}
                    />
                )}
            </Box>
        </CommonDialog>
    );
}
