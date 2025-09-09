import React, { useEffect } from 'react';
import { colors } from '@constants/colors';
import {
    FormControl,
    Select,
    FormHelperText,
    Typography,
    Input,
    InputLabel,
    Box,
    TextField,
} from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DatePicker, { DateObject } from 'react-multi-date-picker';
import clsx from 'clsx';
import { useState } from 'react';
import TimePicker from 'react-multi-date-picker/plugins/time_picker';
import iconDate from '@assets/icon/iconDate.svg';
import { useController } from 'react-hook-form';
import * as moment from 'moment';
import { useTranslation } from 'react-i18next';

function DatePickerHelper(props) {
    const {
        name,
        label,
        inputValue,
        minDate,
        maxDate,
        disabled,
        value,
        selectTimeStamp,
        isNoLabel,
        requireSignal,
        title,
        customPosition,
        isDisableFullWidth,
        defaultValue,
        handleChangeDate,
        placeholder,
        require,
        error,
        control,
        customFormat,
        onlyMonthPicker,
        valueInput,
        FormatDateConfig,
        hideOnScroll,
        id,
        isTitleNotMarginBot,
        textFieldStyle
    } = props;
    const { t } = useTranslation();

    const monthLanguage = [
        'Tháng 1',
        'Tháng 2',
        'Tháng 3',
        'Tháng 4',
        'Tháng 5',
        'Tháng 6',
        'Tháng 7',
        'Tháng 8',
        'Tháng 9',
        'Tháng 10',
        'Tháng 11',
        'Tháng 12',
    ];
    const weekLanguage = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const [valueDate, setValueDate] = useState('');
    const plugIn = () => {
        if (selectTimeStamp) {
            return [<TimePicker position='bottom' hideSeconds />];
        }
        return [];
    };
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { errors },
    } = useController({
        name,
        control,
        value,
        rules: { required: require },
    });

    const classes = useStyles();
    const isError = Boolean(error);

    useEffect(() => {
        if (defaultValue) {
            setValueDate(defaultValue);
        } else setValueDate('');
    }, [defaultValue]);

    return (
        <FormControl fullWidth className={classes.formControlStyle} id={id}>
            {!isNoLabel ? (
                require ? (
                    !requireSignal ? (
                        <Box className={classes.titleField}>
                            <Box className={classes.title}>{title}</Box>
                            {/* <Box className={classes.require}>Bắt buộc</Box> */}
                        </Box>
                    ) : (
                        <Box display='flex'>
                            <Typography
                                className={
                                    isTitleNotMarginBot
                                        ? classes.titleVerticalNotMargin
                                        : classes.titleVertical
                                }
                            >
                                {title}
                            </Typography>
                            <Typography className={classes.required}>&nbsp; *</Typography>
                        </Box>
                    )
                ) : (
                    <Box className={classes.titleField}>
                        <Box className={classes.title}>{title}</Box>
                    </Box>
                )
            ) : require && !requireSignal ? (
                <Box className={classes.titleField}>
                    <Box className={classes.title}></Box>
                    <Box className={classes.require}>Bắt buộc</Box>
                </Box>
            ) : null}

            <DatePicker
                inputRef={ref}
                placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
                calendarPosition={customPosition || 'bottom-center'}
                style={{ ...textFieldStyle }}
                format={
                    !onlyMonthPicker &&
                    (customFormat || FormatDateConfig ? FormatDateConfig : 'DD/MM/YYYY HH:mm')
                }
                value={valueDate}
                plugins={plugIn()}
                inputClass={clsx(
                    classes.rootInput,
                    { [classes.inputStyle]: disabled },
                    { [classes.rootInputError]: isError }
                )}
                containerClassName={classes.container}
                className={classes.calender}
                minDate={minDate}
                maxDate={maxDate || undefined}
                arrow={false}
                type={disabled ? 'input' : 'input-icon'}
                inputMode='decimal'
                disabled={disabled}
                months={monthLanguage}
                weekDays={weekLanguage}
                weekStartDayIndex={1}
                hideOnScroll={hideOnScroll}
                fixRelativePosition={true}
                onlyMonthPicker={onlyMonthPicker}
                name={name}
                control={control}
                onOpenPickNewDate={false}
                onChange={(date) => {
                    if (date?.isValid) {
                        setValueDate(date);
                        handleChangeDate && handleChangeDate(date.toDate());
                        inputProps.onChange(
                            moment(date.toDate()).format(
                                FormatDateConfig ? FormatDateConfig : 'DD/MM/YYYY HH:mm'
                            )
                        );
                    } else {
                        setValueDate('');
                        handleChangeDate && handleChangeDate('');
                        inputProps.onChange('');
                    }
                }}
                // mapDays={({ date }) => {
                //     console.log(date.toDate());
                //     if (date.weekDay.index === 0) return {
                //       disabled: true,
                //       style: { color: "#ccc" }
                //     }
                // }}
            />
            <FormHelperText className={classes.textErrorForm}>
                {isError && t(error.message)}
            </FormHelperText>
        </FormControl>
    );
}
export default compose(memo)(DatePickerHelper);
