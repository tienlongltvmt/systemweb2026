import React from 'react';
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
import DatePanel from 'react-multi-date-picker/plugins/date_panel';
import TimePicker from 'react-multi-date-picker/plugins/time_picker';
import iconDate from '@assets/icon/iconDate.svg';
import { useController } from 'react-hook-form';
import * as moment from 'moment';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';

function DatePickerHelper(props) {
    const {
        value,
        setValue,
        control,
        error,
        id,
        require,
        isNoLabel,
        placeholder,
        title,
        name,
        disabled,
        minDate,
        selectTimeStamp,
        maxDate,
        requireSignal,
        rangeDate,
        onlyMonthPicker,
        calendarPosition,
        FormatDateConfig,
        idError,
        isShowPanel = true,
    } = props;

    const plugIn = () => {
        let array = [];
        if (isShowPanel) {
            array.push(
                <DatePanel
                    onClickDate={(val) => {
                        setValue(val, name);
                        inputProps.onChange(val);
                    }}
                />
            );
        }
        if (selectTimeStamp) {
            array.push(<TimePicker position="bottom" hideSeconds style={{ maxWidth: 256 }} />);
        }
        return array;
    };
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { errors },
    } = useController({
        name,
        control,
        rules: { required: require },
        defaultValue: value,
    });
    const handleChange = (date) => {
        setValue(date, name);
    };

    const classes = useStyles();
    const isError = Boolean(error);
    const datepickerRef = React.useRef(null);
    const { t } = useTranslation();

    return (
        <FormControl fullWidth className={classes.formControlStyle} id={id}>
            {!isNoLabel ? (
                require ? (
                    !requireSignal ? (
                        <Box className={classes.titleField}>
                            <Box className={classes.title}>{title}</Box>
                            <Box className={classes.require}>Bắt buộc</Box>
                        </Box>
                    ) : (
                        <Box display="flex">
                            <Typography className={classes.titleVertical}>{title}</Typography>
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
            <Box display="flex">
                <DatePicker
                    calendarPosition={calendarPosition}
                    ref={datepickerRef}
                    disabled={disabled}
                    placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
                    format={FormatDateConfig ? FormatDateConfig : 'DD/MM/YYYY HH:mm'}
                    value={value}
                    plugins={plugIn()}
                    inputClass={clsx(
                        classes.rootInput,
                        { [classes.rootInputDisable]: disabled },
                        { [classes.rootInputError]: isError }
                    )}
                    onlyMonthPicker={onlyMonthPicker}
                    containerClassName={classes.container}
                    className={classes.calender}
                    minDate={minDate}
                    maxDate={maxDate || undefined}
                    name={name}
                    range={rangeDate}
                    onChange={(date) => {
                        if (date?.isValid) {
                            handleChange(date?.toDate());
                            inputProps.onChange(date?.toDate());
                        } else {
                            setValue('', name);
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
                <img
                    className={classes?.iconCalender}
                    src={icons?.dateIcon}
                    onClick={() => {
                        if (datepickerRef.current) {
                            datepickerRef.current.openCalendar();
                        }
                    }}
                />
            </Box>
            <FormHelperText className={classes.textErrorForm} idError={idError}>
                {isError && t(error.message)}
            </FormHelperText>
        </FormControl>
    );
}
export default compose(memo)(DatePickerHelper);
