import React, { useState } from 'react';
import { Box } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import DialogComponent from '@helpers/DialogComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { generateClamp } from './constant';

// Mock data
const staffOptions = [
    { value: 'thao-clp', label: 'Thảo CLP' },
    { value: 'hoang-ngoc-dinh', label: 'Hoàng Ngọc Đỉnh' },
    { value: 'nguyen-van-linh', label: 'Nguyễn Văn Linh' },
];

const periodOptions = [
    { value: 'ky-con-1', label: 'Kỳ con 1' },
    { value: 'ky-con-2', label: 'Kỳ con 2' },
    { value: 'ky-con-3', label: 'Kỳ con 3' },
];

const targetOptions = [
    { value: 'ty-le-cr', label: 'Tỷ lệ các CRs được hoàn thành đúng tiến độ' },
    { value: 'ty-le-bug', label: 'Tỷ lệ bug được fix đúng hạn' },
];

export default function TaskDialog({ open, onClose, taskData, isFullKpi = false }) {
    const { control, handleSubmit } = useForm();
    const [assignee, setAssignee] = useState(staffOptions[0]);
    const [period, setPeriod] = useState(periodOptions[0]);
    const [target, setTarget] = useState(targetOptions[0]);

    const onSubmit = (data) => {
        console.log('Task dialog submit:', { assignee, period, target, taskData });
        onClose();
    };

    return (
        <DialogComponent
            openDialog={open}
            onCloseDialog={onClose}
            dialogTitle=""
            noDialogHeader={true}
            maxWidth="400px"
            {
                ...(!isFullKpi && {
                handleSubmit: handleSubmit,
                onClickSave: onSubmit,
                actionOnlySave: true,
                bottomRightTitle: "Xác nhận",
                })
            }
        >
            <Box style={{ margin: `${generateClamp(16)} 0 ${generateClamp(-8)} 0`, width: generateClamp(370) }}>
                {isFullKpi ? (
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
                                    Thiết kế Demo các màn hình giai đoạn 1
                                </Box>
                                <Box
                                    style={{
                                        padding: `${generateClamp(2)} ${generateClamp(6)}`,
                                        background: '#E6F1FE',
                                        borderRadius: '6px',
                                        display: 'inline-flex',
                                    }}
                                >
                                    <Box style={{ color: '#005FAF', fontSize: generateClamp(12), fontWeight: '400' }}>
                                        Đang thực hiện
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
                                    width='100%'
                                    height='100%'
                                    viewBox='0 0 50 50'
                                    style={{ transform: 'rotate(-90deg)', position: 'absolute' }}
                                >
                                    <circle
                                        cx='25'
                                        cy='25'
                                        r='23.5'
                                        fill='none'
                                        stroke='#005FAF'
                                        strokeWidth='2'
                                        strokeDasharray={`${2 * Math.PI * 23.5 * 0.5} ${2 * Math.PI * 23.5}`}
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
                                    50%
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
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '400', color: 'black' }}>
                                    Nhân sự
                                </Box>
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '500', color: 'black' }}>
                                    Thảo CLP
                                </Box>
                            </Box>
                            <Box
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: `${generateClamp(6)} 0`,
                                }}
                            >
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '400', color: 'black' }}>
                                    Deadline
                                </Box>
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '500', color: 'black' }}>
                                    07/11/2025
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
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '600', color: 'black' }}>
                                    Chỉ tiêu
                                </Box>
                                <Box style={{ color: '#151515', fontSize: generateClamp(12), fontWeight: '400' }}>
                                    • Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ
                                </Box>
                                <Box style={{ color: '#151515', fontSize: generateClamp(12), fontWeight: '400' }}>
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
                                    Triển khai các màn hình đã thiết kế
                                </Box>
                                <Box
                                    style={{
                                        padding: `${generateClamp(2)} ${generateClamp(6)}`,
                                        background: '#E0E0E0',
                                        borderRadius: '6px',
                                        display: 'inline-flex',
                                    }}
                                >
                                    <Box style={{ color: '#3B4B5F', fontSize: generateClamp(12), fontWeight: '400' }}>
                                        Chờ nhận việc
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
                                    width='100%'
                                    height='100%'
                                    viewBox='0 0 50 50'
                                    style={{ transform: 'rotate(-90deg)', position: 'absolute' }}
                                >
                                    <circle
                                        cx='25'
                                        cy='25'
                                        r='23.5'
                                        fill='none'
                                        stroke='#005FAF'
                                        strokeWidth='2'
                                        strokeDasharray={`${2 * Math.PI * 23.5 * 0.5} ${2 * Math.PI * 23.5}`}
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
                                    50%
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
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '400', color: 'black' }}>
                                    Nhân sự
                                </Box>
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '500', color: 'black' }}>
                                    {taskData?.assignee || 'Hoàng Ngọc Đỉnh'}
                                </Box>
                            </Box>
                            <Box
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: `${generateClamp(6)} 0`,
                                }}
                            >
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '400', color: 'black' }}>
                                    Deadline
                                </Box>
                                <Box style={{ fontSize: generateClamp(12), fontWeight: '500', color: 'black' }}>
                                    {taskData?.endDate || '07/11/2025'}
                                </Box>
                            </Box>
                        </Box>

                        {/* Dropdowns Section */}
                        <Box style={{ display: 'flex', gap: generateClamp(16), marginBottom: generateClamp(16) }}>
                            <Box style={{ flex: 1, zIndex: 10 }}>
                                <SelectFieldSearch
                                    name='assignee'
                                    control={control}
                                    value={assignee}
                                    setValue={setAssignee}
                                    dataOption={staffOptions}
                                    label='Người thực hiện'
                                    placeholder='Chọn người thực hiện'
                                    isClearable={false}
                                    isDisable={false}
                                    isMulti={false}
                                    labelMarginBottom={generateClamp(8)}
                                />
                            </Box>
                            <Box style={{ flex: 1, zIndex: 10 }}>
                                <SelectFieldSearch
                                    name='period'
                                    control={control}
                                    value={period}
                                    setValue={setPeriod}
                                    dataOption={periodOptions}
                                    label='Kỳ kế hoạch'
                                    placeholder='Chọn kỳ kế hoạch'
                                    isClearable={false}
                                    isDisable={false}
                                    isMulti={false}
                                    labelMarginBottom={generateClamp(8)}
                                />
                            </Box>
                        </Box>

                        {/* Chỉ tiêu */}
                        <Box style={{ zIndex: 10 }}>
                            <SelectFieldSearch
                                name='target'
                                control={control}
                                value={target}
                                setValue={setTarget}
                                dataOption={targetOptions}
                                label='Chỉ tiêu'
                                placeholder='Chọn chỉ tiêu'
                                isClearable={false}
                                isDisable={false}
                                isMulti={false}
                                labelMarginBottom={generateClamp(8)}
                            />
                        </Box>
                    </>
                )}
            </Box>
        </DialogComponent>
    );
}
