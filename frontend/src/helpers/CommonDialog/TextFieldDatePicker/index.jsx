import React, { useEffect, useRef } from 'react';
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
import { useController } from 'react-hook-form';
import * as moment from 'moment';
import { useTranslation } from 'react-i18next';
import { icons } from '@assets/index';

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
        labelMarginBottom = 0,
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
        onlyYearPicker,
        valueInput,
        FormatDateConfig,
        hideOnScroll,
        id,
        isTitleNotMarginBot,
        textFieldStyle,
        isShowIcon,
        styleTitle,
        preventClear = false,
        disableReactHookFormValidation = false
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
        rules: disableReactHookFormValidation ? {} : { required: require },
    });

    const classes = useStyles();
    const datePickerRef = useRef(null);
    const isError = Boolean(error && error.message);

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
                            <Box style={{ ...styleTitle }} className={classes.title}>{title}</Box>
                            {/* <Box className={classes.require}>Bắt buộc</Box> */}
                        </Box>
                    ) : (
                        <Box display='flex'>
                            <Typography
                                style={{ ...styleTitle }}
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
                    <Box className={classes.titleField} style={{ marginBottom: labelMarginBottom }}>
                        <Box className={classes.title} style={{ ...styleTitle }}>{title}</Box>
                    </Box>
                )
            ) : require && !requireSignal ? (
                <Box className={classes.titleField}>
                    <Box className={classes.title}></Box>
                    <Box className={classes.require}>Bắt buộc</Box>
                </Box>
            ) : null}

            <Box display='flex' style={{ position: 'relative' }}>
                <DatePicker
                    ref={datePickerRef}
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
                    onlyYearPicker={onlyYearPicker}
                    name={name}
                    control={control}
                    onOpenPickNewDate={false}
                    render={(value, openCalendar) => (
                        <input
                            value={value}
                            placeholder={placeholder}
                            className={clsx(
                                classes.rootInput,
                                { [classes.inputStyle]: disabled },
                                { [classes.rootInputError]: isError }
                            )}
                            readOnly={preventClear}
                            onClick={openCalendar}
                            onKeyDown={(e) => {
                                if (preventClear && ['Backspace', 'Delete'].includes(e.key)) {
                                    e.preventDefault();
                                }
                            }}
                        />
                    )}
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
                {valueDate && !disabled && (
                    <Box
                        className='clear-value'
                        style={{
                            position: 'absolute',
                            right: '40px',
                            top: '11px',
                            zIndex: 1,
                            cursor: 'pointer',
                        }}
                        onClick={() => {
                            setValueDate('');
                            handleChangeDate && handleChangeDate('');
                            inputProps.onChange('');
                        }}
                    >
                        <svg height="20" width="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false" class="css-8mmkcg">
                            <path
                                d="M14.348 14.849c-0.469 0.469-1.229 0.469-1.697 0l-2.651-3.030-2.651 3.029c-0.469 0.469-1.229 0.469-1.697 0-0.469-0.469-0.469-1.229 0-1.697l2.758-3.15-2.759-3.152c-0.469-0.469-0.469-1.228 0-1.697s1.228-0.469 1.697 0l2.652 3.031 2.651-3.031c0.469-0.469 1.228-0.469 1.697 0s0.469 1.229 0 1.697l-2.758 3.152 2.758 3.15c0.469 0.469 0.469 1.229 0 1.698z"
                                fill="rgba(204, 204, 204, 1)"
                            />
                        </svg>
                    </Box>
                )}
                {isShowIcon &&
                    <img
                        src={icons?.CalendarMinimalistic}
                        style={{
                            position: 'absolute',
                            right: '12px',
                            top: '8px',
                            cursor: 'pointer',
                        }}
                        onClick={() => {
                            if (datePickerRef.current && typeof datePickerRef.current.openCalendar === 'function') {
                                datePickerRef.current.openCalendar();
                            }
                        }}
                    />
                }

            </Box>

            <FormHelperText className={classes.textErrorForm}>
                {isError && t(error.message)}
            </FormHelperText>
        </FormControl>
    );
}
export default compose(memo)(DatePickerHelper);
