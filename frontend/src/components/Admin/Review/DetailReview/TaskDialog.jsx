import React, { useRef, useState, useEffect } from 'react';
import { Box } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import * as yup from 'yup';
import DialogComponent from '@helpers/DialogComponent';
import { generateClamp } from './constant';
import { useTranslation } from 'react-i18next';
import { userForAssignment } from '@services/apis/department';
import { getUserInfoAruze } from '@commons/storage';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getKPIEmployeeListApi, getPeriodListApi } from '@services/apis/requestAssignApi';
import { useLocation } from 'react-router-dom';

export default function TaskDialog({ open, onClose, taskData, isCreate = false, onTaskUpdate }) {
    const schema = yup.object().shape({
        assignee: yup
            .mixed()
            .nullable()
            .test('check-target', 'Vui lòng chọn người thực hiện', function (value) {
                const { target } = this.parent;
                if (target && !value) return false;
                return true;
            }),
        target: yup
            .mixed()
            .nullable()
            .test('check-assignee', 'Vui lòng chọn chỉ tiêu', function (value) {
                const { assignee } = this.parent;
                if (assignee && !value) return false;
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
            target: null,
        },
    });
    const [assignee, setAssignee] = useState(null);
    const [period, setPeriod] = useState(null);
    const [target, setTarget] = useState(null);
    const [initialAssignee, setInitialAssignee] = useState(null);
    const [initialPeriod, setInitialPeriod] = useState(null);
    const [initialTarget, setInitialTarget] = useState(null);
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const monthlyPeriodId = Number(searchParams.get('monthly_period_id'));
    const { kpi_employee_id } = location.state || {};

    useEffect(() => {
        if (open && taskData) {
            const assigneeData = taskData?.assigneeId && taskData?.assignee ? {
                id: taskData.assigneeId,
                value: taskData.assigneeId,
                label: taskData.assignee,
            } : null;
            
            const targetData = taskData?.target ? {
                id: taskData.target,
                value: taskData.target,
                label: taskData.targetLabel || '',
            } : null;
            
            const periodData = taskData?.period ? {
                id: taskData.period,
                value: taskData.period,
                label: taskData.periodLabel || '',
            } : null;
            
            setAssignee(assigneeData);
            setInitialAssignee(assigneeData);
            setValue('assignee', assigneeData);
            
            setTarget(targetData);
            setInitialTarget(targetData);
            setValue('target', targetData);
            
            setPeriod(periodData);
            setInitialPeriod(periodData);
        }
    }, [open, taskData?.id, setValue]);
    const userInfo = getUserInfoAruze();

    const selectedAssignee = watch('assignee');
    useEffect(() => {
        setValue('target', null);
    }, [selectedAssignee, setValue]);

    const onSubmit = (data, e) => {
        e?.preventDefault();
        setInitialAssignee(assignee);
        setInitialPeriod(period);
        setInitialTarget(target);
        
        const updatedData = {
            ...taskData,
            assigneeId: assignee?.id || null,
            assignee: assignee?.label || null,
            period: period?.id || null,
            periodLabel: period?.label || null,
            target: target?.id || null,
            targetLabel: target?.label || null,
        };
        
        if (onTaskUpdate) {
            onTaskUpdate(updatedData);
        }
        onClose({
            ...updatedData,
            request_id: taskData?.id,
        });
    };

    const handleClickAsignee = (d) => {
        setAssignee(d);
        setValue('assignee', d);
    };

    const handleClickPeriod = (d) => {
        setPeriod(d);
    };

    const handleClose = () => {
        setAssignee(initialAssignee);
        setPeriod(initialPeriod);
        setTarget(initialTarget);
        reset({
            assignee: initialAssignee,
            target: initialTarget,
        });
        onClose(taskData);
    };

    return (
        <DialogComponent
            openDialog={open}
            onCloseDialog={handleClose}
            dialogTitle=""
            noDialogHeader={true}
            maxWidth="400px"
            {...(!isCreate && {
                handleSubmit: handleSubmit,
                onClickSave: onSubmit,
                actionOnlySave: true,
                bottomRightTitle: 'Xác nhận',
            })}
        >
            <Box
                style={{
                    margin: `${generateClamp(16)} 0 ${generateClamp(-8)} 0`,
                    width: generateClamp(370),
                }}
            >
                {isCreate ? (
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
                                            fontSize: generateClamp(12),
                                            fontWeight: '400',
                                        }}
                                    >
                                        {taskData?.stateName}
                                    </Box>
                                </Box>
                            </Box>
                            <Box
                                style={{
                                    width: generateClamp(50),
                                    height: generateClamp(50),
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
                                        fontSize: generateClamp(12),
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
                                        fontSize: generateClamp(12),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Nhân sự
                                </Box>
                                <Box
                                    style={{
                                        fontSize: generateClamp(12),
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
                                        fontSize: generateClamp(12),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Deadline
                                </Box>
                                <Box
                                    style={{
                                        fontSize: generateClamp(12),
                                        fontWeight: '500',
                                        color: 'black',
                                    }}
                                >
                                    {taskData?.displayEndDate}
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
                                        fontSize: generateClamp(12),
                                        fontWeight: '600',
                                        color: 'black',
                                    }}
                                >
                                    Chỉ tiêu
                                </Box>
                                <Box
                                    style={{
                                        color: '#151515',
                                        fontSize: generateClamp(12),
                                        fontWeight: '400',
                                    }}
                                >
                                    • Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ
                                </Box>
                                <Box
                                    style={{
                                        color: '#151515',
                                        fontSize: generateClamp(12),
                                        fontWeight: '400',
                                    }}
                                >
                                    • Tỷ lệ lỗi máy chủ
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
                                            fontSize: generateClamp(12),
                                            fontWeight: '400',
                                        }}
                                    >
                                        {taskData?.stateName}
                                    </Box>
                                </Box>
                            </Box>
                            <Box
                                style={{
                                    width: generateClamp(50),
                                    height: generateClamp(50),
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
                                        fontSize: generateClamp(12),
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
                                        fontSize: generateClamp(12),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Nhân sự
                                </Box>
                                <Box
                                    style={{
                                        fontSize: generateClamp(12),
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
                                        fontSize: generateClamp(12),
                                        fontWeight: '400',
                                        color: 'black',
                                    }}
                                >
                                    Deadline
                                </Box>
                                <Box
                                    style={{
                                        fontSize: generateClamp(12),
                                        fontWeight: '500',
                                        color: 'black',
                                    }}
                                >
                                    {taskData?.displayEndDate}
                                </Box>
                            </Box>
                        </Box>

                        {/* Dropdowns Section */}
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
                                    setValue={handleClickAsignee}
                                    error={errors?.assignee || ''}
                                    label="Người thực hiện"
                                    placeholder="Chọn"
                                    isClearable={false}
                                    isDisable={false}
                                    isMulti={false}
                                    labelMarginBottom={generateClamp(8)}
                                    apiConfig={{
                                        customApi: userForAssignment,
                                        transformData: (response) => {
                                            const records =
                                                response?.data?.result?.DATA?.records || [];
                                            return records.map((item) => ({
                                                value: item.id,
                                                label: item.name
                                            }));
                                        },
                                        buildParams: (page, limit, search) => ({
                                            login: userInfo.login,
                                            params: {
                                                limit,
                                                page,
                                                request_id: null,
                                                service_ids: null,
                                            },
                                        }),
                                        errorMessage: 'Đã có lỗi khi lấy danh sách nhân viên',
                                    }}
                                />
                            </Box>
                            <Box style={{ flex: 1, zIndex: 10 }}>
                                <SelectWithPagination
                                    name="period"
                                    control={control}
                                    value={period}
                                    setValue={handleClickPeriod}
                                    label="Kỳ báo cáo"
                                    placeholder="Chọn"
                                    isClearable={false}
                                    isDisable={false}
                                    isMulti={false}
                                    labelMarginBottom={generateClamp(8)}
                                    apiConfig={{
                                        customApi: getPeriodListApi,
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
                                name="target"
                                control={control}
                                value={target}
                                setValue={(d) => {
                                    setTarget(d);
                                    setValue('target', d);
                                }}
                                error={errors?.target || ''}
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
                                                kpi_employee_id: kpi_employee_id,
                                                user_id: userId,
                                                obj_month_item_id: taskData?.monthItemId,
                                            }
                                        };
                                    },
                                    errorMessage: 'Đã có lỗi khi lấy danh sách chỉ tiêu',
                                }}
                            />
                        </Box>
                    </>
                )}
            </Box>
        </DialogComponent>
    );
}
