import React, { useState, useEffect } from 'react';
import { Box } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import * as yup from 'yup';
import DialogTaskRequestAssign from '@helpers/DialogTaskRequestAssign';
import { generateClamp } from './constant';
import { getUserInfoAruze } from '@commons/storage';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import {
    getKPIEmployeeListApi,
    getReportPeriodListApi,
    getUserForAssignmentApi,
} from '@services/apis/requestAssignApi';
import { useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { updateTaskDialog } from '@services/actions/requestAssign';

export default function TaskDialog({
                                       open,
                                       onClose,
                                       taskData,
                                       isDetail = false,
                                       onTaskUpdate,
                                       kpiEmployeeId,
                                       departmentId,
                                       monthlyPeriodId,
                                       requestAssignId
                                   }) {
    const schema = yup.object().shape({
        report: yup
            .mixed()
            .nullable()
            .test('check-kpi', 'Vui lòng chọn kỳ báo cáo', function(value) {
                const { kpi } = this.parent;
                if (kpi && !value) return false;
                return true;
            }),
        kpi: yup
            .mixed()
            .nullable()
            .test('check-report', 'Vui lòng chọn chỉ tiêu', function(value) {
                const { report } = this.parent;
                if (report && !value) return false;
                return true;
            }),
    });

    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
        reset,
    } = useForm({
        mode: 'onSubmit',
        resolver: yupResolver(schema),
        defaultValues: {
            assignee: null,
            report: null,
            kpi: null,
        },
    });
    const [assignee, setAssignee] = useState(null);
    const [report, setReport] = useState(null);
    const [kpi, setKpi] = useState(null);
    const [initialAssignee, setInitialAssignee] = useState(null);
    const [initialReport, setInitialReport] = useState(null);
    const [initialKpi, setInitialKpi] = useState(null);
    const [isFirstLoad, setIsFirstLoad] = useState(true);
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const dispatch = useDispatch();
    const loading = useSelector((state) => state.requestAssign?.status?.isLoading);

    useEffect(() => {
        if (open && taskData) {
            const assigneeData = taskData?.assigneeId && taskData?.assignee ? {
                value: taskData.assigneeId,
                label: taskData.assignee,
            } : null;

            const kpiData = taskData?.kpiId && taskData?.kpiName ? {
                value: taskData.kpiId,
                label: taskData.kpiName,
            } : null;

            const reportData = taskData?.reportId && taskData?.reportName ? {
                value: taskData.reportId,
                label: taskData.reportName,
            } : null;

            setAssignee(assigneeData);
            setInitialAssignee(assigneeData);
            setValue('assignee', assigneeData);

            setKpi(kpiData);
            setInitialKpi(kpiData);
            setValue('kpi', kpiData);

            setReport(reportData);
            setInitialReport(reportData);
            setValue('report', reportData);
            
            setIsFirstLoad(true);
        }
    }, [open, taskData?.id, setValue]);
    const userInfo = getUserInfoAruze();

    const selectedAssignee = watch('assignee');
    useEffect(() => {
        if (!isFirstLoad) {
            setValue('kpi', null);
            setKpi(null);
        } else {
            setIsFirstLoad(false);
        }
    }, [selectedAssignee, setValue]);

    const onSubmit = (data, e) => {
        e?.preventDefault();

        const assigneeChanged = initialAssignee?.value !== assignee?.value;
        const reportChanged = initialReport?.value !== report?.value;
        const kpiChanged = initialKpi?.value !== kpi?.value;
        const kpiOrReportChanged = reportChanged || kpiChanged;

        if (!assigneeChanged && !kpiOrReportChanged) {
            onClose(taskData);
            return;
        }

        const params = {
            assigneeChanged,
            kpiOrReportChanged,
            assigneeParams: assigneeChanged ? {
                login: userInfo?.email,
                request_id: [taskData?.id],
                user_id: assignee?.value,
                assign_department: departmentId,
                comment: '',
                add_follower: false,
            } : null,
            kpiParams: kpiOrReportChanged ? {
                login: userInfo?.email,
                id: +requestAssignId,
                params: {
                    request_id: taskData?.id,
                    obj_month_item_id: taskData?.monthItemId,
                    data: {
                        kpi_id: kpi?.value,
                        report_period_id: report?.value,
                    },
                },
            } : null,
        };

        dispatch(updateTaskDialog(params, () => {
            setInitialAssignee(assignee);
            setInitialReport(report);
            setInitialKpi(kpi);

            const updatedData = {
                ...taskData,
                assigneeId: assignee?.value || null,
                assignee: assignee?.label || null,
                reportId: report?.value || null,
                reportName: report?.label || null,
                kpiId: kpi?.value || null,
                kpiName: kpi?.label || null,
            };

            if (onTaskUpdate) {
                onTaskUpdate(updatedData);
            }
            onClose(taskData);
        }));
    };

    const handleClose = () => {
        setAssignee(initialAssignee);
        setReport(initialReport);
        setKpi(initialKpi);
        reset({
            assignee: initialAssignee,
            report: initialReport,
            kpi: initialKpi,
        });
        onClose(taskData);
    };

    // Ẩn 3 trường và button Xác nhận khi tờ trình cha (type = cms)
    const isCmsParent = taskData?.displayType === 'cms';

    return (
        <DialogTaskRequestAssign
            openDialog={open}
            onCloseDialog={handleClose}
            dialogTitle=""
            noDialogHeader={true}
            maxWidth="400px"
            {...(!isDetail && !isCmsParent && {
                handleSubmit: handleSubmit,
                onClickSave: onSubmit,
                actionOnlySave: true,
                bottomRightTitle: 'Xác nhận',
                loading,
            })}
        >
            <Box
                style={{
                    margin: `${generateClamp(13)} 0 ${generateClamp(-8)} 0`,
                    width: generateClamp(370),
                }}
            >
                {isDetail ? (
                    // Demo Mode Content
                    <>
                        {/* Title & Progress */}
                        <Box
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginBottom: generateClamp(8),
                            }}
                        >
                            <Box style={{ flex: 1 }}>
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '500',
                                        color: '#151515',
                                        marginBottom: generateClamp(8),
                                    }}
                                >
                                    {taskData?.title}
                                </Box>
                                <Box
                                    style={{
                                        padding: `${generateClamp(2)} ${generateClamp(6)}`,
                                        background: taskData?.stateBgColor,
                                        borderRadius: '6px',
                                        display: 'inline-flex',
                                    }}
                                >
                                    <Box
                                        style={{
                                            color: taskData?.stateLabelColor,
                                            fontSize: generateClamp(14),
                                            fontWeight: '400',
                                        }}
                                    >
                                        {taskData?.stateName}
                                    </Box>
                                </Box>
                            </Box>
                            <Box
                                style={{
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '50%',
                                    border: '1px solid #EAEBEE',
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <svg
                                    width="100%"
                                    height="100%"
                                    viewBox="0 0 50 50"
                                    style={{ transform: 'rotate(-90deg)', position: 'absolute' }}
                                >
                                    <circle
                                        cx="25"
                                        cy="25"
                                        r="23.5"
                                        fill="none"
                                        stroke="#005FAF"
                                        strokeWidth="2"
                                        strokeDasharray={`${
                                            2 *
                                            Math.PI *
                                            23.5 *
                                            ((taskData?.requestProgress || 0) / 100)
                                        } ${2 * Math.PI * 23.5}`}
                                    />
                                </svg>
                                <Box
                                    style={{
                                        color: '#005FAF',
                                        fontSize: '11px',
                                        fontWeight: '400',
                                        zIndex: 1,
                                    }}
                                >
                                    {taskData?.requestProgress || 0}%
                                </Box>
                            </Box>
                        </Box>

                        {/* Info Section */}
                        <Box style={{ margin: `${generateClamp(12)} 0` }}>
                            <Box
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: `${generateClamp(6)} 0`,
                                }}
                            >
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Nhân sự
                                </Box>
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '500',
                                        color: 'black',
                                    }}
                                >
                                    {taskData?.assignee}
                                </Box>
                            </Box>
                            <Box
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: `${generateClamp(6)} 0`,
                                }}
                            >
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Deadline
                                </Box>
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '500',
                                        color: 'black',
                                    }}
                                >
                                    {taskData?.deadlineDate || '--'}
                                </Box>
                            </Box>
                            <Box
                                style={{
                                    padding: `${generateClamp(6)} 0`,
                                    justifyContent: 'space-between',
                                    display: 'flex',
                                }}
                            >
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Kỳ báo cáo
                                </Box>
                                <Box
                                    style={{
                                        color: '#151515',
                                        fontSize: generateClamp(16),
                                        fontWeight: '500',
                                    }}
                                >
                                    {taskData?.reportName || ''}
                                </Box>

                            </Box>
                            <Box
                                style={{
                                    padding: `${generateClamp(6)} 0`,
                                    flexDirection: 'column',
                                    gap: generateClamp(6),
                                    display: 'flex',
                                }}
                            >
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '600',
                                        color: 'black',
                                    }}
                                >
                                    Chỉ tiêu
                                </Box>
                                <Box
                                    style={{
                                        color: '#151515',
                                        fontSize: generateClamp(16),
                                        fontWeight: '400',
                                    }}
                                >
                                    {taskData?.kpiName && `• ${taskData?.kpiName}`}
                                </Box>

                            </Box>
                        </Box>
                    </>
                ) : (
                    // Original Content
                    <>
                        {/* Title & Progress */}
                        <Box
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginBottom: generateClamp(8),
                            }}
                        >
                            <Box style={{ flex: 1 }}>
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '500',
                                        color: '#151515',
                                        marginBottom: generateClamp(8),
                                    }}
                                >
                                    {taskData?.title}
                                </Box>
                                <Box
                                    style={{
                                        padding: `${generateClamp(2)} ${generateClamp(6)}`,
                                        background: taskData?.stateBgColor,
                                        borderRadius: '6px',
                                        display: 'inline-flex',
                                    }}
                                >
                                    <Box
                                        style={{
                                            color: taskData?.stateLabelColor,
                                            fontSize: generateClamp(14),
                                            fontWeight: '400',
                                        }}
                                    >
                                        {taskData?.stateName}
                                    </Box>
                                </Box>
                            </Box>
                            <Box
                                style={{
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '50%',
                                    border: '1px solid #EAEBEE',
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <svg
                                    width="100%"
                                    height="100%"
                                    viewBox="0 0 50 50"
                                    style={{ transform: 'rotate(-90deg)', position: 'absolute' }}
                                >
                                    <circle
                                        cx="25"
                                        cy="25"
                                        r="23.5"
                                        fill="none"
                                        stroke="#005FAF"
                                        strokeWidth="2"
                                        strokeDasharray={`${
                                            2 *
                                            Math.PI *
                                            23.5 *
                                            ((taskData?.requestProgress || 0) / 100)
                                        } ${2 * Math.PI * 23.5}`}
                                    />
                                </svg>
                                <Box
                                    style={{
                                        color: '#005FAF',
                                        fontSize: '11px',
                                        fontWeight: '400',
                                        zIndex: 1,
                                    }}
                                >
                                    {taskData?.requestProgress || 0}%
                                </Box>
                            </Box>
                        </Box>

                        {/* Info Section */}
                        <Box style={{ margin: `${generateClamp(12)} 0` }}>
                            {isDetail && (<Box
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: `${generateClamp(6)} 0`,
                                }}
                            >
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Nhân sự
                                </Box>
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '500',
                                        color: 'black',
                                    }}
                                >
                                    {taskData?.assignee}
                                </Box>
                            </Box>)}
                            <Box
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: `${generateClamp(6)} 0`,
                                }}
                            >
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Deadline
                                </Box>
                                <Box
                                    style={{
                                        fontSize: generateClamp(16),
                                        fontWeight: '500',
                                        color: 'black',
                                    }}
                                >
                                    {taskData?.deadlineDate || '--'}
                                </Box>
                            </Box>
                        </Box>

                        {/* Dropdowns Section - Ẩn khi tờ trình cha (cms) */}
                        {!isCmsParent && (
                        <>
                        <Box
                            style={{
                                display: 'flex',
                                gap: generateClamp(16),
                                marginBottom: generateClamp(16),
                            }}
                        >
                            <Box style={{ flex: 1, zIndex: 10 }}>
                                <SelectWithPagination
                                    name="assignee"
                                    control={control}
                                    value={assignee}
                                    setValue={(d) => {
                                        setAssignee(d);
                                        setValue('assignee', d);
                                    }}
                                    error={errors?.assignee || ''}
                                    label="Người thực hiện"
                                    placeholder="Chọn"
                                    isClearable={false}
                                    isDisable={false}
                                    isMulti={false}
                                    labelMarginBottom={generateClamp(8)}
                                    apiConfig={{
                                        customApi: getUserForAssignmentApi,
                                        transformData: (response) => {
                                            const records =
                                                response?.data?.result?.DATA?.records || [];
                                            return records.map((item) => ({
                                                value: item.id,
                                                label: item.name,
                                            }));
                                        },
                                        buildParams: (page, limit, searchText) => ({
                                            login: userInfo?.email,
                                            params: {
                                                limit: limit || 20,
                                                page: page || 1,
                                                request_id: taskData?.id,
                                                service_ids: null,
                                                department_id: departmentId,
                                                name: searchText || '',
                                            },
                                        }),
                                        errorMessage: 'Đã có lỗi khi lấy danh sách người thực hiện',
                                    }}
                                />
                            </Box>
                            <Box style={{ flex: 1, zIndex: 10 }}>
                                <SelectWithPagination
                                    name="report"
                                    control={control}
                                    value={report}
                                    setValue={(d) => {
                                        setReport(d);
                                        setValue('report', d);
                                    }}
                                    error={errors?.report || ''}
                                    label="Kỳ báo cáo"
                                    placeholder="Chọn"
                                    isClearable={false}
                                    isDisable={false}
                                    isMulti={false}
                                    labelMarginBottom={generateClamp(8)}
                                    apiConfig={{
                                        customApi: getReportPeriodListApi,
                                        transformData: (response) => {
                                            const records =
                                                response?.data?.result?.DATA?.records || [];
                                            return records.map((item) => ({
                                                id: item.id,
                                                value: item.id,
                                                label: item.description,
                                                data: item,
                                            }));
                                        },
                                        buildParams: () => ({
                                            login: userInfo.login,
                                            params: {
                                                monthly_period_id: monthlyPeriodId,
                                            },
                                        }),
                                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ báo cáo',
                                    }}
                                />
                            </Box>
                        </Box>

                        {/* Chỉ tiêu */}
                        <Box style={{ zIndex: 10 }}>
                            <SelectWithPagination
                                key={selectedAssignee?.value || selectedAssignee?.id || 'no-assignee-selected'}
                                name="kpi"
                                control={control}
                                value={kpi}
                                setValue={(d) => {
                                    setKpi(d);
                                    setValue('kpi', d);
                                }}
                                error={errors?.kpi || ''}
                                label="Chỉ tiêu"
                                placeholder="Chọn"
                                isClearable={false}
                                isDisable={false}
                                isMulti={false}
                                labelMarginBottom={generateClamp(8)}
                                apiConfig={{
                                    customApi: getKPIEmployeeListApi,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA || [];
                                        return records.map((item) => ({
                                            id: item.id,
                                            value: item.id,
                                            label: item.kpi_name,
                                            data: item,
                                        }));
                                    },
                                    buildParams: () => {
                                        const userId =
                                            selectedAssignee?.value || selectedAssignee?.id || selectedAssignee;
                                        if (!userId) {
                                            return null;
                                        }

                                        return {
                                            login: userInfo.login,
                                            params: {
                                                kpi_employee_id: kpiEmployeeId,
                                                user_id: userId,
                                                obj_month_item_id: taskData?.monthItemId,
                                            },
                                        };
                                    },
                                    errorMessage: 'Đã có lỗi khi lấy danh sách chỉ tiêu',
                                }}
                            />
                        </Box>
                        </>
                        )}
                    </>
                )}
            </Box>
        </DialogTaskRequestAssign>
    );
}
