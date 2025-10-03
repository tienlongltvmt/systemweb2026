import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { statusMember } from '@constants/options';
import CommonDialog from '@newCommon/Dialog';
import { DatePickerHelper } from '@helpers/';
import SelectFieldSearch from '@commons/SelectFieldSearch';

export default function PopupPlanningPeriod({ open, onClose, onContinue }) {
    const [planningPeriod, setPlanningPeriod] = useState(new Date());
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [focusedMonth, setFocusedMonth] = useState(null);
    const [selectType, setSelectType] = useState(statusMember[0]);

    const planningYear = useMemo(() => {
        const d = planningPeriod instanceof Date ? planningPeriod : new Date(planningPeriod);
        return d.getFullYear();
    }, [planningPeriod]);

    const { control } = useForm({
        resolver: yupResolver({}),
    });

    const onChangePlanningPeriod = (val) => {
        setPlanningPeriod(val);
    };

    const onChangeStatus = (val) => {
        setSelectType(val);
    };

    // ✅ Khi popup mở, auto focus vào tháng hiện tại nếu hợp lệ
    useEffect(() => {
        if (open) {
            const now = new Date();
            const currentYear = now.getFullYear();
            const currentMonth = now.getMonth() + 1;

            // Chỉ auto-select nếu năm được chọn >= năm hiện tại và tháng không bị disable
            if (planningYear > currentYear || (planningYear === currentYear)) {
                setSelectedMonth(currentMonth);
                setFocusedMonth(currentMonth);
            }
        } else {
            // Reset khi đóng popup
            setSelectedMonth(null);
            setFocusedMonth(null);
        }
    }, [open, planningYear]);

    return (
        <CommonDialog
            open={open}
            onClose={onClose}
            nameDialog='Kỳ lập bảng giao'
            title=''
            maxWidth='md'
            paddingTitle='24px 24px 16px 24px'
            contentPadding='16px 28px'
            actionsPadding='0 24px 20px 24px'
            primaryButton={{
                text: 'Tạo',
                variant: 'contained',
                onClick: () =>
                    onContinue &&
                    onContinue({
                        year: planningYear,
                        month: selectedMonth,
                        type: selectType.code,
                    }),
                width: '128px',
                disabled: !selectedMonth || !selectType?.code,
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: onClose,
                width: '128px',
            }}
        >
            <Box>
                <Box mb={3}>
                    <DatePickerHelper
                        title='Nhập năm'
                        control={control}
                        name='planningPeriod'
                        error=''
                        placeholder='YYYY'
                        FormatDateConfig='YYYY'
                        labelMarginBottom={12}
                        defaultValue={planningPeriod}
                        onlyYearPicker
                        isShowIcon={true}
                        handleChangeDate={onChangePlanningPeriod}
                        disablePast
                        minDate={new Date(new Date().getFullYear(), 0, 1)}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: '8px',
                            paddingLeft: '12px',
                        }}
                        styleTitle={{
                            fontWeight: 500,
                            color: '#151515',
                            lineHeight: 1.5,
                        }}
                    />
                </Box>

                <Box
                    className='grid-month'
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: 12,
                        marginBottom: 24,
                    }}
                >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                        const now = new Date();
                        const disabled =
                            planningYear === now.getFullYear() && m < now.getMonth() + 1;
                        const isSelected = selectedMonth === m;
                        const isFocused = focusedMonth === m;
                        const borderColor = disabled
                            ? '#E3E3E3'
                            : isSelected || isFocused
                            ? '#005FAF'
                            : '#E3E3E3';
                        const bgColor = disabled ? '#EAEBEE' : '#FFFFFF';
                        const textColor = disabled ? '#7C8694' : '#151515';
                        return (
                            <Button
                                key={m}
                                className='month-item'
                                disabled={disabled}
                                onClick={() => !disabled && setSelectedMonth(m)}
                                onFocus={() => !disabled && setFocusedMonth(m)}
                                onBlur={() => setFocusedMonth(null)}
                                style={{
                                    border: `1px solid ${borderColor}`,
                                    borderRadius: 12,
                                    background: bgColor,
                                    color: textColor,
                                    padding: '12px 16px',
                                    textAlign: 'center',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                }}
                            >
                                {`Tháng ${m}`}
                            </Button>
                        );
                    })}
                </Box>

                <SelectFieldSearch
                    name='selectType'
                    error=''
                    control={control}
                    label='Loại bảng giao'
                    placeholder='Tất cả'
                    value={selectType}
                    dataOption={statusMember}
                    labelMarginBottom={12}
                    handleChange={onChangeStatus}
                />
            </Box>
        </CommonDialog>
    );
}
