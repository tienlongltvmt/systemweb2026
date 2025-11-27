import React, { useRef, useState, useEffect } from 'react';
import { Box } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import DialogComponent from '@helpers/DialogComponent';
import { generateClamp } from './constant';
import { useTranslation } from 'react-i18next';
import { userForAssignment } from '@services/apis/department';
import { getUserInfoAruze } from '@commons/storage';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getKPIEmployeeListApi, getPeriodListApi } from '@services/apis/kpiListApi';
import { useLocation } from 'react-router-dom';

export default function TaskDialog({ open, onClose, taskData, isCreate = false, onTaskUpdate }) {
    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
    } = useForm();
    const [assignee, setAssignee] = useState(null);
    const [period, setPeriod] = useState(null);
    const [target, setTarget] = useState(null);
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const monthlyPeriodId = Number(searchParams.get('monthly_period_id'));
    const { departmentInfo, kpi_plan_id, kpi_employee_id } = location.state || {};

    useEffect(() => {
        if (taskData?.assigneeId && taskData?.assignee) {
            setAssignee({
                id: taskData.assigneeId,
                value: taskData.assigneeId,
                label: taskData.assignee,
            });
        }
    }, [taskData]);
    const { t } = useTranslation();
    const userRef = useRef();
    const userInfo = getUserInfoAruze();

    const userID = watch('user_id');

    const onSubmit = (data) => {
        if (assignee && onTaskUpdate) {
            onTaskUpdate({
                ...taskData,
                assigneeId: assignee.id,
                assignee: assignee.label,
            });
        }
        onClose();
    };

    const handleClickAsignee = (d) => {
        setAssignee(d);
    };

    const handleClickPeriod = (d) => {
        setPeriod(d);
    };

    return (
        <DialogComponent
            openDialog={open}
            onCloseDialog={onClose}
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
                                                id: item.id,
                                                value: item.id,
                                                label: `${item.name} (${item.work_email})`,
                                                data: item,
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
                                key={assignee?.id}
                                name="target"
                                control={control}
                                value={target}
                                setValue={setTarget}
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
                                    buildParams: () => ({
                                        login: userInfo.login,
                                        params: {
                                            kpi_employee_id: kpi_employee_id,
                                            user_id: assignee?.id || null,
                                            obj_month_item_id: taskData?.monthItemId,
                                        },
                                    }),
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
