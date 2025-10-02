import React, { useMemo, useState } from 'react';
import { Box, Button } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import CommonDialog from '@newCommon/Dialog';
import { DatePickerHelper } from '@helpers/';
import { makeStyles } from '@material-ui/styles';

export default function PopupPlanningPeriod({ open, onClose, onContinue }) {
    // init default
    const initialMonth = new Date().getMonth() + 1;
    const initialPeriod = new Date();

    const [planningPeriod, setPlanningPeriod] = useState(initialPeriod);
    const onChangePlanningPeriod = (val) => {
        setPlanningPeriod(val);
    };
    const [selectedMonth, setSelectedMonth] = useState(initialMonth);
    const [focusedMonth, setFocusedMonth] = useState(null);

    const classes = useStyles();

    const handleClose = () => {
        // reset state default
        setPlanningPeriod(initialPeriod);
        setSelectedMonth(initialMonth);
        setFocusedMonth(null);

        // call onClose
        onClose && onClose();
    };

    const planningYear = useMemo(() => {
        const d = planningPeriod instanceof Date ? planningPeriod : new Date(planningPeriod);
        return d.getFullYear();
    }, [planningPeriod]);
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    return (
        <CommonDialog
            open={open}
            onClose={handleClose}
            nameDialog='Kỳ lập kế hoạch'
            title=''
            maxWidth='md'
            paddingTitle='24px 24px 16px 24px'
            contentPadding='16px 28px'
            actionsPadding='0 24px 20px 24px'
            primaryButton={{
                text: 'Tạo',
                variant: 'contained',
                onClick: () =>
                    onContinue && onContinue({ year: planningYear, month: selectedMonth }),
                width: '128px',
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: handleClose,
                width: '128px',
            }}
            appendDialogContentStyle={classes.overFlowVisible}
            appendPaperStyle={classes.overFlowVisible}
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
                                className={`month-item`}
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
            </Box>
        </CommonDialog>
    );
}

const useStyles = makeStyles(() => ({
    overFlowVisible:{
        overflow: 'visible !important',
    },
}));
